import "@tanstack/react-start/server-only";

export type MoneyPoint = {
  period: string;
  label: string;
  levelT: number;
  addT: number | null;
  addPct: number | null;
};

export type MoneyRegion = {
  id: "us" | "cn" | "ez" | "id";
  label: string;
  unit: string;
  source: string;
  asOf: string;
  points: MoneyPoint[];
};

const UA = "OlebabamTerminal/1.0";
let cache: { at: number; data: MoneyRegion[] } | null = null;

export async function fetchMoney(): Promise<{ regions: MoneyRegion[] }> {
  if (cache && Date.now() - cache.at < 6 * 60 * 60_000) return { regions: cache.data };
  const [us, cn, ez, id] = await Promise.all([readUs(), readChina(), readEuro(), readIndonesia()]);
  const data = [us, cn, ez, id];
  cache = { at: Date.now(), data };
  return { regions: data };
}

async function readUs(): Promise<MoneyRegion> {
  const text = await getText("https://fred.stlouisfed.org/graph/fredgraph.csv?id=M2SL");
  const rows = text
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(","))
    .map(([date, value]) => ({ period: (date ?? "").slice(0, 7), level: Number(value) }))
    .filter((row) => row.period.length === 7 && Number.isFinite(row.level));
  return pack("us", "M2 AS", "triliun USD", "FRED M2SL", rows.map((row) => ({ ...row, levelT: row.level / 1000 })));
}

async function readChina(): Promise<MoneyRegion> {
  const response = await fetch("https://chinadata.live/api/v2/data/china-m2-money-supply", {
    headers: { Accept: "application/json", "User-Agent": UA },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`M2 China gagal (${response.status}).`);
  const body = (await response.json()) as { data?: { data?: { date?: string; value?: string }[] } };
  const rows = (body.data?.data ?? [])
    .map((row) => ({ period: String(row.date ?? ""), levelT: Number(row.value) / 10_000 }))
    .filter((row) => /^\d{4}-\d{2}$/.test(row.period) && Number.isFinite(row.levelT));
  return pack("cn", "M2 China", "triliun CNY", "PBOC via ChinaData", rows);
}

async function readEuro(): Promise<MoneyRegion> {
  const text = await getText(
    "https://data-api.ecb.europa.eu/service/data/BSI/M.U2.Y.V.M20.X.1.U2.2300.Z01.E?lastNObservations=16&format=csvdata",
  );
  const table = parseCsv(text);
  const rows = table
    .map((row) => ({
      period: String(row.TIME_PERIOD ?? ""),
      levelT: (Number(row.OBS_VALUE) * 10 ** Number(row.UNIT_MULT || "0")) / 1e12,
    }))
    .filter((row) => /^\d{4}-\d{2}$/.test(row.period) && Number.isFinite(row.levelT));
  return pack("ez", "M2 Eropa", "triliun EUR", "ECB", rows);
}

async function readIndonesia(): Promise<MoneyRegion> {
  const response = await fetch(
    "https://api.db.nomics.world/v22/series/IMF/MFS/M.ID.FMB_XDC?observations=1",
    { headers: { Accept: "application/json", "User-Agent": UA }, signal: AbortSignal.timeout(25_000) },
  );
  if (!response.ok) throw new Error(`M2 Indonesia gagal (${response.status}).`);
  const body = (await response.json()) as {
    series?: { docs?: { period?: string[]; value?: number[] }[] };
  };
  const doc = body.series?.docs?.[0];
  const periods = doc?.period ?? [];
  const values = doc?.value ?? [];
  const rows = periods
    .map((period, index) => ({ period, levelT: Number(values[index]) / 1e6 }))
    .filter((row) => /^\d{4}-\d{2}$/.test(row.period) && Number.isFinite(row.levelT));
  return pack("id", "M2 RI", "triliun IDR", "IMF broad money", rows);
}

function pack(
  id: MoneyRegion["id"],
  label: string,
  unit: string,
  source: string,
  rows: { period: string; levelT: number }[],
): MoneyRegion {
  const last = rows.slice(-13);
  const points: MoneyPoint[] = last.map((row, index) => {
    const prev = index > 0 ? last[index - 1] : null;
    const addT = prev ? row.levelT - prev.levelT : null;
    const addPct = prev && prev.levelT !== 0 ? ((row.levelT - prev.levelT) / prev.levelT) * 100 : null;
    return { period: row.period, label: monthLabel(row.period), levelT: row.levelT, addT, addPct };
  });
  const visible = points.filter((point) => point.addT != null).slice(-12);
  return {
    id,
    label,
    unit,
    source,
    asOf: visible.at(-1)?.label ?? points.at(-1)?.label ?? "—",
    points: visible,
  };
}

function monthLabel(period: string) {
  const [year, month] = period.split("-");
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
  return new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

async function getText(url: string) {
  const response = await fetch(url, {
    headers: { Accept: "text/csv,*/*", "User-Agent": UA },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Data gagal (${response.status}).`);
  return response.text();
}

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else quoted = false;
      } else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  const headers = rows[0] ?? [];
  return rows.slice(1).filter((line) => line.some((item) => item.trim())).map((line) => {
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = line[index] ?? "";
    });
    return record;
  });
}
