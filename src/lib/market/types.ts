export type Quote = {
  symbol: string;
  name: string;
  price: number | null;
  change: number | null;
  changePct: number | null;
  open: number | null;
  high: number | null;
  low: number | null;
  prevClose: number | null;
  volume: number | null;
  avgVolume: number | null;
  marketCap: number | null;
  weekHigh: number | null;
  weekLow: number | null;
  currency: string;
  exchange: string;
  quoteType: string;
  pe: number | null;
  dividendYield: number | null;
  bid: number | null;
  ask: number | null;
  sma50: number | null;
  sma200: number | null;
  marketTime: number | null;
};

export type Bar = {
  t: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type ChartPayload = {
  symbol: string;
  currency: string;
  bars: Bar[];
};

export type NewsItem = {
  title: string;
  link: string;
  publisher: string;
  publishedAt: string;
};

export type SearchHit = {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
};

export type ProviderId = "grok" | "gemini" | "deepseek";

export type FocusId = "bias" | "level" | "risiko" | "makro";

export type ParsedAnalysis = {
  bias: "naik" | "netral" | "turun";
  keyakinan: string;
  judul: string;
  ringkas: string;
  teknikal: string;
  level: { label: string; harga: string; catatan: string }[];
  risiko: string[];
  jika_break_atas: string;
  jika_break_bawah: string;
};

export type AnalysisResult = {
  provider: ProviderId;
  model: string;
  raw: string;
  parsed: ParsedAnalysis | null;
};
