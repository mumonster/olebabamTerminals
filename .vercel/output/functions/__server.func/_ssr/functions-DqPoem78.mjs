import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/functions-DqPoem78.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var RANGES = /* @__PURE__ */ new Set([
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
var getQuotes_createServerFn_handler = createServerRpc({
	id: "6a55e3afc7bd0b8f00f75aaf77ac5f3cbc81901d77cd7e14e55a3e9b23a5f1a0",
	name: "getQuotes",
	filename: "src/lib/market/functions.ts"
}, (opts) => getQuotes.__executeServer(opts));
var getQuotes = createServerFn({ method: "POST" }).validator((input) => {
	const symbols = Array.isArray(input?.symbols) ? input.symbols.map((item) => String(item)).slice(0, 40) : [];
	if (symbols.length === 0) throw new Error("Tidak ada simbol.");
	return { symbols };
}).handler(getQuotes_createServerFn_handler, async ({ data }) => {
	const { fetchQuotes } = await import("./yahoo.server-Dagplis3.mjs");
	return {
		quotes: await fetchQuotes(data.symbols),
		asOf: Date.now()
	};
});
var getChart_createServerFn_handler = createServerRpc({
	id: "8b1a65c1696bb860f7ff18b60414d22da32a64a978f96bb380a19f0b7fb13f66",
	name: "getChart",
	filename: "src/lib/market/functions.ts"
}, (opts) => getChart.__executeServer(opts));
var getChart = createServerFn({ method: "POST" }).validator((input) => {
	const row = input ?? {};
	const symbol = String(row.symbol ?? "");
	const range = String(row.range ?? "6mo");
	const interval = String(row.interval ?? "1d");
	if (!RANGES.has(range) || !INTERVALS.has(interval)) throw new Error("Rentang grafik tidak valid.");
	return {
		symbol,
		range,
		interval
	};
}).handler(getChart_createServerFn_handler, async ({ data }) => {
	const { fetchChart } = await import("./yahoo.server-Dagplis3.mjs");
	return fetchChart(data.symbol, data.range, data.interval);
});
var getNews_createServerFn_handler = createServerRpc({
	id: "75bef1c552d6369c886dca7e4339a34e4448a8a53381133dc285489b44defa6b",
	name: "getNews",
	filename: "src/lib/market/functions.ts"
}, (opts) => getNews.__executeServer(opts));
var getNews = createServerFn({ method: "POST" }).validator((input) => {
	return { symbol: String(input?.symbol ?? "") };
}).handler(getNews_createServerFn_handler, async ({ data }) => {
	const { fetchNews } = await import("./yahoo.server-Dagplis3.mjs");
	return { items: await fetchNews(data.symbol) };
});
var searchMarket_createServerFn_handler = createServerRpc({
	id: "94bcd4115526f9e3c472221b1cc825fe2509d9dc1886d6dda3f08514a7943ab8",
	name: "searchMarket",
	filename: "src/lib/market/functions.ts"
}, (opts) => searchMarket.__executeServer(opts));
var searchMarket = createServerFn({ method: "POST" }).validator((input) => {
	const query = String(input?.query ?? "").trim().slice(0, 40);
	if (query.length < 1) throw new Error("Ketik simbol atau nama.");
	return { query };
}).handler(searchMarket_createServerFn_handler, async ({ data }) => {
	const { searchSymbols } = await import("./yahoo.server-Dagplis3.mjs");
	return { hits: await searchSymbols(data.query) };
});
var analyzeMarket_createServerFn_handler = createServerRpc({
	id: "2fba133ab3812637a747c949ea46e13a938954e9f798d35dff19d7a6135f393a",
	name: "analyzeMarket",
	filename: "src/lib/market/functions.ts"
}, (opts) => analyzeMarket.__executeServer(opts));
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
}).handler(analyzeMarket_createServerFn_handler, async ({ data }) => {
	const { runAnalysis } = await import("./ai.server-D0PxBZkG.mjs");
	return runAnalysis(data);
});
//#endregion
export { analyzeMarket_createServerFn_handler, getChart_createServerFn_handler, getNews_createServerFn_handler, getQuotes_createServerFn_handler, searchMarket_createServerFn_handler };
