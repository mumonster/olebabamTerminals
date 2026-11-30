import "@tanstack/react-start/server-only";
import type { Bar, ChartPayload, NewsItem, Quote, SearchHit } from "@/lib/market/types";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

const SYMBOL_RE = /^[\^A-Z0-9.=-]{1,24}$/;

type CacheEntry<T> = { at: number; data: T };

const cache = new Map<string, CacheEntry<unknown>>();
let auth: { cookie: string; crumb: string; at: number } | null = null;

export function cleanSymbol(value: string) {
  return value.trim().toUpperCase();
}

export function isSymbol(value: string) {
  return SYMBOL_RE.test(value);
}

function remember<T>(key: string, ttl: number, data: T) {
  cache.set(key, { at: Date.now(), data });
  return data;
}

function recall<T>(key: string, ttl: number) {
  const hit = cache.get(key) as CacheEntry<T> | undefined;
  if (!hit || Date.now() - hit.at > ttl) return null;
  return hit.data;
}

function absorb(jar: Map<string, string>, response: Response) {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const listed = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  const lines = listed.length > 0 ? listed : [response.headers.get("set-cookie") ?? ""];
  for (const line of lines) {
    const part = line.split(";")[0] ?? "";
    const index = part.indexOf("=");
    if (index > 0) jar.set(part.slice(0, index).trim(), part.slice(index + 1).trim());
  }
}

function cookieHeader(jar: Map<string, string>) {
  return [...jar.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
}

async function loadAuth(force = false) {
  if (!force && auth && Date.now() - auth.at < 15 * 60_000) return auth;
  const jar = new Map<string, string>();
  const headers = { "User-Agent": UA, Accept: "*/*" };
  const consent = await fetch("https://fc.yahoo.com", { headers, redirect: "manual" });
  absorb(jar, consent);
  const crumbRes = await fetch("https://query1.finance.yahoo.com/v1/test/getcrumb", {
    headers: { ...headers, Cookie: cookieHeader(jar) },
  });
  absorb(jar, crumbRes);
  const crumb = (await crumbRes.text()).trim();
  if (!crumb || crumb.includes("<") || crumb.length > 80) {
    throw new Error("Yahoo menolak sesi data. Coba lagi sebentar.");
  }
  auth = { cookie: cookieHeader(jar), crumb, at: Date.now() };
  return auth;
}

async function yahooGet(url: string, withAuth: boolean) {
  const session = withAuth ? await loadAuth() : null;
  const target = new URL(url);
  if (session) target.searchParams.set("crumb", session.crumb);
  const response = await fetch(target, {
    headers: {
      "User-Agent": UA,
      Accept: "application/json,text/plain,*/*",
      ...(session ? { Cookie: session.cookie } : {}),
    },
    signal: AbortSignal.timeout(12_000),
  });
  if (withAuth && (response.status === 401 || response.status === 403)) {
    auth = null;
    const retry = await loadAuth(true);
    target.searchParams.set("crumb", retry.crumb);
    const second = await fetch(target, {
      headers: {
        "User-Agent": UA,
        Accept: "application/json,text/plain,*/*",
        Cookie: retry.cookie,
      },
      signal: AbortSignal.timeout(12_000),
    });
    if (!second.ok) throw new Error(`Yahoo menolak permintaan (${second.status}).`);
    return second;
  }
  if (!response.ok) throw new Error(`Yahoo menolak permintaan (${response.status}).`);
  return response;
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function text(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export async function fetchQuotes(symbols: string[]): Promise<Quote[]> {
  const unique = [...new Set(symbols.map(cleanSymbol).filter(isSymbol))].slice(0, 40);
  if (unique.length === 0) return [];
  const key = `q:${unique.slice().sort().join(",")}`;
  const cached = recall<Quote[]>(key, 20_000);
  if (cached) return reorder(unique, cached);
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(unique.join(","))}`;
  const response = await yahooGet(url, true);
  const body = (await response.json()) as {
    quoteResponse?: { result?: Record<string, unknown>[] };
  };
  const quotes = (body.quoteResponse?.result ?? []).map(mapQuote);
  remember(key, 20_000, quotes);
  return reorder(unique, quotes);
}

function reorder(order: string[], quotes: Quote[]) {
  const map = new Map(quotes.map((quote) => [quote.symbol, quote]));
  return order.map((symbol) => map.get(symbol)).filter((quote): quote is Quote => Boolean(quote));
}

function mapQuote(raw: Record<string, unknown>): Quote {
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
    marketTime: num(raw.regularMarketTime),
  };
}

export async function fetchChart(
  symbol: string,
  range: string,
  interval: string,
): Promise<ChartPayload> {
  const clean = cleanSymbol(symbol);
  if (!isSymbol(clean)) throw new Error("Simbol tidak dikenal.");
  const key = `c:${clean}:${range}:${interval}`;
  const cached = recall<ChartPayload>(key, 45_000);
  if (cached) return cached;
  const yahooInterval = interval === "4h" ? "60m" : interval;
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(clean)}?range=${encodeURIComponent(range)}&interval=${encodeURIComponent(yahooInterval)}&includePrePost=false`;
  const response = await yahooGet(url, false);
  const body = (await response.json()) as {
    chart?: {
      error?: { description?: string } | null;
      result?: {
        meta?: { currency?: string; symbol?: string };
        timestamp?: number[];
        indicators?: { quote?: { open?: (number | null)[]; high?: (number | null)[]; low?: (number | null)[]; close?: (number | null)[]; volume?: (number | null)[] }[] };
      }[];
    };
  };
  if (body.chart?.error?.description) throw new Error(body.chart.error.description);
  const result = body.chart?.result?.[0];
  if (!result) throw new Error("Grafik tidak tersedia untuk simbol ini.");
  const stamps = result.timestamp ?? [];
  const quote = result.indicators?.quote?.[0];
  const bars: Bar[] = [];
  for (let i = 0; i < stamps.length; i += 1) {
    const open = quote?.open?.[i];
    const high = quote?.high?.[i];
    const low = quote?.low?.[i];
    const close = quote?.close?.[i];
    const volume = quote?.volume?.[i] ?? 0;
    const t = stamps[i];
    if (
      t == null ||
      open == null ||
      high == null ||
      low == null ||
      close == null ||
      !Number.isFinite(open) ||
      !Number.isFinite(close)
    ) {
      continue;
    }
    bars.push({ t, open, high, low, close, volume: volume ?? 0 });
  }
  const framed = interval === "4h" ? resampleHours(bars, 4) : bars;
  const cap = interval === "4h" || interval === "1wk" || interval === "1mo" ? 420 : 700;
  const payload: ChartPayload = {
    symbol: result.meta?.symbol ?? clean,
    currency: result.meta?.currency ?? "",
    bars: framed.slice(-cap),
  };
  return remember(key, 45_000, payload);
}

export async function fetchNews(symbol: string, source = "all"): Promise<NewsItem[]> {
  const clean = cleanSymbol(symbol);
  if (!isSymbol(clean)) return [];
  const origin = ["all", "cnbc", "bloomberg", "yahoo", "detik"].includes(source) ? source : "all";
  const key = `n:${clean}:${origin}`;
  const cached = recall<NewsItem[]>(key, 5 * 60_000);
  if (cached) return cached;
  const site =
    origin === "cnbc"
      ? " site:cnbc.com"
      : origin === "bloomberg"
        ? " site:bloomberg.com"
        : origin === "yahoo"
          ? " (site:finance.yahoo.com OR site:news.yahoo.com)"
          : origin === "detik"
            ? " site:detik.com"
            : "";
  const query = `${newsQuery(clean)}${site} when:14d`;
  const local = origin === "detik" || origin === "all";
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=${local ? "id" : "en"}&gl=${local ? "ID" : "US"}&ceid=${local ? "ID:id" : "US:en"}`;
  const response = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/rss+xml,text/xml,*/*" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Berita tidak tersedia (${response.status}).`);
  const xml = await response.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 12).map((match) => {
    const block = match[1] ?? "";
    const publisher = decodeXml(pickTag(block, "source")) || "Google News";
    let title = decodeXml(pickTag(block, "title"));
    const suffix = ` - ${publisher}`;
    if (publisher && title.endsWith(suffix)) title = title.slice(0, -suffix.length);
    return {
      title,
      link: pickTag(block, "link"),
      publisher,
      publishedAt: pickTag(block, "pubDate"),
    };
  });
  return remember(
    key,
    5 * 60_000,
    items.filter((item) => item.title && item.link.startsWith("http")),
  );
}

function resampleHours(bars: Bar[], hours: number) {
  const span = hours * 3600;
  const groups = new Map<number, Bar>();
  for (const bar of bars) {
    const key = Math.floor(bar.t / span) * span;
    const prev = groups.get(key);
    if (!prev) {
      groups.set(key, { ...bar, t: key });
      continue;
    }
    prev.high = Math.max(prev.high, bar.high);
    prev.low = Math.min(prev.low, bar.low);
    prev.close = bar.close;
    prev.volume += bar.volume;
  }
  return [...groups.values()].sort((a, b) => a.t - b.t);
}

function newsQuery(symbol: string) {
  const named: Record<string, string> = {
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
    "ETH-USD": "Ethereum",
    "SOL-USD": "Solana",
    "XRP-USD": "XRP",
    "BNB-USD": "BNB",
    "DOGE-USD": "Dogecoin",
  };
  if (named[symbol]) return named[symbol];
  if (symbol.endsWith(".JK")) return `${symbol.slice(0, -3)} saham`;
  if (symbol.endsWith("-USD")) return symbol.slice(0, -4);
  return symbol;
}

function pickTag(block: string, tag: string) {
  const cdata = block.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`));
  if (cdata?.[1]) return cdata[1].trim();
  const plain = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
  return plain?.[1]?.trim() ?? "";
}

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, '"')
    .replace(/&#39;|'/g, "'");
}

export async function searchSymbols(query: string): Promise<SearchHit[]> {
  const q = query.trim().slice(0, 40);
  if (q.length < 1) return [];
  const key = `s:${q.toLowerCase()}`;
  const cached = recall<SearchHit[]>(key, 60_000);
  if (cached) return cached;
  const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=12&newsCount=0&enableFuzzyQuery=false`;
  const response = await yahooGet(url, false);
  const body = (await response.json()) as {
    quotes?: Record<string, unknown>[];
  };
  const hits = (body.quotes ?? [])
    .map((item) => ({
      symbol: text(item.symbol),
      name: text(item.shortname, text(item.longname, text(item.symbol))),
      exchange: text(item.exchDisp, text(item.exchange, "")),
      type: text(item.quoteType, text(item.typeDisp, "")),
    }))
    .filter((item) => isSymbol(item.symbol))
    .sort((a, b) => rank(q, b) - rank(q, a))
    .slice(0, 10);
  return remember(key, 60_000, hits);
}

function rank(query: string, hit: SearchHit) {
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
