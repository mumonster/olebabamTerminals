import { createServerFn } from "@tanstack/react-start";
import type { ProviderId } from "@/lib/market/types";

const RANGES = new Set(["1d", "5d", "1mo", "3mo", "6mo", "1y", "5y", "max"]);
const INTERVALS = new Set(["1m", "2m", "5m", "15m", "30m", "60m", "4h", "1d", "1wk", "1mo"]);
const PROVIDERS = new Set<ProviderId>(["grok", "gemini", "deepseek"]);

export const getQuotes = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const symbols = Array.isArray((input as { symbols?: unknown })?.symbols)
      ? (input as { symbols: unknown[] }).symbols.map((item) => String(item)).slice(0, 60)
      : [];
    if (symbols.length === 0) throw new Error("Tidak ada simbol.");
    return { symbols };
  })
  .handler(async ({ data }) => {
    const { fetchQuotes } = await import("./yahoo.server");
    const quotes = await fetchQuotes(data.symbols);
    return { quotes, asOf: Date.now() };
  });

export const getChart = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { symbol?: unknown; range?: unknown; interval?: unknown };
    const symbol = String(row.symbol ?? "");
    const range = String(row.range ?? "6mo");
    const interval = String(row.interval ?? "1d");
    if (!RANGES.has(range) || !INTERVALS.has(interval)) throw new Error("Rentang grafik tidak valid.");
    return { symbol, range, interval };
  })
  .handler(async ({ data }) => {
    const { fetchChart } = await import("./yahoo.server");
    return fetchChart(data.symbol, data.range, data.interval);
  });

export const getNews = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { symbol?: unknown; source?: unknown };
    const symbol = String(row.symbol ?? "");
    const source = String(row.source ?? "all");
    if (!["all", "cnbc", "bloomberg", "yahoo", "detik"].includes(source)) {
      throw new Error("Sumber berita tidak dikenal.");
    }
    return { symbol, source };
  })
  .handler(async ({ data }) => {
    const { fetchNews } = await import("./yahoo.server");
    const items = await fetchNews(data.symbol, data.source);
    return { items };
  });

export const getOnchain = createServerFn({ method: "POST" })
  .validator((input: unknown) => input ?? {})
  .handler(async () => {
    const { fetchOnchain } = await import("./onchain.server");
    return fetchOnchain();
  });

export const getMoney = createServerFn({ method: "POST" })
  .validator((input: unknown) => input ?? {})
  .handler(async () => {
    const { fetchMoney } = await import("./money.server");
    return fetchMoney();
  });

export const searchMarket = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const query = String((input as { query?: unknown })?.query ?? "").trim().slice(0, 40);
    if (query.length < 1) throw new Error("Ketik simbol atau nama.");
    return { query };
  })
  .handler(async ({ data }) => {
    const { searchSymbols } = await import("./yahoo.server");
    const hits = await searchSymbols(data.query);
    return { hits };
  });

export const analyzeMarket = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as {
      provider?: unknown;
      symbol?: unknown;
      brief?: unknown;
      note?: unknown;
      focus?: unknown;
      apiKey?: unknown;
    };
    const provider = String(row.provider ?? "") as ProviderId;
    if (!PROVIDERS.has(provider)) throw new Error("Penyedia analisis tidak dikenal.");
    const symbol = String(row.symbol ?? "").trim().slice(0, 24);
    const brief = String(row.brief ?? "").slice(0, 6000);
    const note = String(row.note ?? "").slice(0, 500);
    const focus = String(row.focus ?? "bias").slice(0, 20);
    const apiKey = String(row.apiKey ?? "").trim().slice(0, 200);
    if (!symbol || brief.length < 20) throw new Error("Data simbol belum cukup untuk dianalisis.");
    if ((provider === "gemini" || provider === "deepseek") && apiKey.length < 10) {
      throw new Error("Isi kunci API penyedia ini dulu. Kunci tetap di peramban Anda.");
    }
    return { provider, symbol, brief, note, focus, apiKey: provider === "grok" ? "" : apiKey };
  })
  .handler(async ({ data }) => {
    const { runAnalysis } = await import("./ai.server");
    return runAnalysis(data);
  });
