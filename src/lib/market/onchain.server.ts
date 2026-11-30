import "@tanstack/react-start/server-only";

export type OnchainPoint = { t: number; value: number };

export type OnchainPayload = {
  mvrv: OnchainPoint[];
  sopr: OnchainPoint[];
  inflow: OnchainPoint[];
  outflow: OnchainPoint[];
  addresses: OnchainPoint[];
  volume: OnchainPoint[];
  note: string;
};

const UA = "OlebabamTerminal/1.0";
let cache: { at: number; data: Omit<OnchainPayload, "sopr" | "note"> } | null = null;
let soprCache: { at: number; data: OnchainPoint[] } | null = null;

export async function fetchOnchain(): Promise<OnchainPayload> {
  const base = cache && Date.now() - cache.at < 30 * 60_000 ? cache.data : null;
  const fresh = base ?? (await loadBase());
  if (!base) cache = { at: Date.now(), data: fresh };
  const sopr = await loadSopr();
  return {
    ...fresh,
    sopr,
    note: sopr.length
      ? "MVRV, alamat aktif, dan aliran bursa dari Coin Metrics. SOPR dari BGeometrics. Volume dari Blockchain.com. Angka harian dapat direvisi."
      : "MVRV, alamat aktif, dan aliran bursa dari Coin Metrics. Volume dari Blockchain.com. SOPR sedang tidak tersedia.",
  };
}

async function loadBase() {
  const [coin, volume] = await Promise.all([readCoinMetrics(), readVolume()]);
  return {
    mvrv: coin.mvrv,
    inflow: coin.inflow,
    outflow: coin.outflow,
    addresses: coin.addresses,
    volume,
  };
}

async function loadSopr() {
  if (soprCache && Date.now() - soprCache.at < 6 * 60 * 60_000) return soprCache.data;
  const sopr = await readSopr();
  if (sopr.length > 0) soprCache = { at: Date.now(), data: sopr };
  return sopr;
}

async function readCoinMetrics() {
  const url =
    "https://community-api.coinmetrics.io/v4/timeseries/asset-metrics?assets=btc&metrics=CapMVRVCur,AdrActCnt,FlowInExNtv,FlowOutExNtv&frequency=1d&page_size=180";
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": UA },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`On-chain Coin Metrics gagal (${response.status}).`);
  const body = (await response.json()) as {
    data?: {
      time?: string;
      CapMVRVCur?: string | null;
      AdrActCnt?: string | null;
      FlowInExNtv?: string | null;
      FlowOutExNtv?: string | null;
    }[];
  };
  const rows = body.data ?? [];
  return {
    mvrv: series(rows, "CapMVRVCur"),
    addresses: series(rows, "AdrActCnt"),
    inflow: series(rows, "FlowInExNtv"),
    outflow: series(rows, "FlowOutExNtv"),
  };
}

function series(
  rows: { time?: string; CapMVRVCur?: string | null; AdrActCnt?: string | null; FlowInExNtv?: string | null; FlowOutExNtv?: string | null }[],
  key: "CapMVRVCur" | "AdrActCnt" | "FlowInExNtv" | "FlowOutExNtv",
) {
  const points: OnchainPoint[] = [];
  for (const row of rows) {
    const raw = row[key];
    const t = Date.parse(row.time ?? "");
    const value = Number(raw);
    if (raw == null || raw === "" || !Number.isFinite(t) || !Number.isFinite(value)) continue;
    points.push({ t: Math.floor(t / 1000), value });
  }
  return points;
}

async function readSopr() {
  try {
    const response = await fetch("https://bitcoin-data.com/v1/sopr", {
      headers: { Accept: "application/json", "User-Agent": UA },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) return [];
    const body = (await response.json()) as { unixTs?: number; sopr?: number }[];
    if (!Array.isArray(body)) return [];
    return body
      .map((row) => ({ t: Number(row.unixTs), value: Number(row.sopr) }))
      .filter((row) => Number.isFinite(row.t) && Number.isFinite(row.value))
      .slice(-180);
  } catch {
    return [];
  }
}

async function readVolume() {
  const response = await fetch(
    "https://api.blockchain.info/charts/estimated-transaction-volume-usd?timespan=180days&format=json",
    { headers: { Accept: "application/json", "User-Agent": UA }, signal: AbortSignal.timeout(20_000) },
  );
  if (!response.ok) return [];
  const body = (await response.json()) as { values?: { x?: number; y?: number }[] };
  return (body.values ?? [])
    .map((row) => ({ t: Number(row.x), value: Number(row.y) }))
    .filter((row) => Number.isFinite(row.t) && Number.isFinite(row.value));
}
