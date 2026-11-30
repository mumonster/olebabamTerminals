export type TapeItem = { symbol: string; label: string };

export const TAPE: TapeItem[] = [
  { symbol: "^JKSE", label: "IHSG" },
  { symbol: "USDIDR=X", label: "USD/IDR" },
  { symbol: "GC=F", label: "Emas" },
  { symbol: "CL=F", label: "Minyak" },
  { symbol: "BTC-USD", label: "Bitcoin" },
  { symbol: "^GSPC", label: "S&P 500" },
  { symbol: "^IXIC", label: "Nasdaq" },
  { symbol: "^N225", label: "Nikkei" },
];

export const DEFAULT_WATCH = [
  "BBCA.JK",
  "BBRI.JK",
  "BMRI.JK",
  "BBNI.JK",
  "TLKM.JK",
  "ASII.JK",
  "GOTO.JK",
  "ANTM.JK",
  "AMMN.JK",
  "UNVR.JK",
  "ICBP.JK",
  "CPIN.JK",
  "BTC-USD",
  "ETH-USD",
];

export const KNOWN: { symbol: string; name: string; exchange: string; type: string }[] = [
  { symbol: "^JKSE", name: "IHSG", exchange: "Jakarta", type: "INDEX" },
  { symbol: "USDIDR=X", name: "Dolar AS / Rupiah", exchange: "CCY", type: "CURRENCY" },
  { symbol: "EURUSD=X", name: "Euro / Dolar AS", exchange: "CCY", type: "CURRENCY" },
  { symbol: "GC=F", name: "Emas berjangka", exchange: "COMEX", type: "FUTURE" },
  { symbol: "CL=F", name: "Minyak WTI", exchange: "NYMEX", type: "FUTURE" },
  { symbol: "BTC-USD", name: "Bitcoin", exchange: "CCC", type: "CRYPTOCURRENCY" },
  { symbol: "ETH-USD", name: "Ethereum", exchange: "CCC", type: "CRYPTOCURRENCY" },
  { symbol: "SOL-USD", name: "Solana", exchange: "CCC", type: "CRYPTOCURRENCY" },
  { symbol: "XRP-USD", name: "XRP", exchange: "CCC", type: "CRYPTOCURRENCY" },
  { symbol: "BNB-USD", name: "BNB", exchange: "CCC", type: "CRYPTOCURRENCY" },
  { symbol: "DOGE-USD", name: "Dogecoin", exchange: "CCC", type: "CRYPTOCURRENCY" },
  { symbol: "^GSPC", name: "S&P 500", exchange: "SNP", type: "INDEX" },
  { symbol: "^IXIC", name: "Nasdaq Composite", exchange: "NIM", type: "INDEX" },
  { symbol: "^DJI", name: "Dow Jones", exchange: "DJI", type: "INDEX" },
  { symbol: "SPY", name: "SPDR S&P 500", exchange: "NYSE", type: "ETF" },
  { symbol: "QQQ", name: "Invesco QQQ", exchange: "NASDAQ", type: "ETF" },
  { symbol: "AAPL", name: "Apple", exchange: "NASDAQ", type: "EQUITY" },
  { symbol: "MSFT", name: "Microsoft", exchange: "NASDAQ", type: "EQUITY" },
  { symbol: "NVDA", name: "NVIDIA", exchange: "NASDAQ", type: "EQUITY" },
  { symbol: "TSLA", name: "Tesla", exchange: "NASDAQ", type: "EQUITY" },
  { symbol: "AMZN", name: "Amazon", exchange: "NASDAQ", type: "EQUITY" },
  { symbol: "META", name: "Meta Platforms", exchange: "NASDAQ", type: "EQUITY" },
  { symbol: "GOOGL", name: "Alphabet", exchange: "NASDAQ", type: "EQUITY" },
  { symbol: "BBCA.JK", name: "Bank Central Asia", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "BBRI.JK", name: "Bank Rakyat Indonesia", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "BMRI.JK", name: "Bank Mandiri", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "BBNI.JK", name: "Bank Negara Indonesia", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "TLKM.JK", name: "Telkom Indonesia", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "ASII.JK", name: "Astra International", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "UNVR.JK", name: "Unilever Indonesia", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "GOTO.JK", name: "GoTo Gojek Tokopedia", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "ANTM.JK", name: "Aneka Tambang", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "MDKA.JK", name: "Merdeka Copper Gold", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "AMMN.JK", name: "Amman Mineral", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "ADRO.JK", name: "Alamtri Resources", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "ICBP.JK", name: "Indofood CBP", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "INDF.JK", name: "Indofood Sukses Makmur", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "CPIN.JK", name: "Charoen Pokphand", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "KLBF.JK", name: "Kalbe Farma", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "EXCL.JK", name: "XL Axiata", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "ISAT.JK", name: "Indosat", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "PGAS.JK", name: "Perusahaan Gas Negara", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "PTBA.JK", name: "Bukit Asam", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "BRPT.JK", name: "Barito Pacific", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "TOWR.JK", name: "Sarana Menara Nusantara", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "AMRT.JK", name: "Sumber Alfaria Trijaya", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "HMSP.JK", name: "HM Sampoerna", exchange: "Jakarta", type: "EQUITY" },
  { symbol: "SMGR.JK", name: "Semen Indonesia", exchange: "Jakarta", type: "EQUITY" },
];

export const RANGES = [
  { id: "1h", label: "1 jam", title: "1 jam", range: "1mo", interval: "60m", intraday: true },
  { id: "4h", label: "4 jam", title: "4 jam", range: "6mo", interval: "4h", intraday: true },
  { id: "1d", label: "1 hari", title: "1 hari", range: "1y", interval: "1d", intraday: false },
  { id: "1wk", label: "1 minggu", title: "1 minggu", range: "5y", interval: "1wk", intraday: false },
  { id: "1mo", label: "1 bulan", title: "1 bulan", range: "max", interval: "1mo", intraday: false },
] as const;

export type RangeId = (typeof RANGES)[number]["id"];

export function rangeSpec(id: string) {
  return RANGES.find((item) => item.id === id) ?? RANGES[2];
}

export const NEWS_SOURCES = [
  { id: "all", label: "Semua sumber" },
  { id: "cnbc", label: "CNBC" },
  { id: "bloomberg", label: "Bloomberg" },
  { id: "yahoo", label: "Yahoo News" },
  { id: "detik", label: "Detik" },
] as const;

export type NewsSourceId = (typeof NEWS_SOURCES)[number]["id"];

export const HEAT_CLASSES = [
  {
    id: "id",
    label: "Ekuitas ID",
    symbols: [
      { symbol: "^JKSE", label: "IHSG" },
      { symbol: "BBCA.JK", label: "BBCA" },
      { symbol: "BBRI.JK", label: "BBRI" },
      { symbol: "BMRI.JK", label: "BMRI" },
      { symbol: "ASII.JK", label: "ASII" },
      { symbol: "ANTM.JK", label: "ANTM" },
    ],
  },
  {
    id: "us",
    label: "Ekuitas AS",
    symbols: [
      { symbol: "^GSPC", label: "S&P 500" },
      { symbol: "^IXIC", label: "Nasdaq" },
      { symbol: "SPY", label: "SPY" },
      { symbol: "QQQ", label: "QQQ" },
      { symbol: "XLF", label: "Finansial" },
      { symbol: "XLE", label: "Energi" },
    ],
  },
  {
    id: "asia",
    label: "Asia",
    symbols: [
      { symbol: "^N225", label: "Nikkei" },
      { symbol: "^HSI", label: "Hang Seng" },
      { symbol: "MCHI", label: "China" },
      { symbol: "EWY", label: "Korea" },
    ],
  },
  {
    id: "crypto",
    label: "Kripto",
    symbols: [
      { symbol: "BTC-USD", label: "Bitcoin" },
      { symbol: "ETH-USD", label: "Ethereum" },
      { symbol: "SOL-USD", label: "Solana" },
    ],
  },
  {
    id: "cmd",
    label: "Komoditas",
    symbols: [
      { symbol: "GC=F", label: "Emas" },
      { symbol: "SI=F", label: "Perak" },
      { symbol: "CL=F", label: "Minyak" },
      { symbol: "HG=F", label: "Tembaga" },
    ],
  },
  {
    id: "fx",
    label: "Kurs & imbal",
    symbols: [
      { symbol: "USDIDR=X", label: "USD/IDR" },
      { symbol: "EURUSD=X", label: "EUR/USD" },
      { symbol: "^TNX", label: "US 10Y" },
      { symbol: "TLT", label: "Obligasi AS" },
    ],
  },
] as const;

export type HeatClassId = (typeof HEAT_CLASSES)[number]["id"] | "all";

export const HEAT_SYMBOLS = [...new Set(HEAT_CLASSES.flatMap((item) => item.symbols.map((row) => row.symbol)))];

export const MODULES = [
  { id: "watch", label: "Pantauan" },
  { id: "chart", label: "Grafik" },
  { id: "quote", label: "Kuotasi" },
  { id: "news", label: "Berita" },
  { id: "ai", label: "Analisis" },
  { id: "risk", label: "Risiko" },
  { id: "heat", label: "Aliran" },
  { id: "notes", label: "Catatan" },
] as const;

export type ModuleId = (typeof MODULES)[number]["id"];

export const SLOT_IDS = ["left", "center", "side", "bottom", "corner", "dock"] as const;
export type SlotId = (typeof SLOT_IDS)[number];
export type SlotMap = Record<SlotId, ModuleId>;

export const PRESETS = {
  meja: {
    label: "Meja",
    detail: "Pantauan, grafik, kuotasi, berita, analisis, risiko.",
    slots: {
      left: "watch",
      center: "chart",
      side: "quote",
      bottom: "news",
      corner: "ai",
      dock: "risk",
    } satisfies SlotMap,
  },
  grafik: {
    label: "Grafik",
    detail: "Grafik lebar, peta perubahan, kalkulator di sisi.",
    slots: {
      left: "watch",
      center: "chart",
      side: "heat",
      bottom: "quote",
      corner: "notes",
      dock: "risk",
    } satisfies SlotMap,
  },
  riset: {
    label: "Riset",
    detail: "Berita dan analisis di depan, grafik di bawah.",
    slots: {
      left: "news",
      center: "ai",
      side: "quote",
      bottom: "chart",
      corner: "notes",
      dock: "heat",
    } satisfies SlotMap,
  },
} as const;

export type PresetId = keyof typeof PRESETS;

export const FOCUSES: { id: "bias" | "level" | "risiko" | "makro"; label: string }[] = [
  { id: "bias", label: "Bias harian" },
  { id: "level", label: "Level & skenario" },
  { id: "risiko", label: "Risiko utama" },
  { id: "makro", label: "Kaitan makro" },
];

export const QUICK_ADD: { symbol: string; name: string; group: "Kripto" | "Saham" }[] = [
  { symbol: "BTC-USD", name: "Bitcoin", group: "Kripto" },
  { symbol: "ETH-USD", name: "Ethereum", group: "Kripto" },
  { symbol: "SOL-USD", name: "Solana", group: "Kripto" },
  { symbol: "XRP-USD", name: "XRP", group: "Kripto" },
  { symbol: "BNB-USD", name: "BNB", group: "Kripto" },
  { symbol: "AAPL", name: "Apple", group: "Saham" },
  { symbol: "NVDA", name: "NVIDIA", group: "Saham" },
  { symbol: "TSLA", name: "Tesla", group: "Saham" },
  { symbol: "BBCA.JK", name: "BCA", group: "Saham" },
  { symbol: "TLKM.JK", name: "Telkom", group: "Saham" },
  { symbol: "ASII.JK", name: "Astra", group: "Saham" },
];

const SYMBOL_ALIAS: Record<string, string> = {
  btc: "BTC-USD",
  bitcoin: "BTC-USD",
  eth: "ETH-USD",
  ether: "ETH-USD",
  ethereum: "ETH-USD",
  sol: "SOL-USD",
  solana: "SOL-USD",
  xrp: "XRP-USD",
  ripple: "XRP-USD",
  bnb: "BNB-USD",
  doge: "DOGE-USD",
  dogecoin: "DOGE-USD",
};

export function resolveAlias(query: string) {
  const key = query.trim().toLowerCase();
  return SYMBOL_ALIAS[key] ?? null;
}

export function moduleLabel(id: ModuleId) {
  return MODULES.find((item) => item.id === id)?.label ?? id;
}
