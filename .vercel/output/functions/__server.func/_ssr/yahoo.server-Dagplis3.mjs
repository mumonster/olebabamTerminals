//#region node_modules/.nitro/vite/services/ssr/assets/yahoo.server-Dagplis3.js
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
var SYMBOL_RE = /^[\^A-Z0-9.=-]{1,24}$/;
var cache = /* @__PURE__ */ new Map();
var auth = null;
function cleanSymbol(value) {
	return value.trim().toUpperCase();
}
function isSymbol(value) {
	return SYMBOL_RE.test(value);
}
function remember(key, ttl, data) {
	cache.set(key, {
		at: Date.now(),
		data
	});
	return data;
}
function recall(key, ttl) {
	const hit = cache.get(key);
	if (!hit || Date.now() - hit.at > ttl) return null;
	return hit.data;
}
function absorb(jar, response) {
	const headers = response.headers;
	const listed = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
	const lines = listed.length > 0 ? listed : [response.headers.get("set-cookie") ?? ""];
	for (const line of lines) {
		const part = line.split(";")[0] ?? "";
		const index = part.indexOf("=");
		if (index > 0) jar.set(part.slice(0, index).trim(), part.slice(index + 1).trim());
	}
}
function cookieHeader(jar) {
	return [...jar.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
}
async function loadAuth(force = false) {
	if (!force && auth && Date.now() - auth.at < 9e5) return auth;
	const jar = /* @__PURE__ */ new Map();
	const headers = {
		"User-Agent": UA,
		Accept: "*/*"
	};
	absorb(jar, await fetch("https://fc.yahoo.com", {
		headers,
		redirect: "manual"
	}));
	const crumbRes = await fetch("https://query1.finance.yahoo.com/v1/test/getcrumb", { headers: {
		...headers,
		Cookie: cookieHeader(jar)
	} });
	absorb(jar, crumbRes);
	const crumb = (await crumbRes.text()).trim();
	if (!crumb || crumb.includes("<") || crumb.length > 80) throw new Error("Yahoo menolak sesi data. Coba lagi sebentar.");
	auth = {
		cookie: cookieHeader(jar),
		crumb,
		at: Date.now()
	};
	return auth;
}
async function yahooGet(url, withAuth) {
	const session = withAuth ? await loadAuth() : null;
	const target = new URL(url);
	if (session) target.searchParams.set("crumb", session.crumb);
	const response = await fetch(target, {
		headers: {
			"User-Agent": UA,
			Accept: "application/json,text/plain,*/*",
			...session ? { Cookie: session.cookie } : {}
		},
		signal: AbortSignal.timeout(12e3)
	});
	if (withAuth && (response.status === 401 || response.status === 403)) {
		auth = null;
		const retry = await loadAuth(true);
		target.searchParams.set("crumb", retry.crumb);
		const second = await fetch(target, {
			headers: {
				"User-Agent": UA,
				Accept: "application/json,text/plain,*/*",
				Cookie: retry.cookie
			},
			signal: AbortSignal.timeout(12e3)
		});
		if (!second.ok) throw new Error(`Yahoo menolak permintaan (${second.status}).`);
		return second;
	}
	if (!response.ok) throw new Error(`Yahoo menolak permintaan (${response.status}).`);
	return response;
}
function num(value) {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function text(value, fallback = "") {
	return typeof value === "string" && value.trim() ? value.trim() : fallback;
}
async function fetchQuotes(symbols) {
	const unique = [...new Set(symbols.map(cleanSymbol).filter(isSymbol))].slice(0, 40);
	if (unique.length === 0) return [];
	const key = `q:${unique.slice().sort().join(",")}`;
	const cached = recall(key, 2e4);
	if (cached) return reorder(unique, cached);
	const quotes = ((await (await yahooGet(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(unique.join(","))}`, true)).json()).quoteResponse?.result ?? []).map(mapQuote);
	remember(key, 2e4, quotes);
	return reorder(unique, quotes);
}
function reorder(order, quotes) {
	const map = new Map(quotes.map((quote) => [quote.symbol, quote]));
	return order.map((symbol) => map.get(symbol)).filter((quote) => Boolean(quote));
}
function mapQuote(raw) {
	const dividend = num(raw.dividendYield);
	return {
		symbol: text(raw.symbol),
		name: text(raw.shortName, text(raw.longName, text(raw.symbol))),
		price: num(raw.regularMarketPrice),
		change: num(raw.regularMarketChange),
		changePct: num(raw.regularMarketChangePercent),
		open: num(raw.regularMarketOpen),
		high: num(raw.regularMarketDayHigh),
		low: num(raw.regularMarketDayLow),
		prevClose: num(raw.regularMarketPreviousClose),
		volume: num(raw.regularMarketVolume),
		avgVolume: num(raw.averageDailyVolume3Month),
		marketCap: num(raw.marketCap),
		weekHigh: num(raw.fiftyTwoWeekHigh),
		weekLow: num(raw.fiftyTwoWeekLow),
		currency: text(raw.currency, "USD"),
		exchange: text(raw.fullExchangeName, text(raw.exchange, "")),
		quoteType: text(raw.quoteType),
		pe: num(raw.trailingPE),
		dividendYield: dividend,
		bid: num(raw.bid),
		ask: num(raw.ask),
		sma50: num(raw.fiftyDayAverage),
		sma200: num(raw.twoHundredDayAverage),
		marketTime: num(raw.regularMarketTime)
	};
}
async function fetchChart(symbol, range, interval) {
	const clean = cleanSymbol(symbol);
	if (!isSymbol(clean)) throw new Error("Simbol tidak dikenal.");
	const key = `c:${clean}:${range}:${interval}`;
	const cached = recall(key, 45e3);
	if (cached) return cached;
	const body = await (await yahooGet(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(clean)}?range=${encodeURIComponent(range)}&interval=${encodeURIComponent(interval)}&includePrePost=false`, false)).json();
	if (body.chart?.error?.description) throw new Error(body.chart.error.description);
	const result = body.chart?.result?.[0];
	if (!result) throw new Error("Grafik tidak tersedia untuk simbol ini.");
	const stamps = result.timestamp ?? [];
	const quote = result.indicators?.quote?.[0];
	const bars = [];
	for (let i = 0; i < stamps.length; i += 1) {
		const open = quote?.open?.[i];
		const high = quote?.high?.[i];
		const low = quote?.low?.[i];
		const close = quote?.close?.[i];
		const volume = quote?.volume?.[i] ?? 0;
		const t = stamps[i];
		if (t == null || open == null || high == null || low == null || close == null || !Number.isFinite(open) || !Number.isFinite(close)) continue;
		bars.push({
			t,
			open,
			high,
			low,
			close,
			volume: volume ?? 0
		});
	}
	return remember(key, 45e3, {
		symbol: result.meta?.symbol ?? clean,
		currency: result.meta?.currency ?? "",
		bars: bars.slice(-700)
	});
}
async function fetchNews(symbol) {
	const clean = cleanSymbol(symbol);
	if (!isSymbol(clean)) return [];
	const key = `n:${clean}`;
	const cached = recall(key, 3e5);
	if (cached) return cached;
	const query = `${newsQuery(clean)} when:14d`;
	const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=id&gl=ID&ceid=ID:id`;
	const response = await fetch(url, {
		headers: {
			"User-Agent": UA,
			Accept: "application/rss+xml,text/xml,*/*"
		},
		signal: AbortSignal.timeout(12e3)
	});
	if (!response.ok) throw new Error(`Berita tidak tersedia (${response.status}).`);
	return remember(key, 3e5, [...(await response.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 8).map((match) => {
		const block = match[1] ?? "";
		const publisher = decodeXml(pickTag(block, "source")) || "Google News";
		let title = decodeXml(pickTag(block, "title"));
		const suffix = ` - ${publisher}`;
		if (publisher && title.endsWith(suffix)) title = title.slice(0, -suffix.length);
		return {
			title,
			link: pickTag(block, "link"),
			publisher,
			publishedAt: pickTag(block, "pubDate")
		};
	}).filter((item) => item.title && item.link.startsWith("http")));
}
function newsQuery(symbol) {
	const named = {
		"^JKSE": "IHSG",
		"^GSPC": "S&P 500",
		"^IXIC": "Nasdaq",
		"^DJI": "Dow Jones",
		"^N225": "Nikkei",
		"^HSI": "Hang Seng",
		"USDIDR=X": "kurs dolar rupiah",
		"EURUSD=X": "EUR USD",
		"GC=F": "harga emas",
		"CL=F": "harga minyak WTI",
		"BTC-USD": "Bitcoin",
		"ETH-USD": "Ethereum"
	};
	if (named[symbol]) return named[symbol];
	if (symbol.endsWith(".JK")) return `${symbol.slice(0, -3)} saham`;
	if (symbol.endsWith("-USD")) return symbol.slice(0, -4);
	return symbol;
}
function pickTag(block, tag) {
	const cdata = block.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`));
	if (cdata?.[1]) return cdata[1].trim();
	return block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))?.[1]?.trim() ?? "";
}
function decodeXml(value) {
	return value.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">").replace(/"/g, "\"").replace(/&#39;|'/g, "'");
}
async function searchSymbols(query) {
	const q = query.trim().slice(0, 40);
	if (q.length < 1) return [];
	const key = `s:${q.toLowerCase()}`;
	const cached = recall(key, 6e4);
	if (cached) return cached;
	return remember(key, 6e4, ((await (await yahooGet(`https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=12&newsCount=0&enableFuzzyQuery=false`, false)).json()).quotes ?? []).map((item) => ({
		symbol: text(item.symbol),
		name: text(item.shortname, text(item.longname, text(item.symbol))),
		exchange: text(item.exchDisp, text(item.exchange, "")),
		type: text(item.quoteType, text(item.typeDisp, ""))
	})).filter((item) => isSymbol(item.symbol)).sort((a, b) => rank(q, b) - rank(q, a)).slice(0, 10));
}
function rank(query, hit) {
	const q = query.toUpperCase();
	const symbol = hit.symbol.toUpperCase();
	let score = 0;
	if (symbol === q) score += 200;
	if (symbol === `${q}.JK`) score += 180;
	if (symbol.startsWith(q)) score += 40;
	if (hit.name.toUpperCase().includes(q)) score += 20;
	if (!q.includes(".") && symbol.endsWith(".JK")) score += 16;
	if (hit.type === "ETF" && !q.includes("ETF")) score -= 25;
	return score;
}
//#endregion
export { fetchChart, fetchNews, fetchQuotes, searchSymbols };
