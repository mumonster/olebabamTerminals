import type { Bar } from "@/lib/market/types";

export function sma(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    sum += values[i] ?? 0;
    if (i >= period) sum -= values[i - period] ?? 0;
    out.push(i >= period - 1 ? sum / period : null);
  }
  return out;
}

export function lastNumber(series: (number | null)[]) {
  for (let i = series.length - 1; i >= 0; i -= 1) {
    const value = series[i];
    if (value != null && Number.isFinite(value)) return value;
  }
  return null;
}

export function rsi(values: number[], period = 14): number | null {
  return lastNumber(rsiSeries(values, period));
}

export function rsiSeries(values: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = values.map(() => null);
  if (values.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i += 1) {
    const delta = (values[i] ?? 0) - (values[i - 1] ?? 0);
    if (delta >= 0) gain += delta;
    else loss -= delta;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  const at = (index: number) => {
    out[index] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  };
  at(period);
  for (let i = period + 1; i < values.length; i += 1) {
    const delta = (values[i] ?? 0) - (values[i - 1] ?? 0);
    const up = delta > 0 ? delta : 0;
    const down = delta < 0 ? -delta : 0;
    avgGain = (avgGain * (period - 1) + up) / period;
    avgLoss = (avgLoss * (period - 1) + down) / period;
    at(i);
  }
  return out;
}

export function bollinger(values: number[], period = 20, mult = 2) {
  const mid = sma(values, period);
  return values.map((_, index) => {
    const center = mid[index];
    if (center == null) return { mid: null, upper: null, lower: null };
    let sumSq = 0;
    for (let j = index - period + 1; j <= index; j += 1) {
      const delta = (values[j] ?? 0) - center;
      sumSq += delta * delta;
    }
    const sd = Math.sqrt(sumSq / period);
    return { mid: center, upper: center + mult * sd, lower: center - mult * sd };
  });
}

export function recentLevels(bars: Bar[]) {
  const window = bars.slice(-21, -1);
  const sample = window.length >= 5 ? window : bars.slice(0, -1);
  if (sample.length < 2) return null;
  return {
    support: Math.min(...sample.map((bar) => bar.low)),
    resistance: Math.max(...sample.map((bar) => bar.high)),
  };
}

export function mechanicalBias(input: {
  price: number | null;
  sma20: number | null;
  sma50: number | null;
  rsi: number | null;
}) {
  const { price, sma20, sma50, rsi: rsiValue } = input;
  if (price == null) {
    return {
      label: "Menunggu",
      tone: "muted" as const,
      detail: "Kuotasi belum masuk.",
    };
  }
  const bits: string[] = [];
  let score = 0;
  if (sma20 != null) {
    if (price > sma20) {
      score += 1;
      bits.push("harga di atas SMA 20");
    } else {
      score -= 1;
      bits.push("harga di bawah SMA 20");
    }
  }
  if (sma20 != null && sma50 != null) {
    if (sma20 > sma50) {
      score += 1;
      bits.push("SMA 20 di atas SMA 50");
    } else {
      score -= 1;
      bits.push("SMA 20 di bawah SMA 50");
    }
  }
  if (rsiValue != null) {
    const rounded = rsiValue.toFixed(0);
    if (rsiValue >= 70) bits.push(`RSI ${rounded} jenuh beli`);
    else if (rsiValue <= 30) bits.push(`RSI ${rounded} jenuh jual`);
    else bits.push(`RSI ${rounded}`);
  }
  const label = score >= 2 ? "Condong naik" : score <= -2 ? "Condong turun" : "Campuran";
  const tone = score >= 2 ? "up" : score <= -2 ? "down" : "muted";
  return {
    label,
    tone: tone as "up" | "down" | "muted",
    detail: `${bits.join(" · ")}. Sinyal mekanis, bukan ramalan.`,
  };
}
