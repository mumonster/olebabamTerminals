import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Customized,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getChart } from "@/lib/market/functions";
import { formatAxis, formatCompact, formatPrice, readError, toneClass } from "@/lib/market/format";
import { bollinger, rsiSeries, sma } from "@/lib/market/indicators";
import type { Bar as PriceBar } from "@/lib/market/types";
import { RANGES, rangeSpec, type RangeId, type SlotId } from "@/lib/market/universe";
import { useTerminal } from "@/lib/terminal/store";
import { useMarket } from "@/components/terminal/market";
import { OnchainPane } from "@/components/terminal/onchain-pane";
import { PanelFrame } from "@/components/terminal/panel-frame";
import { cn } from "@/lib/cn";

type Point = PriceBar & {
  sma20: number | null;
  sma50: number | null;
  bbMid: number | null;
  bbUpper: number | null;
  bbLower: number | null;
  bbRange: [number | null, number | null];
  rsi: number | null;
};

type ScaleFn = ((value: number | string) => number) & { bandwidth?: () => number };

type AxisBag = {
  scale?: ScaleFn;
};

export function ChartPanel({ slot }: { slot?: SlotId }) {
  const symbol = useTerminal((state) => state.symbol);
  const range = useTerminal((state) => state.range);
  const setRange = useTerminal((state) => state.setRange);
  const showSma = useTerminal((state) => state.showSma);
  const setShowSma = useTerminal((state) => state.setShowSma);
  const showBb = useTerminal((state) => state.showBb);
  const setShowBb = useTerminal((state) => state.setShowBb);
  const showRsi = useTerminal((state) => state.showRsi);
  const setShowRsi = useTerminal((state) => state.setShowRsi);
  const chartStyle = useTerminal((state) => state.chartStyle);
  const setChartStyle = useTerminal((state) => state.setChartStyle);
  const showOnchain = useTerminal((state) => state.showOnchain);
  const setShowOnchain = useTerminal((state) => state.setShowOnchain);
  const isBitcoin = symbol === "BTC-USD" || symbol.toUpperCase().startsWith("BTC-");
  const { bySymbol } = useMarket();
  const quote = bySymbol.get(symbol);
  const [toolsOpen, setToolsOpen] = useState(false);
  const spec = rangeSpec(range);
  const query = useQuery({
    queryKey: ["chart", symbol, spec.range, spec.interval],
    queryFn: () => getChart({ data: { symbol, range: spec.range, interval: spec.interval } }),
    staleTime: 30_000,
  });
  const currency = quote?.currency || query.data?.currency || "";
  const points = decorate(query.data?.bars ?? []);
  const box = useBox();
  const legend = [
    "Volume hijau naik, merah turun",
    showSma ? "SMA 20/50" : "",
    showBb ? "Bollinger 20, 2σ" : "",
    showRsi ? "RSI 14" : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <PanelFrame title="Grafik" slot={slot}>
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-end justify-between gap-3 border-b border-line px-3 py-2">
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{quote?.name ?? symbol}</div>
            <div className="font-mono text-lg tabular-nums">
              {formatPrice(quote?.price, currency)}{" "}
              <span className={`text-sm ${toneClass(quote?.changePct)}`}>
                {quote?.changePct == null
                  ? ""
                  : `${quote.changePct > 0 ? "+" : ""}${quote.changePct.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`}
              </span>
            </div>
          </div>
          <span className="shrink-0 text-xs text-muted">{spec.label}</span>
        </div>
        <div className="border-b border-line px-2 py-1">
          <div className="flex items-center gap-1">
            <label className="sr-only" htmlFor="chart-frame">
              Timeframe
            </label>
            <select
              id="chart-frame"
              value={spec.id}
              onChange={(event) => setRange(event.target.value as RangeId)}
              className="h-11 border border-line bg-bg px-2 text-xs"
            >
              {RANGES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-expanded={toolsOpen}
              onClick={() => setToolsOpen((open) => !open)}
              className={cn(
                "h-11 border px-3 text-xs",
                toolsOpen ? "border-accent text-fg" : "border-line text-muted",
              )}
            >
              Indikator
            </button>
            <span className="min-w-0 flex-1 truncate text-xs text-muted">{legend}</span>
          </div>
          {toolsOpen ? (
            <div className="flex flex-wrap gap-1 py-2">
              <StyleButton active={chartStyle === "line"} onClick={() => setChartStyle("line")}>
                Garis
              </StyleButton>
              <StyleButton active={chartStyle === "candle"} onClick={() => setChartStyle("candle")}>
                Candle
              </StyleButton>
              <ToggleButton pressed={showSma} onClick={() => setShowSma(!showSma)}>
                SMA
              </ToggleButton>
              <ToggleButton pressed={showBb} onClick={() => setShowBb(!showBb)}>
                Bollinger
              </ToggleButton>
              <ToggleButton pressed={showRsi} onClick={() => setShowRsi(!showRsi)}>
                RSI
              </ToggleButton>
              {isBitcoin ? (
                <ToggleButton pressed={showOnchain} onClick={() => setShowOnchain(!showOnchain)}>
                  On-chain
                </ToggleButton>
              ) : null}
            </div>
          ) : null}
        </div>
        <div ref={box.ref} className="flex min-h-0 flex-1 flex-col">
          {query.isLoading ? (
            <p className="p-4 text-sm text-muted">Mengambil batang harga…</p>
          ) : query.isError ? (
            <p className="p-4 text-sm text-down">{readError(query.error)}</p>
          ) : points.length === 0 ? (
            <p className="p-4 text-sm text-muted">Tidak ada batang untuk rentang ini.</p>
          ) : box.size.w < 20 || box.size.h < 20 ? (
            <p className="p-4 text-sm text-muted">Menyiapkan grafik…</p>
          ) : (
            <>
              <div className={showRsi ? "min-h-0 flex-[2.2]" : "min-h-0 flex-1"}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--color-line)" vertical={false} />
                    <XAxis
                      dataKey="t"
                      hide={showRsi}
                      tickFormatter={(value) => formatAxis(Number(value), spec.intraday)}
                      minTickGap={32}
                      tick={{ fill: "var(--color-muted)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="price"
                      orientation="right"
                      domain={["auto", "auto"]}
                      tickFormatter={(value) => formatPrice(Number(value), currency)}
                      tick={{ fill: "var(--color-muted)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={72}
                    />
                    <YAxis yAxisId="vol" hide domain={[0, (max: number) => max * 4]} />
                    <Tooltip
                      content={<Tip currency={currency} intraday={spec.intraday} showSma={showSma} showBb={showBb} />}
                      cursor={{ stroke: "var(--color-muted)" }}
                    />
                    <Bar yAxisId="vol" dataKey="volume" isAnimationActive={false}>
                      {points.map((row) => (
                        <Cell
                          key={row.t}
                          fill={row.close >= row.open ? "var(--color-up)" : "var(--color-down)"}
                          fillOpacity={0.55}
                        />
                      ))}
                    </Bar>
                    {showBb ? (
                      <Area
                        yAxisId="price"
                        dataKey="bbRange"
                        stroke="none"
                        fill="var(--color-accent)"
                        fillOpacity={0.12}
                        connectNulls
                        isAnimationActive={false}
                        activeDot={false}
                      />
                    ) : null}
                    {chartStyle === "line" ? (
                      <Area
                        yAxisId="price"
                        type="monotone"
                        dataKey="close"
                        stroke="var(--color-accent)"
                        fill="var(--color-accent)"
                        fillOpacity={0.16}
                        strokeWidth={1.6}
                        dot={false}
                        isAnimationActive={false}
                      />
                    ) : (
                      <Customized component={Candles} />
                    )}
                    {showBb ? (
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="bbUpper"
                        stroke="var(--color-accent)"
                        strokeOpacity={0.9}
                        strokeWidth={1}
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ) : null}
                    {showBb ? (
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="bbLower"
                        stroke="var(--color-accent)"
                        strokeOpacity={0.9}
                        strokeWidth={1}
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ) : null}
                    {showBb && !showSma ? (
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="bbMid"
                        stroke="var(--color-fg)"
                        strokeWidth={1}
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ) : null}
                    {showSma ? (
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="sma20"
                        stroke="var(--color-fg)"
                        strokeWidth={1}
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ) : null}
                    {showSma ? (
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="sma50"
                        stroke="var(--color-muted)"
                        strokeDasharray="4 3"
                        strokeWidth={1}
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ) : null}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              {showRsi ? (
                <div className="min-h-16 flex-1 border-t border-line">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={points} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke="var(--color-line)" vertical={false} />
                      <XAxis
                        dataKey="t"
                        tickFormatter={(value) => formatAxis(Number(value), spec.intraday)}
                        minTickGap={32}
                        tick={{ fill: "var(--color-muted)", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        orientation="right"
                        domain={[0, 100]}
                        ticks={[30, 50, 70]}
                        tick={{ fill: "var(--color-muted)", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={72}
                      />
                      <ReferenceLine y={70} stroke="var(--color-down)" strokeDasharray="3 3" strokeOpacity={0.7} />
                      <ReferenceLine y={30} stroke="var(--color-up)" strokeDasharray="3 3" strokeOpacity={0.7} />
                      <Tooltip content={<RsiTip intraday={spec.intraday} />} cursor={{ stroke: "var(--color-muted)" }} />
                      <Line
                        type="monotone"
                        dataKey="rsi"
                        stroke="var(--color-accent)"
                        strokeWidth={1.4}
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              ) : null}
              {isBitcoin && showOnchain ? <OnchainPane /> : null}
            </>
          )}
        </div>
      </div>
    </PanelFrame>
  );
}

function StyleButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn("h-11 px-3 text-xs", active ? "bg-accent text-bg" : "bg-panel-2 text-muted")}
    >
      {children}
    </button>
  );
}

function ToggleButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "h-11 border px-3 text-xs",
        pressed ? "border-accent text-fg" : "border-line text-muted",
      )}
    >
      {children}
    </button>
  );
}

function decorate(bars: PriceBar[]): Point[] {
  const closes = bars.map((bar) => bar.close);
  const fast = sma(closes, 20);
  const slow = sma(closes, 50);
  const bands = bollinger(closes, 20, 2);
  const rsi = rsiSeries(closes, 14);
  return bars.map((bar, index) => {
    const band = bands[index];
    return {
      ...bar,
      sma20: fast[index] ?? null,
      sma50: slow[index] ?? null,
      bbMid: band?.mid ?? null,
      bbUpper: band?.upper ?? null,
      bbLower: band?.lower ?? null,
      bbRange: [band?.lower ?? null, band?.upper ?? null],
      rsi: rsi[index] ?? null,
    };
  });
}

function Candles(props: {
  xAxisMap?: Record<string, AxisBag>;
  yAxisMap?: Record<string, AxisBag>;
  data?: Point[];
}) {
  const xAxis = props.xAxisMap ? Object.values(props.xAxisMap)[0] : undefined;
  const yAxis = props.yAxisMap?.price ?? (props.yAxisMap ? Object.values(props.yAxisMap)[0] : undefined);
  const rows = props.data;
  if (!xAxis?.scale || !yAxis?.scale || !rows) return null;
  const band = xAxis.scale.bandwidth?.() ?? 6;
  return (
    <g>
      {rows.map((row) => {
        const x0 = xAxis.scale?.(row.t);
        const yHigh = yAxis.scale?.(row.high);
        const yLow = yAxis.scale?.(row.low);
        const yOpen = yAxis.scale?.(row.open);
        const yClose = yAxis.scale?.(row.close);
        if ([x0, yHigh, yLow, yOpen, yClose].some((value) => value == null || Number.isNaN(value))) return null;
        const cx = (x0 as number) + band / 2;
        const bodyW = Math.max(1, Math.min(band * 0.72, 12));
        const up = row.close >= row.open;
        const color = up ? "var(--color-up)" : "var(--color-down)";
        const top = Math.min(yOpen as number, yClose as number);
        const height = Math.max(1, Math.abs((yClose as number) - (yOpen as number)));
        return (
          <g key={row.t}>
            <line x1={cx} x2={cx} y1={yHigh} y2={yLow} stroke={color} strokeWidth={1} />
            <rect x={cx - bodyW / 2} y={top} width={bodyW} height={height} fill={color} />
          </g>
        );
      })}
    </g>
  );
}

function Tip({
  active,
  payload,
  currency,
  intraday,
  showSma,
  showBb,
}: {
  active?: boolean;
  payload?: { payload?: Point }[];
  currency: string;
  intraday: boolean;
  showSma: boolean;
  showBb: boolean;
}) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  const up = row.close >= row.open;
  return (
    <div className="border border-line bg-panel px-3 py-2 text-xs">
      <div className="mb-1 text-muted">{formatAxis(row.t, intraday)} WIB</div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono tabular-nums">
        <span>Buka {formatPrice(row.open, currency)}</span>
        <span>Tinggi {formatPrice(row.high, currency)}</span>
        <span>Rendah {formatPrice(row.low, currency)}</span>
        <span className={up ? "text-up" : "text-down"}>Tutup {formatPrice(row.close, currency)}</span>
      </div>
      <div className={cn("mt-1", up ? "text-up" : "text-down")}>Vol {formatCompact(row.volume)}</div>
      {showSma && row.sma20 != null ? (
        <div className="mt-1 text-muted">
          SMA20 {formatPrice(row.sma20, currency)}
          {row.sma50 != null ? ` · SMA50 ${formatPrice(row.sma50, currency)}` : ""}
        </div>
      ) : null}
      {showBb && row.bbUpper != null && row.bbLower != null ? (
        <div className="text-muted">
          BB {formatPrice(row.bbLower, currency)} – {formatPrice(row.bbUpper, currency)}
        </div>
      ) : null}
      {row.rsi != null ? <div className="text-muted">RSI {row.rsi.toFixed(1)}</div> : null}
    </div>
  );
}

function RsiTip({
  active,
  payload,
  intraday,
}: {
  active?: boolean;
  payload?: { payload?: Point }[];
  intraday: boolean;
}) {
  const row = payload?.[0]?.payload;
  if (!active || !row || row.rsi == null) return null;
  return (
    <div className="border border-line bg-panel px-2 py-1 text-xs">
      <span className="text-muted">{formatAxis(row.t, intraday)} · </span>
      RSI {row.rsi.toFixed(1)}
    </div>
  );
}

function useBox() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const apply = () => setSize({ w: element.clientWidth, h: element.clientHeight });
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, size };
}
