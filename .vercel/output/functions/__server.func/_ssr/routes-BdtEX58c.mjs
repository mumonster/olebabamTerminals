import { i as __toESM } from "../_runtime.mjs";
import { r as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as DialogOverlay, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as LayoutGrid, i as RefreshCw, o as KeyRound, r as Search, s as Copy, t as X } from "../_libs/lucide-react.mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as yo, n as mo, r as xo, t as Ro } from "../_libs/react-resizable-panels.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { a as Line, c as ResponsiveContainer, i as Area, l as Tooltip, n as YAxis, o as CartesianGrid, r as XAxis, s as Bar, t as ComposedChart } from "../_libs/recharts+[...].mjs";
import { n as persist, r as create, t as createJSONStorage } from "../_libs/zustand.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as _e } from "../_libs/cmdk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BdtEX58c.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var RANGES$1 = /* @__PURE__ */ new Set([
	"1d",
	"5d",
	"1mo",
	"3mo",
	"6mo",
	"1y",
	"5y",
	"max"
]);
var INTERVALS = /* @__PURE__ */ new Set([
	"1m",
	"2m",
	"5m",
	"15m",
	"30m",
	"60m",
	"1d",
	"1wk",
	"1mo"
]);
var PROVIDERS = /* @__PURE__ */ new Set([
	"grok",
	"gemini",
	"deepseek"
]);
var getQuotes = createServerFn({ method: "POST" }).validator((input) => {
	const symbols = Array.isArray(input?.symbols) ? input.symbols.map((item) => String(item)).slice(0, 40) : [];
	if (symbols.length === 0) throw new Error("Tidak ada simbol.");
	return { symbols };
}).handler(createSsrRpc("6a55e3afc7bd0b8f00f75aaf77ac5f3cbc81901d77cd7e14e55a3e9b23a5f1a0"));
var getChart = createServerFn({ method: "POST" }).validator((input) => {
	const row = input ?? {};
	const symbol = String(row.symbol ?? "");
	const range = String(row.range ?? "6mo");
	const interval = String(row.interval ?? "1d");
	if (!RANGES$1.has(range) || !INTERVALS.has(interval)) throw new Error("Rentang grafik tidak valid.");
	return {
		symbol,
		range,
		interval
	};
}).handler(createSsrRpc("8b1a65c1696bb860f7ff18b60414d22da32a64a978f96bb380a19f0b7fb13f66"));
var getNews = createServerFn({ method: "POST" }).validator((input) => {
	return { symbol: String(input?.symbol ?? "") };
}).handler(createSsrRpc("75bef1c552d6369c886dca7e4339a34e4448a8a53381133dc285489b44defa6b"));
var searchMarket = createServerFn({ method: "POST" }).validator((input) => {
	const query = String(input?.query ?? "").trim().slice(0, 40);
	if (query.length < 1) throw new Error("Ketik simbol atau nama.");
	return { query };
}).handler(createSsrRpc("94bcd4115526f9e3c472221b1cc825fe2509d9dc1886d6dda3f08514a7943ab8"));
var analyzeMarket = createServerFn({ method: "POST" }).validator((input) => {
	const row = input ?? {};
	const provider = String(row.provider ?? "");
	if (!PROVIDERS.has(provider)) throw new Error("Penyedia analisis tidak dikenal.");
	const symbol = String(row.symbol ?? "").trim().slice(0, 24);
	const brief = String(row.brief ?? "").slice(0, 6e3);
	const note = String(row.note ?? "").slice(0, 500);
	const focus = String(row.focus ?? "bias").slice(0, 20);
	const apiKey = String(row.apiKey ?? "").trim().slice(0, 200);
	if (!symbol || brief.length < 20) throw new Error("Data simbol belum cukup untuk dianalisis.");
	if ((provider === "gemini" || provider === "deepseek") && apiKey.length < 10) throw new Error("Isi kunci API penyedia ini dulu. Kunci tetap di peramban Anda.");
	return {
		provider,
		symbol,
		brief,
		note,
		focus,
		apiKey: provider === "grok" ? "" : apiKey
	};
}).handler(createSsrRpc("2fba133ab3812637a747c949ea46e13a938954e9f798d35dff19d7a6135f393a"));
function formatPrice(value, currency) {
	if (value == null || !Number.isFinite(value)) return "—";
	const abs = Math.abs(value);
	const digits = currency === "IDR" || abs >= 100 && Number.isInteger(value) ? 0 : abs >= 1 ? 2 : 4;
	return new Intl.NumberFormat("id-ID", {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	}).format(value);
}
function formatPct(value) {
	if (value == null || !Number.isFinite(value)) return "—";
	return (value > 0 ? "+" : "") + new Intl.NumberFormat("id-ID", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(value) + "%";
}
function formatCompact(value) {
	if (value == null || !Number.isFinite(value)) return "—";
	return new Intl.NumberFormat("id-ID", {
		notation: "compact",
		maximumFractionDigits: 1
	}).format(value);
}
function toneClass(value) {
	if (value == null || !Number.isFinite(value) || value === 0) return "text-muted";
	return value > 0 ? "text-up" : "text-down";
}
function formatWhen(ts, withTime = true) {
	if (ts == null || !Number.isFinite(ts)) return "—";
	const date = new Date(ts > 1e10 ? ts : ts * 1e3);
	return new Intl.DateTimeFormat("id-ID", {
		timeZone: "Asia/Makassar",
		day: "numeric",
		month: "short",
		...withTime ? {
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23"
		} : {}
	}).format(date);
}
function formatAxis(ts, intraday) {
	const date = /* @__PURE__ */ new Date(ts * 1e3);
	return new Intl.DateTimeFormat("id-ID", {
		timeZone: "Asia/Jakarta",
		...intraday ? {
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23"
		} : {
			day: "numeric",
			month: "short"
		}
	}).format(date);
}
function yieldPct(value) {
	if (value == null || !Number.isFinite(value)) return null;
	return Math.abs(value) < .25 ? value * 100 : value;
}
function readError(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return "Permintaan gagal. Coba lagi.";
}
function sma(values, period) {
	const out = [];
	let sum = 0;
	for (let i = 0; i < values.length; i += 1) {
		sum += values[i] ?? 0;
		if (i >= period) sum -= values[i - period] ?? 0;
		out.push(i >= period - 1 ? sum / period : null);
	}
	return out;
}
function lastNumber(series) {
	for (let i = series.length - 1; i >= 0; i -= 1) {
		const value = series[i];
		if (value != null && Number.isFinite(value)) return value;
	}
	return null;
}
function rsi(values, period = 14) {
	if (values.length <= period) return null;
	let gain = 0;
	let loss = 0;
	for (let i = 1; i <= period; i += 1) {
		const delta = (values[i] ?? 0) - (values[i - 1] ?? 0);
		if (delta >= 0) gain += delta;
		else loss -= delta;
	}
	let avgGain = gain / period;
	let avgLoss = loss / period;
	for (let i = period + 1; i < values.length; i += 1) {
		const delta = (values[i] ?? 0) - (values[i - 1] ?? 0);
		const up = delta > 0 ? delta : 0;
		const down = delta < 0 ? -delta : 0;
		avgGain = (avgGain * (period - 1) + up) / period;
		avgLoss = (avgLoss * (period - 1) + down) / period;
	}
	if (avgLoss === 0) return 100;
	return 100 - 100 / (1 + avgGain / avgLoss);
}
function recentLevels(bars) {
	const window = bars.slice(-21, -1);
	const sample = window.length >= 5 ? window : bars.slice(0, -1);
	if (sample.length < 2) return null;
	return {
		support: Math.min(...sample.map((bar) => bar.low)),
		resistance: Math.max(...sample.map((bar) => bar.high))
	};
}
function mechanicalBias(input) {
	const { price, sma20, sma50, rsi: rsiValue } = input;
	if (price == null) return {
		label: "Menunggu",
		tone: "muted",
		detail: "Kuotasi belum masuk."
	};
	const bits = [];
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
	return {
		label: score >= 2 ? "Condong naik" : score <= -2 ? "Condong turun" : "Campuran",
		tone: score >= 2 ? "up" : score <= -2 ? "down" : "muted",
		detail: `${bits.join(" · ")}. Sinyal mekanis, bukan ramalan.`
	};
}
var TAPE = [
	{
		symbol: "^JKSE",
		label: "IHSG"
	},
	{
		symbol: "USDIDR=X",
		label: "USD/IDR"
	},
	{
		symbol: "GC=F",
		label: "Emas"
	},
	{
		symbol: "CL=F",
		label: "Minyak"
	},
	{
		symbol: "BTC-USD",
		label: "Bitcoin"
	},
	{
		symbol: "^GSPC",
		label: "S&P 500"
	},
	{
		symbol: "^IXIC",
		label: "Nasdaq"
	},
	{
		symbol: "^N225",
		label: "Nikkei"
	}
];
var DEFAULT_WATCH = [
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
	"CPIN.JK"
];
var KNOWN = [
	{
		symbol: "^JKSE",
		name: "IHSG",
		exchange: "Jakarta",
		type: "INDEX"
	},
	{
		symbol: "USDIDR=X",
		name: "Dolar AS / Rupiah",
		exchange: "CCY",
		type: "CURRENCY"
	},
	{
		symbol: "EURUSD=X",
		name: "Euro / Dolar AS",
		exchange: "CCY",
		type: "CURRENCY"
	},
	{
		symbol: "GC=F",
		name: "Emas berjangka",
		exchange: "COMEX",
		type: "FUTURE"
	},
	{
		symbol: "CL=F",
		name: "Minyak WTI",
		exchange: "NYMEX",
		type: "FUTURE"
	},
	{
		symbol: "BTC-USD",
		name: "Bitcoin",
		exchange: "CCC",
		type: "CRYPTOCURRENCY"
	},
	{
		symbol: "ETH-USD",
		name: "Ethereum",
		exchange: "CCC",
		type: "CRYPTOCURRENCY"
	},
	{
		symbol: "^GSPC",
		name: "S&P 500",
		exchange: "SNP",
		type: "INDEX"
	},
	{
		symbol: "^IXIC",
		name: "Nasdaq Composite",
		exchange: "NIM",
		type: "INDEX"
	},
	{
		symbol: "^DJI",
		name: "Dow Jones",
		exchange: "DJI",
		type: "INDEX"
	},
	{
		symbol: "SPY",
		name: "SPDR S&P 500",
		exchange: "NYSE",
		type: "ETF"
	},
	{
		symbol: "QQQ",
		name: "Invesco QQQ",
		exchange: "NASDAQ",
		type: "ETF"
	},
	{
		symbol: "AAPL",
		name: "Apple",
		exchange: "NASDAQ",
		type: "EQUITY"
	},
	{
		symbol: "MSFT",
		name: "Microsoft",
		exchange: "NASDAQ",
		type: "EQUITY"
	},
	{
		symbol: "NVDA",
		name: "NVIDIA",
		exchange: "NASDAQ",
		type: "EQUITY"
	},
	{
		symbol: "TSLA",
		name: "Tesla",
		exchange: "NASDAQ",
		type: "EQUITY"
	},
	{
		symbol: "AMZN",
		name: "Amazon",
		exchange: "NASDAQ",
		type: "EQUITY"
	},
	{
		symbol: "META",
		name: "Meta Platforms",
		exchange: "NASDAQ",
		type: "EQUITY"
	},
	{
		symbol: "GOOGL",
		name: "Alphabet",
		exchange: "NASDAQ",
		type: "EQUITY"
	},
	{
		symbol: "BBCA.JK",
		name: "Bank Central Asia",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "BBRI.JK",
		name: "Bank Rakyat Indonesia",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "BMRI.JK",
		name: "Bank Mandiri",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "BBNI.JK",
		name: "Bank Negara Indonesia",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "TLKM.JK",
		name: "Telkom Indonesia",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "ASII.JK",
		name: "Astra International",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "UNVR.JK",
		name: "Unilever Indonesia",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "GOTO.JK",
		name: "GoTo Gojek Tokopedia",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "ANTM.JK",
		name: "Aneka Tambang",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "MDKA.JK",
		name: "Merdeka Copper Gold",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "AMMN.JK",
		name: "Amman Mineral",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "ADRO.JK",
		name: "Alamtri Resources",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "ICBP.JK",
		name: "Indofood CBP",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "INDF.JK",
		name: "Indofood Sukses Makmur",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "CPIN.JK",
		name: "Charoen Pokphand",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "KLBF.JK",
		name: "Kalbe Farma",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "EXCL.JK",
		name: "XL Axiata",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "ISAT.JK",
		name: "Indosat",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "PGAS.JK",
		name: "Perusahaan Gas Negara",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "PTBA.JK",
		name: "Bukit Asam",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "BRPT.JK",
		name: "Barito Pacific",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "TOWR.JK",
		name: "Sarana Menara Nusantara",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "AMRT.JK",
		name: "Sumber Alfaria Trijaya",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "HMSP.JK",
		name: "HM Sampoerna",
		exchange: "Jakarta",
		type: "EQUITY"
	},
	{
		symbol: "SMGR.JK",
		name: "Semen Indonesia",
		exchange: "Jakarta",
		type: "EQUITY"
	}
];
var RANGES = [
	{
		id: "1d",
		label: "1H",
		title: "1 hari",
		range: "1d",
		interval: "5m",
		intraday: true
	},
	{
		id: "5d",
		label: "5H",
		title: "5 hari",
		range: "5d",
		interval: "15m",
		intraday: true
	},
	{
		id: "1mo",
		label: "1B",
		title: "1 bulan",
		range: "1mo",
		interval: "1d",
		intraday: false
	},
	{
		id: "3mo",
		label: "3B",
		title: "3 bulan",
		range: "3mo",
		interval: "1d",
		intraday: false
	},
	{
		id: "6mo",
		label: "6B",
		title: "6 bulan",
		range: "6mo",
		interval: "1d",
		intraday: false
	},
	{
		id: "1y",
		label: "1T",
		title: "1 tahun",
		range: "1y",
		interval: "1d",
		intraday: false
	},
	{
		id: "5y",
		label: "5T",
		title: "5 tahun",
		range: "5y",
		interval: "1wk",
		intraday: false
	}
];
var MODULES = [
	{
		id: "watch",
		label: "Pantauan"
	},
	{
		id: "chart",
		label: "Grafik"
	},
	{
		id: "quote",
		label: "Kuotasi"
	},
	{
		id: "news",
		label: "Berita"
	},
	{
		id: "ai",
		label: "Analisis"
	},
	{
		id: "risk",
		label: "Risiko"
	},
	{
		id: "heat",
		label: "Peta"
	},
	{
		id: "notes",
		label: "Catatan"
	}
];
var SLOT_IDS = [
	"left",
	"center",
	"side",
	"bottom",
	"corner",
	"dock"
];
var PRESETS = {
	meja: {
		label: "Meja",
		detail: "Pantauan, grafik, kuotasi, berita, analisis, risiko.",
		slots: {
			left: "watch",
			center: "chart",
			side: "quote",
			bottom: "news",
			corner: "ai",
			dock: "risk"
		}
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
			dock: "risk"
		}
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
			dock: "heat"
		}
	}
};
var FOCUSES = [
	{
		id: "bias",
		label: "Bias harian"
	},
	{
		id: "level",
		label: "Level & skenario"
	},
	{
		id: "risiko",
		label: "Risiko utama"
	},
	{
		id: "makro",
		label: "Kaitan makro"
	}
];
var memoryStorage = {
	getItem: () => null,
	setItem: () => void 0,
	removeItem: () => void 0
};
var initial = {
	symbol: "BBCA.JK",
	watchlist: DEFAULT_WATCH,
	preset: "meja",
	slots: PRESETS.meja.slots,
	provider: "grok",
	geminiKey: "",
	deepseekKey: "",
	focus: "bias",
	alerts: [],
	notes: [],
	showSma: true,
	range: "6mo"
};
var useTerminal = create()(persist((set) => ({
	...initial,
	setSymbol: (symbol) => set({ symbol }),
	addWatch: (symbol) => set((state) => ({
		symbol,
		watchlist: [symbol, ...state.watchlist.filter((item) => item !== symbol)].slice(0, 30)
	})),
	removeWatch: (symbol) => set((state) => {
		const watchlist = state.watchlist.filter((item) => item !== symbol);
		return {
			watchlist,
			symbol: state.symbol === symbol ? watchlist[0] ?? state.symbol : state.symbol
		};
	}),
	resetWatch: () => set({
		watchlist: DEFAULT_WATCH,
		symbol: DEFAULT_WATCH[0]
	}),
	setPreset: (preset) => set({
		preset,
		slots: { ...PRESETS[preset].slots }
	}),
	setSlot: (slot, module) => set((state) => {
		const slots = { ...state.slots };
		const previous = slots[slot];
		const other = Object.keys(slots).find((key) => key !== slot && slots[key] === module);
		slots[slot] = module;
		if (other) slots[other] = previous;
		return { slots };
	}),
	setProvider: (provider) => set({ provider }),
	setGeminiKey: (geminiKey) => set({ geminiKey }),
	setDeepseekKey: (deepseekKey) => set({ deepseekKey }),
	setFocus: (focus) => set({ focus }),
	setShowSma: (showSma) => set({ showSma }),
	setRange: (range) => set({ range }),
	addAlert: (alert) => set((state) => ({ alerts: [{
		...alert,
		id: `${alert.symbol}-${alert.direction}-${alert.price}-${Date.now()}`,
		triggered: false
	}, ...state.alerts].slice(0, 20) })),
	markAlert: (id) => set((state) => ({ alerts: state.alerts.map((alert) => alert.id === id ? {
		...alert,
		triggered: true
	} : alert) })),
	removeAlert: (id) => set((state) => ({ alerts: state.alerts.filter((alert) => alert.id !== id) })),
	addNote: (note) => set((state) => ({ notes: [{
		...note,
		id: `${Date.now()}`,
		at: Date.now()
	}, ...state.notes].slice(0, 50) })),
	removeNote: (id) => set((state) => ({ notes: state.notes.filter((note) => note.id !== id) }))
}), {
	name: "sentra-terminal-v1",
	skipHydration: true,
	storage: createJSONStorage(() => typeof window === "undefined" ? memoryStorage : localStorage),
	partialize: (state) => ({
		symbol: state.symbol,
		watchlist: state.watchlist,
		preset: state.preset,
		slots: state.slots,
		provider: state.provider,
		geminiKey: state.geminiKey,
		deepseekKey: state.deepseekKey,
		focus: state.focus,
		alerts: state.alerts,
		notes: state.notes,
		showSma: state.showSma,
		range: state.range
	}),
	merge: (persisted, current) => {
		const saved = persisted ?? {};
		const slots = {
			...current.slots,
			...saved.slots ?? {}
		};
		const watchlist = Array.isArray(saved.watchlist) && saved.watchlist.length > 0 ? saved.watchlist.filter((item) => typeof item === "string").slice(0, 30) : current.watchlist;
		return {
			...current,
			...saved,
			slots,
			watchlist,
			alerts: Array.isArray(saved.alerts) ? saved.alerts.slice(0, 20) : current.alerts,
			notes: Array.isArray(saved.notes) ? saved.notes.slice(0, 50) : current.notes
		};
	}
}));
var MarketContext = (0, import_react.createContext)(null);
function useMarket() {
	const value = (0, import_react.useContext)(MarketContext);
	if (!value) throw new Error("Konteks pasar belum siap.");
	return value;
}
function MarketProvider({ children, openSymbol }) {
	const watchlist = useTerminal((state) => state.watchlist);
	const symbols = (0, import_react.useMemo)(() => {
		return [.../* @__PURE__ */ new Set([...TAPE.map((item) => item.symbol), ...watchlist])];
	}, [watchlist]);
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey: ["quotes", symbols],
		queryFn: () => getQuotes({ data: { symbols } }),
		refetchInterval: 6e4,
		staleTime: 2e4
	});
	const quotes = query.data?.quotes ?? [];
	const bySymbol = (0, import_react.useMemo)(() => new Map(quotes.map((quote) => [quote.symbol, quote])), [quotes]);
	const value = {
		quotes,
		bySymbol,
		loading: query.isLoading,
		error: query.isError ? readError(query.error) : null,
		updatedAt: query.data?.asOf ?? null,
		refresh: () => {
			queryClient.invalidateQueries();
		},
		openSymbol
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MarketContext.Provider, {
		value,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertBridge, { bySymbol })]
	});
}
function AlertBridge({ bySymbol }) {
	const alerts = useTerminal((state) => state.alerts);
	const markAlert = useTerminal((state) => state.markAlert);
	(0, import_react.useEffect)(() => {
		for (const alert of alerts) {
			if (alert.triggered) continue;
			const quote = bySymbol.get(alert.symbol);
			if (quote?.price == null) continue;
			if (!(alert.direction === "above" ? quote.price >= alert.price : quote.price <= alert.price)) continue;
			markAlert(alert.id);
			toast(`Alert ${alert.symbol}`, { description: `Harga ${formatPrice(quote.price, quote.currency)} sudah ${alert.direction === "above" ? "menyentuh atau melewati" : "turun ke"} ${formatPrice(alert.price, quote.currency)}.` });
		}
	}, [
		alerts,
		bySymbol,
		markAlert
	]);
	return null;
}
function PanelFrame({ title, slot, tools, children }) {
	const current = useTerminal((state) => slot ? state.slots[slot] : null);
	const setSlot = useTerminal((state) => state.setSlot);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex h-full min-h-0 flex-col bg-panel",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex h-10 shrink-0 items-center gap-2 border-b border-line px-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xs font-medium tracking-wide text-muted uppercase",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ml-auto flex min-w-0 items-center gap-1",
				children: [tools, slot && current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					"aria-label": "Ganti modul panel",
					value: current,
					onChange: (event) => setSlot(slot, event.target.value),
					className: "h-8 max-w-28 truncate bg-transparent text-xs text-fg",
					children: MODULES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.label
					}, item.id))
				}) : null]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-0 flex-1 overflow-auto",
			children
		})]
	});
}
function ChartPanel({ slot }) {
	const symbol = useTerminal((state) => state.symbol);
	const range = useTerminal((state) => state.range);
	const setRange = useTerminal((state) => state.setRange);
	const showSma = useTerminal((state) => state.showSma);
	const setShowSma = useTerminal((state) => state.setShowSma);
	const { bySymbol } = useMarket();
	const quote = bySymbol.get(symbol);
	const spec = RANGES.find((item) => item.id === range) ?? RANGES[4];
	const query = useQuery({
		queryKey: [
			"chart",
			symbol,
			spec.range,
			spec.interval
		],
		queryFn: () => getChart({ data: {
			symbol,
			range: spec.range,
			interval: spec.interval
		} }),
		staleTime: 3e4
	});
	const currency = quote?.currency || query.data?.currency || "";
	const points = decorate(query.data?.bars ?? []);
	const box = useBox();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelFrame, {
		title: "Grafik",
		slot,
		tools: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-center gap-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setShowSma(!showSma),
				className: `h-8 px-2 text-xs ${showSma ? "text-accent" : "text-muted"}`,
				children: "SMA"
			})
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-full min-h-0 flex-col",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end justify-between gap-3 border-b border-line px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "truncate text-sm font-medium",
						children: quote?.name ?? symbol
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-mono text-lg tabular-nums",
						children: [
							formatPrice(quote?.price, currency),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-sm ${toneClass(quote?.changePct)}`,
								children: quote?.changePct == null ? "" : `${quote.changePct > 0 ? "+" : ""}${quote.changePct.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex shrink-0 gap-1 overflow-x-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hidden h-11 items-center pr-1 text-xs text-muted lg:inline-flex",
						children: [spec.title, showSma ? " · SMA 20/50" : ""]
					}), RANGES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						title: item.title,
						onClick: () => setRange(item.id),
						className: `h-11 min-w-11 px-2 text-xs ${item.id === spec.id ? "bg-accent text-bg" : "bg-panel-2 text-muted"}`,
						children: item.label
					}, item.id))]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: box.ref,
				className: "relative min-h-0 flex-1",
				children: query.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-sm text-muted",
					children: "Mengambil batang harga…"
				}) : query.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-sm text-down",
					children: readError(query.error)
				}) : points.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-sm text-muted",
					children: "Tidak ada batang untuk rentang ini."
				}) : box.size.w < 20 || box.size.h < 20 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-sm text-muted",
					children: "Menyiapkan grafik…"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ComposedChart, {
						data: points,
						margin: {
							top: 12,
							right: 8,
							left: 0,
							bottom: 0
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
								stroke: "var(--color-line)",
								vertical: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "t",
								tickFormatter: (value) => formatAxis(Number(value), spec.intraday),
								minTickGap: 32,
								tick: {
									fill: "var(--color-muted)",
									fontSize: 12
								},
								axisLine: false,
								tickLine: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								yAxisId: "price",
								orientation: "right",
								domain: ["auto", "auto"],
								tickFormatter: (value) => formatPrice(Number(value), currency),
								tick: {
									fill: "var(--color-muted)",
									fontSize: 12
								},
								axisLine: false,
								tickLine: false,
								width: 72
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								yAxisId: "vol",
								hide: true,
								domain: [0, (max) => max * 4]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
								content: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tip, {
									currency,
									intraday: spec.intraday
								}),
								cursor: { stroke: "var(--color-muted)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
								yAxisId: "vol",
								dataKey: "volume",
								fill: "var(--color-line)",
								isAnimationActive: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								yAxisId: "price",
								type: "monotone",
								dataKey: "close",
								stroke: "var(--color-accent)",
								fill: "var(--color-accent)",
								fillOpacity: .16,
								strokeWidth: 1.6,
								dot: false,
								isAnimationActive: false
							}),
							showSma ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
								yAxisId: "price",
								type: "monotone",
								dataKey: "sma20",
								stroke: "var(--color-fg)",
								strokeWidth: 1,
								dot: false,
								connectNulls: true,
								isAnimationActive: false
							}) : null,
							showSma ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
								yAxisId: "price",
								type: "monotone",
								dataKey: "sma50",
								stroke: "var(--color-muted)",
								strokeDasharray: "4 3",
								strokeWidth: 1,
								dot: false,
								connectNulls: true,
								isAnimationActive: false
							}) : null
						]
					})
				})
			})]
		})
	});
}
function decorate(bars) {
	const closes = bars.map((bar) => bar.close);
	const fast = sma(closes, 20);
	const slow = sma(closes, 50);
	return bars.map((bar, index) => ({
		...bar,
		sma20: fast[index] ?? null,
		sma50: slow[index] ?? null
	}));
}
function Tip({ active, payload, currency, intraday }) {
	const row = payload?.[0]?.payload;
	if (!active || !row) return null;
	const up = row.close >= row.open;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border border-line bg-panel px-3 py-2 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-1 text-muted",
				children: [formatAxis(row.t, intraday), " WIB"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-x-4 gap-y-1 font-mono tabular-nums",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Buka ", formatPrice(row.open, currency)] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Tinggi ", formatPrice(row.high, currency)] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Rendah ", formatPrice(row.low, currency)] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: up ? "text-up" : "text-down",
						children: ["Tutup ", formatPrice(row.close, currency)]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1 text-muted",
				children: ["Vol ", formatCompact(row.volume)]
			})
		]
	});
}
function useBox() {
	const ref = (0, import_react.useRef)(null);
	const [size, setSize] = (0, import_react.useState)({
		w: 0,
		h: 0
	});
	(0, import_react.useEffect)(() => {
		const element = ref.current;
		if (!element) return;
		const apply = () => setSize({
			w: element.clientWidth,
			h: element.clientHeight
		});
		apply();
		const observer = new ResizeObserver(apply);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	return {
		ref,
		size
	};
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function ModuleView({ id, slot }) {
	switch (id) {
		case "watch": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WatchPanel, { slot });
		case "chart": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPanel, { slot });
		case "quote": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuotePanel, { slot });
		case "news": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsPanel, { slot });
		case "ai": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiPanel, { slot });
		case "risk": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskPanel, { slot });
		case "heat": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeatPanel, { slot });
		case "notes": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesPanel, { slot });
		default: return null;
	}
}
function WatchPanel({ slot }) {
	const watchlist = useTerminal((state) => state.watchlist);
	const symbol = useTerminal((state) => state.symbol);
	const removeWatch = useTerminal((state) => state.removeWatch);
	const resetWatch = useTerminal((state) => state.resetWatch);
	const { bySymbol, openSymbol, loading, error } = useMarket();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PanelFrame, {
		title: "Pantauan",
		slot,
		children: [
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 py-2 text-sm text-down",
				children: error
			}) : null,
			loading && bySymbol.size === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 py-3 text-sm text-muted",
				children: "Mengambil kuotasi Yahoo…"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: watchlist.map((item) => {
				const quote = bySymbol.get(item);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "border-b border-line",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("flex min-h-11 items-center", item === symbol && "bg-panel-2"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openSymbol(item),
							className: "flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block truncate font-mono text-sm",
									children: item
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block truncate text-xs text-muted",
									children: quote?.name ?? "Menunggu"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-mono text-sm tabular-nums",
									children: formatPrice(quote?.price, quote?.currency)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("block font-mono text-xs tabular-nums", toneClass(quote?.changePct)),
									children: formatPct(quote?.changePct)
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": `Hapus ${item}`,
							onClick: () => removeWatch(item),
							className: "inline-flex h-11 w-11 shrink-0 items-center justify-center text-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					})
				}, item);
			}) }),
			watchlist.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 py-4 text-sm text-muted",
				children: "Pantauan kosong. Cari simbol untuk menambah."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: resetWatch,
				className: "px-3 py-3 text-xs text-muted",
				children: "Kembalikan pantauan awal"
			})
		]
	});
}
function QuotePanel({ slot }) {
	const symbol = useTerminal((state) => state.symbol);
	const range = useTerminal((state) => state.range);
	const { bySymbol } = useMarket();
	const quote = bySymbol.get(symbol);
	const spec = RANGES.find((item) => item.id === range) ?? RANGES[4];
	const chart = useQuery({
		queryKey: [
			"chart",
			symbol,
			spec.range,
			spec.interval
		],
		queryFn: () => getChart({ data: {
			symbol,
			range: spec.range,
			interval: spec.interval
		} }),
		staleTime: 3e4
	});
	const closes = chart.data?.bars.map((bar) => bar.close) ?? [];
	const sma20 = lastNumber(sma(closes, 20));
	const sma50 = lastNumber(sma(closes, 50));
	const rsiValue = rsi(closes);
	const levels = chart.data ? recentLevels(chart.data.bars) : null;
	const bias = mechanicalBias({
		price: quote?.price ?? null,
		sma20,
		sma50,
		rsi: rsiValue
	});
	const currency = quote?.currency;
	const weekPos = position(quote?.price, quote?.weekLow, quote?.weekHigh);
	const div = yieldPct(quote?.dividendYield ?? null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelFrame, {
		title: "Kuotasi",
		slot,
		tools: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => copyBrief(symbol, quote, sma20, sma50, rsiValue),
			className: "inline-flex h-8 items-center gap-1 px-2 text-xs text-muted",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), "Salin"]
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted",
						children: symbol
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm",
						children: quote?.name ?? "Memuat nama…"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 font-mono text-2xl tabular-nums",
						children: [formatPrice(quote?.price, currency), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-sm text-muted",
							children: currency
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("font-mono text-sm tabular-nums", toneClass(quote?.changePct)),
						children: [
							formatPrice(quote?.change, currency),
							" · ",
							formatPct(quote?.changePct)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 text-xs text-muted",
						children: [
							quote?.exchange || "—",
							" · ",
							formatWhen(quote?.marketTime),
							" WITA"
						]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border border-line bg-panel-2 p-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: cn("text-sm font-medium", bias.tone === "up" && "text-up", bias.tone === "down" && "text-down", bias.tone === "muted" && "text-fg"),
						children: bias.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-pretty text-muted",
						children: bias.detail
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "grid grid-cols-2 gap-x-3 gap-y-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Buka",
							value: formatPrice(quote?.open, currency)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Tutup lalu",
							value: formatPrice(quote?.prevClose, currency)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Tinggi",
							value: formatPrice(quote?.high, currency)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Rendah",
							value: formatPrice(quote?.low, currency)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Bid",
							value: formatPrice(quote?.bid, currency)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Ask",
							value: formatPrice(quote?.ask, currency)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Volume",
							value: formatCompact(quote?.volume)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Vol. rata-rata",
							value: formatCompact(quote?.avgVolume)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Kapitalisasi",
							value: formatCompact(quote?.marketCap)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "P/E",
							value: quote?.pe == null ? "—" : quote.pe.toLocaleString("id-ID", { maximumFractionDigits: 1 })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Dividen",
							value: div == null ? "—" : `${div.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "SMA 50 / 200",
							value: `${formatPrice(quote?.sma50, currency)} / ${formatPrice(quote?.sma200, currency)}`
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-1 flex justify-between text-xs text-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["52 minggu ", formatPrice(quote?.weekLow, currency)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatPrice(quote?.weekHigh, currency) })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-1 bg-panel-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-1 bg-accent",
						style: { width: `${weekPos}%` }
					})
				})] }),
				levels ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted",
					children: [
						"Swing dekat: sangga ",
						formatPrice(levels.support, currency),
						" · tahan",
						" ",
						formatPrice(levels.resistance, currency)
					]
				}) : null
			]
		})
	});
}
function NewsPanel({ slot }) {
	const symbol = useTerminal((state) => state.symbol);
	const query = useQuery({
		queryKey: ["news", symbol],
		queryFn: () => getNews({ data: { symbol } }),
		staleTime: 6e4
	});
	const items = query.data?.items ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PanelFrame, {
		title: "Berita",
		slot,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "px-3 pt-2 text-xs text-muted",
				children: [
					"Judul Google News terkait ",
					symbol,
					", 14 hari terakhir."
				]
			}),
			query.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 py-3 text-sm text-muted",
				children: "Membaca judul…"
			}) : null,
			query.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 py-3 text-sm text-down",
				children: readError(query.error)
			}) : null,
			!query.isLoading && items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 py-3 text-sm text-muted",
				children: "Tidak ada judul untuk simbol ini."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "border-b border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: item.link,
					target: "_blank",
					rel: "noreferrer",
					className: "block px-3 py-3 hover:bg-panel-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm text-pretty",
						children: item.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 block text-xs text-muted",
						children: [item.publisher, item.publishedAt ? ` · ${item.publishedAt}` : ""]
					})]
				})
			}, item.link)) })
		]
	});
}
function HeatPanel({ slot }) {
	const watchlist = useTerminal((state) => state.watchlist);
	const { bySymbol, openSymbol } = useMarket();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelFrame, {
		title: "Peta",
		slot,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 gap-1 p-2",
			children: watchlist.map((item) => {
				const quote = bySymbol.get(item);
				const pct = quote?.changePct ?? 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => openSymbol(item),
					className: cn("flex min-h-16 flex-col items-start justify-between p-2 text-left", pct > 0 && "bg-up/15", pct < 0 && "bg-down/15", pct === 0 && "bg-panel-2"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-xs",
						children: item.replace(".JK", "")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: cn("font-mono text-sm tabular-nums", toneClass(quote?.changePct)),
						children: formatPct(quote?.changePct)
					})]
				}, item);
			})
		})
	});
}
function RiskPanel({ slot }) {
	const symbol = useTerminal((state) => state.symbol);
	const { bySymbol } = useMarket();
	const quote = bySymbol.get(symbol);
	const fx = bySymbol.get("USDIDR=X")?.price ?? null;
	const [equity, setEquity] = (0, import_react.useState)("100000000");
	const [riskPct, setRiskPct] = (0, import_react.useState)("1");
	const [entry, setEntry] = (0, import_react.useState)("");
	const [stop, setStop] = (0, import_react.useState)("");
	const [target, setTarget] = (0, import_react.useState)("");
	const seeded = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (seeded.current === symbol || quote?.price == null) return;
		seeded.current = symbol;
		setEntry(String(quote.price));
		setStop("");
		setTarget("");
	}, [symbol, quote?.price]);
	const plan = (0, import_react.useMemo)(() => sizePosition({
		equity: parseLoose(equity),
		riskPct: parseLoose(riskPct),
		entry: parseLoose(entry),
		stop: parseLoose(stop),
		target: parseLoose(target),
		currency: quote?.currency ?? "IDR",
		fx,
		idx: symbol.endsWith(".JK"),
		index: symbol.startsWith("^") || quote?.quoteType === "INDEX"
	}), [
		equity,
		riskPct,
		entry,
		stop,
		target,
		quote?.currency,
		quote?.quoteType,
		fx,
		symbol
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelFrame, {
		title: "Risiko",
		slot,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "grid gap-3 p-3",
			onSubmit: (event) => event.preventDefault(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-pretty text-muted",
					children: "Modal diisi dalam rupiah. Untuk simbol berdenominasi dolar, jarak stop diubah memakai kurs USD/IDR di pita atas."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Modal (IDR)",
							value: equity,
							onChange: setEquity
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Risiko %",
							value: riskPct,
							onChange: setRiskPct
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: `Masuk (${quote?.currency ?? "—"})`,
							value: entry,
							onChange: setEntry
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Stop",
							value: stop,
							onChange: setStop
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Target",
							value: target,
							onChange: setTarget
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1",
					children: [
						"0.5",
						"1",
						"2"
					].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setRiskPct(value),
						className: cn("h-11 flex-1 text-sm", riskPct === value ? "bg-accent text-bg" : "bg-panel-2 text-muted"),
						children: [value.replace(".", ","), "%"]
					}, value))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "grid grid-cols-2 gap-2 border border-line bg-bg p-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Uang risiko",
							value: plan.riskText
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Jarak stop",
							value: plan.distanceText
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: plan.idx ? "Lot (100 saham)" : "Unit",
							value: plan.sizeText
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Nilai posisi",
							value: plan.valueText
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "R : R",
							value: plan.rrText
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Jika target kena",
							value: plan.rewardText
						})
					]
				}),
				plan.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-pretty text-muted",
					children: plan.note
				}) : null
			]
		})
	});
}
function NotesPanel({ slot }) {
	const symbol = useTerminal((state) => state.symbol);
	const notes = useTerminal((state) => state.notes);
	const alerts = useTerminal((state) => state.alerts);
	const addNote = useTerminal((state) => state.addNote);
	const removeNote = useTerminal((state) => state.removeNote);
	const addAlert = useTerminal((state) => state.addAlert);
	const removeAlert = useTerminal((state) => state.removeAlert);
	const { bySymbol } = useMarket();
	const quote = bySymbol.get(symbol);
	const [text, setText] = (0, import_react.useState)("");
	const [side, setSide] = (0, import_react.useState)("amati");
	const [alertPrice, setAlertPrice] = (0, import_react.useState)("");
	const [direction, setDirection] = (0, import_react.useState)("above");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelFrame, {
		title: "Catatan",
		slot,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4 p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2",
					onSubmit: (event) => {
						event.preventDefault();
						if (!text.trim()) return;
						addNote({
							symbol,
							side,
							price: quote?.price == null ? "" : String(quote.price),
							text: text.trim()
						});
						setText("");
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1",
							children: [
								["amati", "Amati"],
								["long", "Long"],
								["short", "Short"]
							].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSide(id),
								className: cn("h-11 flex-1 text-sm", side === id ? "bg-accent text-bg" : "bg-panel-2 text-muted"),
								children: label
							}, id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: text,
							onChange: (event) => setText(event.target.value.slice(0, 400)),
							placeholder: `Catatan untuk ${symbol}`,
							rows: 3,
							className: "w-full border border-line bg-bg px-2 py-2 text-sm outline-none focus:border-accent"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "h-11 w-full bg-accent text-sm font-medium text-bg",
							children: "Simpan catatan"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-y-2",
					children: [notes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-xs text-muted",
						children: "Belum ada catatan di peramban ini."
					}) : null, notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "border border-line p-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-mono text-xs",
									children: [
										note.symbol,
										" · ",
										note.side,
										note.price ? ` · ${note.price}` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-pretty",
									children: note.text
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted",
									children: formatWhen(note.at)
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Hapus catatan",
								onClick: () => removeNote(note.id),
								className: "text-muted",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						})
					}, note.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2 border-t border-line pt-3",
					onSubmit: (event) => {
						event.preventDefault();
						const price = Number(alertPrice);
						if (!Number.isFinite(price) || price <= 0) return;
						addAlert({
							symbol,
							price,
							direction
						});
						setAlertPrice("");
						toast("Alert disimpan", { description: "Dicek tiap kuotasi disegarkan. Bukan notifikasi ponsel." });
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs tracking-wide text-muted uppercase",
							children: "Alert harga"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Harga",
								value: alertPrice,
								onChange: setAlertPrice
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs text-muted",
								children: ["Arah", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: direction,
									onChange: (event) => setDirection(event.target.value),
									className: "h-11 border border-line bg-bg px-2 text-sm text-fg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "above",
										children: "Naik ke / lewat"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "below",
										children: "Turun ke / lewat"
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							className: "h-11 w-full border border-line text-sm",
							children: ["Pasang alert ", symbol]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-1",
					children: alerts.map((alert) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: cn("font-mono text-xs", alert.triggered && "text-accent"),
							children: [
								alert.symbol,
								" ",
								alert.direction === "above" ? "≥" : "≤",
								" ",
								alert.price,
								alert.triggered ? " · kena" : ""
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Hapus alert",
							onClick: () => removeAlert(alert.id),
							className: "text-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}, alert.id))
				})
			]
		})
	});
}
function AiPanel({ slot }) {
	const symbol = useTerminal((state) => state.symbol);
	const provider = useTerminal((state) => state.provider);
	const setProvider = useTerminal((state) => state.setProvider);
	const focus = useTerminal((state) => state.focus);
	const setFocus = useTerminal((state) => state.setFocus);
	const geminiKey = useTerminal((state) => state.geminiKey);
	const deepseekKey = useTerminal((state) => state.deepseekKey);
	const range = useTerminal((state) => state.range);
	const { bySymbol } = useMarket();
	const spec = RANGES.find((item) => item.id === range) ?? RANGES[4];
	const chart = useQuery({
		queryKey: [
			"chart",
			symbol,
			spec.range,
			spec.interval
		],
		queryFn: () => getChart({ data: {
			symbol,
			range: spec.range,
			interval: spec.interval
		} }),
		staleTime: 3e4
	});
	const news = useQuery({
		queryKey: ["news", symbol],
		queryFn: () => getNews({ data: { symbol } }),
		staleTime: 6e4
	});
	const [note, setNote] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [result, setResult] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setResult(null);
		setError(null);
	}, [symbol]);
	const needsKey = provider === "gemini" ? geminiKey.trim().length < 10 : provider === "deepseek" ? deepseekKey.trim().length < 10 : false;
	async function run() {
		const quote = bySymbol.get(symbol);
		const brief = buildBrief(symbol, quote, chart.data?.bars ?? [], news.data?.items ?? [], bySymbol);
		setPending(true);
		setError(null);
		try {
			const response = await analyzeMarket({ data: {
				provider,
				symbol,
				brief,
				note,
				focus,
				apiKey: provider === "gemini" ? geminiKey : provider === "deepseek" ? deepseekKey : ""
			} });
			setResult({
				model: response.model,
				parsed: response.parsed,
				raw: response.raw
			});
		} catch (caught) {
			setError(readError(caught));
		} finally {
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelFrame, {
		title: "Analisis",
		slot,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-1",
					children: [
						["grok", "Grok"],
						["gemini", "Gemini"],
						["deepseek", "DeepSeek"]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setProvider(id),
						className: cn("h-11 text-sm", provider === id ? "bg-accent text-bg" : "bg-panel-2 text-muted"),
						children: label
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-pretty text-muted",
					children: provider === "grok" ? "Grok memakai kuota aplikasi ini. Analisis hanya jalan saat tombol ditekan." : "Gemini dan DeepSeek memakai kunci Anda. Kunci disimpan di peramban ini dan dikirim hanya saat menganalisis."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1",
					children: FOCUSES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFocus(item.id),
						className: cn("h-9 px-2 text-xs", focus === item.id ? "bg-fg text-bg" : "bg-panel-2 text-muted"),
						children: item.label
					}, item.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: note,
					onChange: (event) => setNote(event.target.value.slice(0, 500)),
					rows: 2,
					placeholder: "Konteks tambahan, opsional. Misalnya: saya sudah punya posisi.",
					className: "w-full border border-line bg-bg px-2 py-2 text-sm outline-none focus:border-accent"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: pending || needsKey,
					onClick: () => void run(),
					className: "h-11 w-full bg-accent text-sm font-medium text-bg disabled:opacity-50",
					children: pending ? "Menganalisis…" : `Analisis ${symbol}`
				}),
				needsKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-accent",
					children: "Isi kunci di tombol Kunci AI pada bilah atas."
				}) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-down",
					children: error
				}) : null,
				result?.parsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnalysisView, {
					model: result.model,
					data: result.parsed
				}) : null,
				result && !result.parsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "overflow-auto border border-line bg-bg p-2 text-xs whitespace-pre-wrap",
					children: result.raw || "Model tidak mengembalikan teks."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-pretty text-muted",
					children: "Bukan saran investasi. Model bisa keliru atau ketinggalan dari harga terakhir."
				})
			]
		})
	});
}
function AnalysisView({ model, data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "space-y-3 border border-line bg-bg p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: cn("text-xs font-medium tracking-wide uppercase", data.bias === "naik" && "text-up", data.bias === "turun" && "text-down", data.bias === "netral" && "text-accent"),
					children: [
						data.bias,
						" · ",
						data.keyakinan
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted",
					children: model
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-base font-medium text-balance",
				children: data.judul
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-pretty",
				children: data.ringkas
			}),
			data.teknikal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-pretty text-muted",
				children: data.teknikal
			}) : null,
			data.level.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-1",
				children: data.level.map((level) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-accent",
							children: level.harga
						}),
						" ",
						level.label,
						level.catatan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [" — ", level.catatan]
						}) : null
					]
				}, `${level.label}-${level.harga}`))
			}) : null,
			data.risiko.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "list-disc space-y-1 pl-4 text-sm text-pretty",
				children: data.risiko.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
			}) : null,
			data.jika_break_atas ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-up",
					children: "Jika tembus atas. "
				}), data.jika_break_atas]
			}) : null,
			data.jika_break_bawah ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-down",
					children: "Jika tembus bawah. "
				}), data.jika_break_bawah]
			}) : null
		]
	});
}
function buildBrief(symbol, quote, bars, news, bySymbol) {
	const closes = bars.map((bar) => bar.close);
	const sma20 = lastNumber(sma(closes, 20));
	const sma50 = lastNumber(sma(closes, 50));
	const rsiValue = rsi(closes);
	const levels = recentLevels(bars.map((bar) => ({
		...bar,
		t: 0,
		open: bar.close,
		volume: 0
	})));
	return [
		quote ? `${quote.symbol} ${quote.name} | ${quote.exchange} | ${quote.currency} | tipe ${quote.quoteType}` : symbol,
		quote ? `harga ${quote.price} perubahan ${quote.change} (${quote.changePct}%) buka ${quote.open} tinggi ${quote.high} rendah ${quote.low} sebelumnya ${quote.prevClose}` : "harga belum tersedia",
		quote ? `volume ${quote.volume} rata-rata ${quote.avgVolume} kapitalisasi ${quote.marketCap} PE ${quote.pe} dividen ${quote.dividendYield}` : "",
		quote ? `52w ${quote.weekLow}-${quote.weekHigh} bid ${quote.bid} ask ${quote.ask} sma50-kuotasi ${quote.sma50} sma200-kuotasi ${quote.sma200}` : "",
		`indikator deret aktif: SMA20 ${sma20} SMA50 ${sma50} RSI14 ${rsiValue == null ? "n/a" : rsiValue.toFixed(1)}`,
		levels ? `swing support ${levels.support} resistance ${levels.resistance}` : "",
		`penutupan terbaru: ${closes.slice(-24).map((value) => Math.abs(value) >= 100 ? Math.round(value) : Math.round(value * 100) / 100).join(", ")}`,
		"pita makro:",
		...TAPE.map((item) => {
			const row = bySymbol.get(item.symbol);
			return row ? `${item.label} ${row.price} (${row.changePct}%)` : `${item.label} n/a`;
		}),
		"judul berita:",
		...news.length ? news.slice(0, 5).map((item) => `- ${item.title}`) : ["- tidak ada"]
	].filter(Boolean).join("\n");
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "truncate font-mono text-sm tabular-nums",
			children: value
		})]
	});
}
function Field({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-1 text-xs text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			inputMode: "decimal",
			value,
			onChange: (event) => onChange(event.target.value.replace(/[^\d.,-]/g, "")),
			className: "h-11 border border-line bg-bg px-2 font-mono text-sm text-fg outline-none focus:border-accent"
		})]
	});
}
function position(price, low, high) {
	if (price == null || low == null || high == null || high <= low) return 0;
	return Math.min(100, Math.max(0, (price - low) / (high - low) * 100));
}
async function copyBrief(symbol, quote, sma20, sma50, rsiValue) {
	const currency = quote?.currency;
	const text = [
		`${symbol} ${quote?.name ?? ""}`.trim(),
		`${formatPrice(quote?.price, currency)} ${currency ?? ""} ${formatPct(quote?.changePct)}`.trim(),
		`O ${formatPrice(quote?.open, currency)} H ${formatPrice(quote?.high, currency)} L ${formatPrice(quote?.low, currency)} Prev ${formatPrice(quote?.prevClose, currency)}`,
		`RSI ${rsiValue == null ? "—" : rsiValue.toFixed(0)} SMA20 ${formatPrice(sma20, currency)} SMA50 ${formatPrice(sma50, currency)}`
	].join("\n");
	try {
		await navigator.clipboard.writeText(text);
		toast("Ringkas disalin");
	} catch {
		toast("Tidak bisa menyalin");
	}
}
function sizePosition(input) {
	const empty = {
		riskText: "—",
		distanceText: "—",
		sizeText: "—",
		valueText: "—",
		rrText: "—",
		rewardText: "—",
		note: input.index ? "Ini indeks, bukan saham yang bisa dibeli langsung. Angka hanya skenario." : "",
		idx: input.idx
	};
	if (![
		input.equity,
		input.riskPct,
		input.entry,
		input.stop
	].every((value) => Number.isFinite(value))) return empty;
	if (input.equity <= 0 || input.riskPct <= 0 || input.entry <= 0 || input.stop <= 0) return empty;
	const distance = Math.abs(input.entry - input.stop);
	if (distance === 0) return {
		...empty,
		note: "Stop tidak boleh sama dengan harga masuk."
	};
	const riskIdr = input.equity * (input.riskPct / 100);
	const fx = input.currency === "IDR" ? 1 : input.fx;
	if (fx == null || fx <= 0) return {
		...empty,
		note: "Kurs USD/IDR belum masuk, jadi ukuran posisi dolar belum bisa dihitung."
	};
	const riskQuote = input.currency === "IDR" ? riskIdr : riskIdr / fx;
	let units = Math.floor(riskQuote / distance);
	let lots = null;
	if (input.idx) {
		lots = Math.floor(units / 100);
		units = lots * 100;
	}
	const valueQuote = units * input.entry;
	const valueIdr = input.currency === "IDR" ? valueQuote : valueQuote * fx;
	const rewardPer = Number.isFinite(input.target) && input.target > 0 ? Math.abs(input.target - input.entry) : null;
	const rr = rewardPer == null ? null : rewardPer / distance;
	const rewardQuote = rewardPer == null ? null : rewardPer * units;
	const rewardIdr = rewardQuote == null ? null : input.currency === "IDR" ? rewardQuote : rewardQuote * fx;
	return {
		riskText: formatIdr(riskIdr),
		distanceText: `${formatPrice(distance, input.currency)} ${input.currency}`,
		sizeText: input.idx ? `${lots ?? 0} lot · ${units} saham` : `${units}`,
		valueText: input.currency === "IDR" ? formatIdr(valueIdr) : `${formatPrice(valueQuote, "USD")} USD · ${formatIdr(valueIdr)}`,
		rrText: rr == null ? "Isi target" : `1 : ${rr.toLocaleString("id-ID", { maximumFractionDigits: 2 })}`,
		rewardText: rewardIdr == null ? "—" : formatIdr(rewardIdr),
		note: input.index ? "Ini indeks. Hasilnya skenario nilai, bukan order." : input.idx ? "Saham IDX dibulatkan ke bawah per lot 100." : input.currency !== "IDR" ? "Jarak stop dalam dolar, modal tetap rupiah." : "",
		idx: input.idx
	};
}
function parseLoose(value) {
	const trimmed = value.trim();
	if (!trimmed) return NaN;
	if (trimmed.includes(",") && trimmed.includes(".")) return Number(trimmed.replace(/\./g, "").replace(",", "."));
	if (trimmed.includes(",")) return Number(trimmed.replace(",", "."));
	if ((trimmed.match(/\./g) ?? []).length > 1) return Number(trimmed.replace(/\./g, ""));
	return Number(trimmed);
}
function formatIdr(value) {
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0
	}).format(value);
}
function DesktopBoard({ preset }) {
	const outer = Ro({ id: `sentra-${preset}-outer` });
	const mid = Ro({ id: `sentra-${preset}-mid` });
	const low = Ro({ id: `sentra-${preset}-low` });
	const right = Ro({ id: `sentra-${preset}-right` });
	const slots = useTerminal((state) => state.slots);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(mo, {
		orientation: "horizontal",
		className: "h-full",
		id: "sentra-outer",
		defaultLayout: outer.defaultLayout,
		onLayoutChanged: outer.onLayoutChanged,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
				id: "left",
				defaultSize: "20%",
				minSize: "14%",
				className: "min-h-0 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleView, {
					id: slots.left,
					slot: "left"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar$1, { axis: "x" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
				id: "center",
				defaultSize: "54%",
				minSize: "34%",
				className: "min-h-0 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(mo, {
					orientation: "vertical",
					className: "h-full",
					defaultLayout: mid.defaultLayout,
					onLayoutChanged: mid.onLayoutChanged,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
							id: "top",
							defaultSize: "64%",
							minSize: "30%",
							className: "min-h-0 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleView, {
								id: slots.center,
								slot: "center"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar$1, { axis: "y" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
							id: "low",
							defaultSize: "36%",
							minSize: "18%",
							className: "min-h-0 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(mo, {
								orientation: "horizontal",
								className: "h-full",
								defaultLayout: low.defaultLayout,
								onLayoutChanged: low.onLayoutChanged,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
										id: "bottom",
										defaultSize: "56%",
										minSize: "30%",
										className: "min-h-0 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleView, {
											id: slots.bottom,
											slot: "bottom"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar$1, { axis: "x" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
										id: "corner",
										defaultSize: "44%",
										minSize: "24%",
										className: "min-h-0 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleView, {
											id: slots.corner,
											slot: "corner"
										})
									})
								]
							})
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar$1, { axis: "x" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
				id: "side",
				defaultSize: "26%",
				minSize: "16%",
				className: "min-h-0 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(mo, {
					orientation: "vertical",
					className: "h-full",
					defaultLayout: right.defaultLayout,
					onLayoutChanged: right.onLayoutChanged,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
							id: "side-top",
							defaultSize: "58%",
							minSize: "28%",
							className: "min-h-0 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleView, {
								id: slots.side,
								slot: "side"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar$1, { axis: "y" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(yo, {
							id: "dock",
							defaultSize: "42%",
							minSize: "20%",
							className: "min-h-0 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleView, {
								id: slots.dock,
								slot: "dock"
							})
						})
					]
				})
			})
		]
	});
}
function Bar$1({ axis }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(xo, { className: cn("bg-line", axis === "x" ? "w-1.5" : "h-1.5") });
}
function MobileBoard({ module, onModule }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full min-h-0 flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex gap-1 overflow-x-auto border-b border-line px-2 py-2",
			children: MODULES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => onModule(item.id),
				className: cn("h-11 shrink-0 px-3 text-sm", module === item.id ? "bg-accent text-bg" : "bg-panel-2 text-muted"),
				children: item.label
			}, item.id))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-0 flex-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleView, { id: module })
		})]
	});
}
function resetLayoutStorage(preset) {
	if (typeof window === "undefined") return;
	for (const part of [
		"outer",
		"mid",
		"low",
		"right"
	]) window.localStorage.removeItem(`react-resizable-panels:sentra-${preset}-${part}`);
}
var SLOT_LABEL = {
	left: "Kolom kiri",
	center: "Tengah atas",
	side: "Kanan atas",
	bottom: "Bawah kiri",
	corner: "Bawah tengah",
	dock: "Kanan bawah"
};
function SearchDialog({ open, onOpenChange }) {
	const [query, setQuery] = (0, import_react.useState)("");
	const [hits, setHits] = (0, import_react.useState)([]);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const { openSymbol } = useMarket();
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const q = query.trim();
		const local = filterKnown(q);
		setHits(local);
		if (q.length < 1) {
			setPending(false);
			setError(null);
			return;
		}
		const handle = window.setTimeout(() => {
			setPending(true);
			searchMarket({ data: { query: q } }).then((result) => {
				setHits(mergeHits(result.hits, local));
				setError(null);
			}).catch((caught) => setError(readError(caught))).finally(() => setPending(false));
		}, 280);
		return () => window.clearTimeout(handle);
	}, [open, query]);
	const manual = /^[\^A-Za-z0-9.=-]{1,24}$/.test(query.trim()) ? query.trim().toUpperCase() : "";
	function choose(symbol) {
		openSymbol(symbol);
		onOpenChange(false);
		setQuery("");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-bg/80" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed inset-x-3 top-16 z-50 border border-line bg-panel md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "sr-only",
					children: "Cari simbol"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "sr-only",
					children: "Cari saham, indeks, kurs, atau kripto dari Yahoo Finance."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e, {
					shouldFilter: false,
					label: "Cari simbol",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Input, {
						value: query,
						onValueChange: setQuery,
						placeholder: "BBCA, emas, bitcoin, AAPL…",
						className: "h-12 w-full border-b border-line bg-transparent px-3 text-sm outline-none"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.List, {
						className: "max-h-80 overflow-auto p-1",
						children: [
							pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "px-2 py-2 text-xs text-muted",
								children: "Mencari di Yahoo…"
							}) : null,
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "px-2 py-2 text-xs text-down",
								children: error
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Empty, {
								className: "px-2 py-3 text-sm text-muted",
								children: "Tidak ada hasil."
							}),
							manual && !hits.some((hit) => hit.symbol === manual) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.Item, {
								value: manual,
								onSelect: () => choose(manual),
								className: "flex min-h-11 cursor-pointer items-center px-2 text-sm",
								children: ["Gunakan simbol ", manual]
							}) : null,
							hits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.Item, {
								value: `${hit.symbol} ${hit.name}`,
								onSelect: () => choose(hit.symbol),
								className: "flex min-h-11 cursor-pointer items-center justify-between gap-3 px-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-mono text-sm",
										children: hit.symbol
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate text-xs text-muted",
										children: hit.name
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-xs text-muted",
									children: hit.exchange || hit.type
								})]
							}, hit.symbol))
						]
					})]
				})
			]
		})] })
	});
}
function LayoutDialog({ open, onOpenChange, onReset }) {
	const preset = useTerminal((state) => state.preset);
	const setPreset = useTerminal((state) => state.setPreset);
	const slots = useTerminal((state) => state.slots);
	const setSlot = useTerminal((state) => state.setSlot);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-bg/80" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed inset-x-3 top-14 bottom-6 z-50 overflow-auto border border-line bg-panel p-4 md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-base font-medium",
					children: "Tata letak"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "mt-1 text-sm text-pretty text-muted",
					children: "Pilih preset, lalu ganti modul tiap kotak. Di layar lebar, seret garis antar panel. Ukuran tersimpan di peramban ini."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-2",
					children: Object.keys(PRESETS).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setPreset(id),
						className: cn("border px-3 py-3 text-left", preset === id ? "border-accent bg-panel-2" : "border-line"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-medium",
							children: PRESETS[id].label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted",
							children: PRESETS[id].detail
						})]
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-2",
					children: SLOT_IDS.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center justify-between gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: SLOT_LABEL[slot]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: slots[slot],
							onChange: (event) => setSlot(slot, event.target.value),
							className: "h-11 border border-line bg-bg px-2 text-sm text-fg",
							children: [
								["watch", "Pantauan"],
								["chart", "Grafik"],
								["quote", "Kuotasi"],
								["news", "Berita"],
								["ai", "Analisis"],
								["risk", "Risiko"],
								["heat", "Peta"],
								["notes", "Catatan"]
							].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: id,
								children: label
							}, id))
						})]
					}, slot))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mt-4 h-11 w-full border border-line text-sm",
					onClick: () => {
						resetLayoutStorage(preset);
						onReset();
					},
					children: "Kembalikan ukuran panel"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
					className: "mt-2 h-11 w-full bg-accent text-sm font-medium text-bg",
					children: "Selesai"
				})
			]
		})] })
	});
}
function KeysDialog({ open, onOpenChange }) {
	const geminiKey = useTerminal((state) => state.geminiKey);
	const deepseekKey = useTerminal((state) => state.deepseekKey);
	const setGeminiKey = useTerminal((state) => state.setGeminiKey);
	const setDeepseekKey = useTerminal((state) => state.setDeepseekKey);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-bg/80" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed inset-x-3 top-16 z-50 border border-line bg-panel p-4 md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-base font-medium",
					children: "Kunci AI"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "mt-1 text-sm text-pretty text-muted",
					children: "Grok sudah terhubung. Gemini dan DeepSeek opsional. Kunci tidak disimpan di server, hanya di peramban ini, dan hanya dikirim saat Anda menekan Analisis."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-4 flex flex-col gap-1 text-xs text-muted",
					children: ["Gemini", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						autoComplete: "off",
						value: geminiKey,
						onChange: (event) => setGeminiKey(event.target.value.trim()),
						className: "h-11 border border-line bg-bg px-2 font-mono text-sm text-fg outline-none focus:border-accent"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 flex flex-col gap-1 text-xs text-muted",
					children: ["DeepSeek", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						autoComplete: "off",
						value: deepseekKey,
						onChange: (event) => setDeepseekKey(event.target.value.trim()),
						className: "h-11 border border-line bg-bg px-2 font-mono text-sm text-fg outline-none focus:border-accent"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mt-3 text-xs text-muted",
					onClick: () => {
						setGeminiKey("");
						setDeepseekKey("");
					},
					children: "Hapus kedua kunci"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
					className: "mt-4 h-11 w-full bg-accent text-sm font-medium text-bg",
					children: "Simpan di peramban"
				})
			]
		})] })
	});
}
function filterKnown(query) {
	const q = query.trim().toLowerCase();
	return (q ? KNOWN.filter((item) => item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q)) : KNOWN.slice(0, 8)).slice(0, 8);
}
function mergeHits(remote, local) {
	const seen = /* @__PURE__ */ new Set();
	const merged = [];
	for (const hit of [...remote, ...local]) {
		if (seen.has(hit.symbol)) continue;
		seen.add(hit.symbol);
		merged.push(hit);
	}
	return merged.slice(0, 12);
}
function zoned(date, timeZone) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		weekday: "short",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).formatToParts(date);
	const map = {};
	for (const part of parts) map[part.type] = part.value;
	return {
		weekday: map.weekday ?? "",
		minutes: Number(map.hour ?? "0") * 60 + Number(map.minute ?? "0")
	};
}
function weekend(day) {
	return day === "Sat" || day === "Sun";
}
function marketSessions(now) {
	const idx = zoned(now, "Asia/Jakarta");
	const us = zoned(now, "America/New_York");
	return [
		{
			id: "idx",
			...idxStatus(idx)
		},
		{
			id: "us",
			...usStatus(us)
		},
		{
			id: "crypto",
			label: "Kripto 24 jam",
			open: true
		}
	];
}
function idxStatus(clock) {
	if (weekend(clock.weekday)) return {
		label: "IDX libur",
		open: false
	};
	const m = clock.minutes;
	if (m >= 525 && m < 540) return {
		label: "IDX pra-buka",
		open: true
	};
	if (m >= 540 && m < 720) return {
		label: "IDX sesi 1",
		open: true
	};
	if (m >= 720 && m < 810) return {
		label: "IDX istirahat",
		open: false
	};
	if (m >= 810 && m < 950) return {
		label: "IDX sesi 2",
		open: true
	};
	if (m >= 950 && m < 960) return {
		label: "IDX pra-tutup",
		open: true
	};
	return {
		label: "IDX tutup",
		open: false
	};
}
function usStatus(clock) {
	if (weekend(clock.weekday)) return {
		label: "AS libur",
		open: false
	};
	const m = clock.minutes;
	if (m >= 240 && m < 570) return {
		label: "AS pra-buka",
		open: true
	};
	if (m >= 570 && m < 960) return {
		label: "AS buka",
		open: true
	};
	if (m >= 960 && m < 1200) return {
		label: "AS after",
		open: true
	};
	return {
		label: "AS tutup",
		open: false
	};
}
function clockLabel(now) {
	return new Intl.DateTimeFormat("id-ID", {
		timeZone: "Asia/Makassar",
		weekday: "short",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).format(now);
}
function TerminalShell() {
	const [viewport, setViewport] = (0, import_react.useState)(null);
	const [mobileModule, setMobileModule] = (0, import_react.useState)("watch");
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [layoutOpen, setLayoutOpen] = (0, import_react.useState)(false);
	const [keysOpen, setKeysOpen] = (0, import_react.useState)(false);
	const [now, setNow] = (0, import_react.useState)(null);
	const [layoutNonce, setLayoutNonce] = (0, import_react.useState)(0);
	const preset = useTerminal((state) => state.preset);
	(0, import_react.useEffect)(() => {
		useTerminal.persist.rehydrate();
	}, []);
	(0, import_react.useEffect)(() => {
		const tick = () => setNow(/* @__PURE__ */ new Date());
		tick();
		const id = window.setInterval(tick, 3e4);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		const media = window.matchMedia("(min-width: 1024px)");
		const apply = () => setViewport(media.matches ? "desktop" : "mobile");
		apply();
		media.addEventListener("change", apply);
		return () => media.removeEventListener("change", apply);
	}, []);
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
			const target = event.target;
			if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
			if (event.key === "/" || (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setSearchOpen(true);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	function openSymbol(symbol) {
		useTerminal.getState().addWatch(symbol);
		if (viewport !== "desktop") setMobileModule("chart");
	}
	const sessions = now ? marketSessions(now) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MarketProvider, {
		openSymbol,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex h-full min-h-0 flex-col",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex flex-wrap items-center gap-2 border-b border-line bg-panel px-3 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid size-8 place-items-center bg-accent font-mono text-sm font-semibold text-bg",
									children: "S"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "leading-tight",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-sm font-semibold tracking-wide",
										children: "SENTRA"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted",
										children: "Terminal pasar"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono text-xs text-muted tabular-nums",
								children: now ? `${clockLabel(now)} WITA` : "— WITA"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex min-w-0 flex-1 gap-1 overflow-x-auto",
								children: sessions.map((session) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex h-7 shrink-0 items-center gap-1 border border-line px-2 text-xs text-muted",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", session.open ? "bg-up" : "bg-muted") }), session.label]
								}, session.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ml-auto flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
										label: "Cari simbol",
										onClick: () => setSearchOpen(true),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshButton, {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
										label: "Tata letak",
										onClick: () => setLayoutOpen(true),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { className: "size-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
										label: "Kunci AI",
										onClick: () => setKeysOpen(true),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "size-4" })
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tape, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "min-h-0 flex-1",
						children: viewport === "desktop" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DesktopBoard, { preset }, `${preset}-${layoutNonce}`) : viewport === "mobile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileBoard, {
							module: mobileModule,
							onModule: setMobileModule
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-full items-center justify-center text-sm text-muted",
							children: "Menyiapkan meja SENTRA…"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
						className: "flex h-8 items-center border-t border-line px-3 text-xs text-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: "Kuotasi Yahoo Finance, dapat tertunda. Berita Google News. Bukan saran investasi."
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchDialog, {
				open: searchOpen,
				onOpenChange: setSearchOpen
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDialog, {
				open: layoutOpen,
				onOpenChange: setLayoutOpen,
				onReset: () => setLayoutNonce((value) => value + 1)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeysDialog, {
				open: keysOpen,
				onOpenChange: setKeysOpen
			})
		]
	});
}
function Tape() {
	const { bySymbol, loading, error } = useMarket();
	const symbol = useTerminal((state) => state.symbol);
	const { openSymbol } = useMarket();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex overflow-x-auto border-b border-line bg-bg",
		children: [error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "px-3 py-2 text-xs text-down",
			children: error
		}) : null, TAPE.map((item) => {
			const quote = bySymbol.get(item.symbol);
			const active = symbol === item.symbol;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => openSymbol(item.symbol),
				className: cn("flex h-14 shrink-0 flex-col justify-center border-r border-line px-3 text-left", active && "bg-panel"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted",
					children: item.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono text-sm tabular-nums",
					children: [
						loading && !quote ? "…" : formatPrice(quote?.price, quote?.currency),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: toneClass(quote?.changePct),
							children: formatPct(quote?.changePct)
						})
					]
				})]
			}, item.symbol);
		})]
	});
}
function RefreshButton() {
	const client = useQueryClient();
	const [spin, setSpin] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
		label: "Segarkan data",
		onClick: () => {
			setSpin(true);
			client.invalidateQueries().finally(() => window.setTimeout(() => setSpin(false), 600));
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: cn("size-4", spin && "animate-spin") })
	});
}
function IconButton({ label, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		title: label,
		onClick,
		className: "inline-flex h-11 w-11 items-center justify-center border border-line bg-bg text-fg",
		children
	});
}
var SplitComponent = TerminalShell;
//#endregion
export { SplitComponent as component };
