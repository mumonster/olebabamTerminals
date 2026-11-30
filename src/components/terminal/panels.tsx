import { useQuery } from "@tanstack/react-query";
import { Copy, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ChartPanel } from "@/components/terminal/chart-panel";
import { useMarket } from "@/components/terminal/market";
import { PanelFrame } from "@/components/terminal/panel-frame";
import { WatchAdder } from "@/components/terminal/watch-add";
import { analyzeMarket, getChart, getNews } from "@/lib/market/functions";
import {
  formatCompact,
  formatPct,
  formatPrice,
  formatWhen,
  readError,
  toneClass,
  yieldPct,
} from "@/lib/market/format";
import { lastNumber, mechanicalBias, recentLevels, rsi, sma } from "@/lib/market/indicators";
import type { FocusId, NewsItem, ParsedAnalysis, Quote } from "@/lib/market/types";
import { classifyNews } from "@/lib/market/news";
import { FOCUSES, HEAT_CLASSES, NEWS_SOURCES, TAPE, rangeSpec, type HeatClassId, type ModuleId, type NewsSourceId, type SlotId } from "@/lib/market/universe";
import { cn } from "@/lib/cn";
import { useTerminal } from "@/lib/terminal/store";

export function ModuleView({ id, slot }: { id: ModuleId; slot?: SlotId }) {
  switch (id) {
    case "watch":
      return <WatchPanel slot={slot} />;
    case "chart":
      return <ChartPanel slot={slot} />;
    case "quote":
      return <QuotePanel slot={slot} />;
    case "news":
      return <NewsPanel slot={slot} />;
    case "ai":
      return <AiPanel slot={slot} />;
    case "risk":
      return <RiskPanel slot={slot} />;
    case "heat":
      return <HeatPanel slot={slot} />;
    case "notes":
      return <NotesPanel slot={slot} />;
    default:
      return null;
  }
}

function WatchPanel({ slot }: { slot?: SlotId }) {
  const watchlist = useTerminal((state) => state.watchlist);
  const symbol = useTerminal((state) => state.symbol);
  const removeWatch = useTerminal((state) => state.removeWatch);
  const { bySymbol, openSymbol, loading, error } = useMarket();

  return (
    <PanelFrame title="Pantauan" slot={slot}>
      <WatchAdder />
      {error ? <p className="px-3 py-2 text-sm text-down">{error}</p> : null}
      {loading && bySymbol.size === 0 ? (
        <p className="px-3 py-3 text-sm text-muted">Mengambil kuotasi Yahoo…</p>
      ) : null}
      <ul>
        {watchlist.map((item) => {
          const quote = bySymbol.get(item);
          const active = item === symbol;
          return (
            <li key={item} className="border-b border-line">
              <div className={cn("flex min-h-11 items-center", active && "bg-panel-2")}>
                <button
                  type="button"
                  onClick={() => openSymbol(item)}
                  className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left"
                >
                <span className="min-w-0 flex-1 truncate font-mono text-sm" title={quote?.name ?? item}>
                  {item}
                </span>
                <span className="font-mono text-sm tabular-nums">{formatPrice(quote?.price, quote?.currency)}</span>
                <span className={cn("w-16 text-right font-mono text-xs tabular-nums", toneClass(quote?.changePct))}>
                  {formatPct(quote?.changePct)}
                </span>
                </button>
                <button
                  type="button"
                  aria-label={`Hapus ${item}`}
                  onClick={() => removeWatch(item)}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-muted"
                >
                  <X className="size-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {watchlist.length === 0 ? (
        <p className="px-3 py-4 text-sm text-muted">Pantauan kosong. Cari simbol untuk menambah.</p>
      ) : null}
    </PanelFrame>
  );
}

function QuotePanel({ slot }: { slot?: SlotId }) {
  const symbol = useTerminal((state) => state.symbol);
  const range = useTerminal((state) => state.range);
  const { bySymbol } = useMarket();
  const quote = bySymbol.get(symbol);
  const spec = rangeSpec(range);
  const chart = useQuery({
    queryKey: ["chart", symbol, spec.range, spec.interval],
    queryFn: () => getChart({ data: { symbol, range: spec.range, interval: spec.interval } }),
    staleTime: 30_000,
  });
  const closes = chart.data?.bars.map((bar) => bar.close) ?? [];
  const sma20 = lastNumber(sma(closes, 20));
  const sma50 = lastNumber(sma(closes, 50));
  const rsiValue = rsi(closes);
  const levels = chart.data ? recentLevels(chart.data.bars) : null;
  const bias = mechanicalBias({ price: quote?.price ?? null, sma20, sma50, rsi: rsiValue });
  const currency = quote?.currency;
  const weekPos = position(quote?.price, quote?.weekLow, quote?.weekHigh);
  const div = yieldPct(quote?.dividendYield ?? null);

  return (
    <PanelFrame
      title="Kuotasi"
      slot={slot}
      tools={
        <button
          type="button"
          onClick={() => copyBrief(symbol, quote, sma20, sma50, rsiValue)}
          className="inline-flex h-8 items-center gap-1 px-2 text-xs text-muted"
        >
          <Copy className="size-3.5" />
          Salin
        </button>
      }
    >
      <div className="space-y-3 p-3">
        <div>
          <div className="text-xs text-muted">{symbol}</div>
          <div className="text-sm">{quote?.name ?? "Memuat nama…"}</div>
          <div className="mt-1 font-mono text-2xl tabular-nums">
            {formatPrice(quote?.price, currency)}
            <span className="ml-2 text-sm text-muted">{currency}</span>
          </div>
          <div className={cn("font-mono text-sm tabular-nums", toneClass(quote?.changePct))}>
            {formatPrice(quote?.change, currency)} · {formatPct(quote?.changePct)}
          </div>
          <div className="mt-1 text-xs text-muted">
            {quote?.exchange || "—"} · {formatWhen(quote?.marketTime)} WITA
          </div>
        </div>
        <div className="border border-line bg-panel-2 p-2">
          <div
            className={cn(
              "text-sm font-medium",
              bias.tone === "up" && "text-up",
              bias.tone === "down" && "text-down",
              bias.tone === "muted" && "text-fg",
            )}
          >
            {bias.label}
          </div>
          <p className="text-xs text-pretty text-muted">{bias.detail}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
          <Stat label="Buka" value={formatPrice(quote?.open, currency)} />
          <Stat label="Tutup lalu" value={formatPrice(quote?.prevClose, currency)} />
          <Stat label="Tinggi" value={formatPrice(quote?.high, currency)} />
          <Stat label="Rendah" value={formatPrice(quote?.low, currency)} />
          <Stat label="Bid" value={formatPrice(quote?.bid, currency)} />
          <Stat label="Ask" value={formatPrice(quote?.ask, currency)} />
          <Stat label="Volume" value={formatCompact(quote?.volume)} />
          <Stat label="Vol. rata-rata" value={formatCompact(quote?.avgVolume)} />
          <Stat label="Kapitalisasi" value={formatCompact(quote?.marketCap)} />
          <Stat label="P/E" value={quote?.pe == null ? "—" : quote.pe.toLocaleString("id-ID", { maximumFractionDigits: 1 })} />
          <Stat label="Dividen" value={div == null ? "—" : `${div.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`} />
          <Stat label="SMA 50 / 200" value={`${formatPrice(quote?.sma50, currency)} / ${formatPrice(quote?.sma200, currency)}`} />
        </dl>
        <div>
          <div className="mb-1 flex justify-between text-xs text-muted">
            <span>52 minggu {formatPrice(quote?.weekLow, currency)}</span>
            <span>{formatPrice(quote?.weekHigh, currency)}</span>
          </div>
          <div className="h-1 bg-panel-2">
            <div className="h-1 bg-accent" style={{ width: `${weekPos}%` }} />
          </div>
        </div>
        {levels ? (
          <p className="text-xs text-muted">
            Swing dekat: sangga {formatPrice(levels.support, currency)} · tahan{" "}
            {formatPrice(levels.resistance, currency)}
          </p>
        ) : null}
      </div>
    </PanelFrame>
  );
}

function NewsPanel({ slot }: { slot?: SlotId }) {
  const symbol = useTerminal((state) => state.symbol);
  const [source, setSource] = useState<NewsSourceId>("all");
  const query = useQuery({
    queryKey: ["news", symbol, source],
    queryFn: () => getNews({ data: { symbol, source } }),
    staleTime: 60_000,
  });
  const items = query.data?.items ?? [];

  return (
    <PanelFrame title="Berita" slot={slot}>
      <div className="border-b border-line px-2 py-2">
        <label className="sr-only" htmlFor="news-source">
          Sumber berita
        </label>
        <select
          id="news-source"
          value={source}
          onChange={(event) => setSource(event.target.value as NewsSourceId)}
          className="h-11 w-full border border-line bg-bg px-2 text-sm"
        >
          {NEWS_SOURCES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      {query.isLoading ? <p className="px-3 py-3 text-sm text-muted">Membaca judul…</p> : null}
      {query.isError ? <p className="px-3 py-3 text-sm text-down">{readError(query.error)}</p> : null}
      {!query.isLoading && items.length === 0 ? (
        <p className="px-3 py-3 text-sm text-muted">Tidak ada judul dari sumber ini untuk {symbol}.</p>
      ) : (
        <ul>
          {items.map((item) => {
            const meta = classifyNews(item.title);
            return (
              <li key={item.link} className="border-b border-line">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className="block px-3 py-2 hover:bg-panel-2"
                >
                  <span className="flex items-center gap-2 text-xs">
                    <span className="text-muted">{meta.category}</span>
                    {meta.impact ? <span className="text-down">Dampak besar</span> : null}
                  </span>
                  <span className={cn("mt-1 block text-sm text-pretty", meta.impact && "text-down")}>
                    {item.title}
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    {item.publisher}
                    {item.publishedAt ? ` · ${item.publishedAt}` : ""}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </PanelFrame>
  );
}

function HeatPanel({ slot }: { slot?: SlotId }) {
  const [klass, setKlass] = useState<HeatClassId>("all");
  const { bySymbol, openSymbol } = useMarket();
  const scores = HEAT_CLASSES.map((item) => ({
    ...item,
    score: classScore(
      item.symbols.map((row) => row.symbol),
      bySymbol,
    ),
  }));
  const ranked = scores.filter((item) => item.score != null).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const inflow = ranked.filter((item) => (item.score ?? 0) > 0.15);
  const outflow = ranked.filter((item) => (item.score ?? 0) < -0.15);
  const flow =
    inflow.length === 0 && outflow.length === 0
      ? "Tidak ada kelas yang menonjol hari ini."
      : `Masuk ke ${inflow.map((item) => item.label).join(", ") || "—"}. Keluar dari ${
          outflow.map((item) => item.label).join(", ") || "—"
        }.`;
  const active = HEAT_CLASSES.find((item) => item.id === klass);

  return (
    <PanelFrame title="Aliran" slot={slot}>
      <div className="border-b border-line px-2 py-2">
        <label className="sr-only" htmlFor="heat-class">
          Kelas aset
        </label>
        <select
          id="heat-class"
          value={klass}
          onChange={(event) => setKlass(event.target.value as HeatClassId)}
          className="h-11 w-full border border-line bg-bg px-2 text-sm"
        >
          <option value="all">Semua kelas</option>
          {HEAT_CLASSES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-pretty text-muted">{flow}</p>
      </div>
      <div className="grid grid-cols-2 gap-1 p-2">
        {active
          ? active.symbols.map((item) => (
              <HeatTile
                key={item.symbol}
                label={item.label}
                pct={bySymbol.get(item.symbol)?.changePct ?? null}
                onClick={() => openSymbol(item.symbol)}
              />
            ))
          : scores.map((item) => (
              <HeatTile
                key={item.id}
                label={item.label}
                pct={item.score}
                onClick={() => setKlass(item.id)}
              />
            ))}
      </div>
    </PanelFrame>
  );
}

function classScore(symbols: string[], bySymbol: Map<string, { changePct: number | null }>) {
  const values = symbols
    .map((symbol) => bySymbol.get(symbol)?.changePct)
    .filter((value): value is number => value != null && Number.isFinite(value));
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function heatTone(pct: number) {
  const strength = Math.min(Math.abs(pct) / 3, 1);
  const alpha = 0.16 + strength * 0.55;
  if (pct > 0) return `rgba(62, 207, 142, ${alpha})`;
  if (pct < 0) return `rgba(240, 113, 103, ${alpha})`;
  return "var(--color-panel-2)";
}

function HeatTile({ label, pct, onClick }: { label: string; pct: number | null; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 flex-col items-start justify-between p-2 text-left"
      style={{ background: pct == null ? "var(--color-panel-2)" : heatTone(pct) }}
    >
      <span className="font-mono text-xs">{label}</span>
      <span className={cn("font-mono text-sm tabular-nums", toneClass(pct))}>{formatPct(pct)}</span>
    </button>
  );
}

function RiskPanel({ slot }: { slot?: SlotId }) {
  const symbol = useTerminal((state) => state.symbol);
  const { bySymbol } = useMarket();
  const quote = bySymbol.get(symbol);
  const fx = bySymbol.get("USDIDR=X")?.price ?? null;
  const [equity, setEquity] = useState("100000000");
  const [riskPct, setRiskPct] = useState("1");
  const [entry, setEntry] = useState("");
  const [stop, setStop] = useState("");
  const [target, setTarget] = useState("");

  const seeded = useRef<string | null>(null);

  useEffect(() => {
    if (seeded.current === symbol || quote?.price == null) return;
    seeded.current = symbol;
    setEntry(String(quote.price));
    setStop("");
    setTarget("");
  }, [symbol, quote?.price]);

  const plan = useMemo(
    () =>
      sizePosition({
        equity: parseLoose(equity),
        riskPct: parseLoose(riskPct),
        entry: parseLoose(entry),
        stop: parseLoose(stop),
        target: parseLoose(target),
        currency: quote?.currency ?? "IDR",
        fx,
        idx: symbol.endsWith(".JK"),
        index: symbol.startsWith("^") || quote?.quoteType === "INDEX",
      }),
    [equity, riskPct, entry, stop, target, quote?.currency, quote?.quoteType, fx, symbol],
  );

  return (
    <PanelFrame title="Risiko" slot={slot}>
      <form className="grid gap-3 p-3" onSubmit={(event) => event.preventDefault()}>
        <p className="text-xs text-pretty text-muted">
          Modal diisi dalam rupiah. Untuk simbol berdenominasi dolar, jarak stop diubah memakai kurs USD/IDR
          di pita atas.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Modal (IDR)" value={equity} onChange={setEquity} />
          <Field label="Risiko %" value={riskPct} onChange={setRiskPct} />
          <Field label={`Masuk (${quote?.currency ?? "—"})`} value={entry} onChange={setEntry} />
          <Field label="Stop" value={stop} onChange={setStop} />
          <Field label="Target" value={target} onChange={setTarget} />
        </div>
        <div className="flex gap-1">
          {["0.5", "1", "2"].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRiskPct(value)}
              className={cn(
                "h-11 flex-1 text-sm",
                riskPct === value ? "bg-accent text-bg" : "bg-panel-2 text-muted",
              )}
            >
              {value.replace(".", ",")}%
            </button>
          ))}
        </div>
        <dl className="grid grid-cols-2 gap-2 border border-line bg-bg p-3 text-sm">
          <Stat label="Uang risiko" value={plan.riskText} />
          <Stat label="Jarak stop" value={plan.distanceText} />
          <Stat label={plan.idx ? "Lot (100 saham)" : "Unit"} value={plan.sizeText} />
          <Stat label="Nilai posisi" value={plan.valueText} />
          <Stat label="R : R" value={plan.rrText} />
          <Stat label="Jika target kena" value={plan.rewardText} />
        </dl>
        {plan.note ? <p className="text-xs text-pretty text-muted">{plan.note}</p> : null}
      </form>
    </PanelFrame>
  );
}

function NotesPanel({ slot }: { slot?: SlotId }) {
  const symbol = useTerminal((state) => state.symbol);
  const notes = useTerminal((state) => state.notes);
  const alerts = useTerminal((state) => state.alerts);
  const addNote = useTerminal((state) => state.addNote);
  const removeNote = useTerminal((state) => state.removeNote);
  const addAlert = useTerminal((state) => state.addAlert);
  const removeAlert = useTerminal((state) => state.removeAlert);
  const { bySymbol } = useMarket();
  const quote = bySymbol.get(symbol);
  const [text, setText] = useState("");
  const [side, setSide] = useState<"long" | "short" | "amati">("amati");
  const [alertPrice, setAlertPrice] = useState("");
  const [direction, setDirection] = useState<"above" | "below">("above");

  return (
    <PanelFrame title="Catatan" slot={slot}>
      <div className="space-y-4 p-3">
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            addNote({
              symbol,
              side,
              price: quote?.price == null ? "" : String(quote.price),
              text: text.trim(),
            });
            setText("");
          }}
        >
          <div className="flex gap-1">
            {(
              [
                ["amati", "Amati"],
                ["long", "Long"],
                ["short", "Short"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSide(id)}
                className={cn(
                  "h-11 flex-1 text-sm",
                  side === id ? "bg-accent text-bg" : "bg-panel-2 text-muted",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value.slice(0, 400))}
            placeholder={`Catatan untuk ${symbol}`}
            rows={3}
            className="w-full border border-line bg-bg px-2 py-2 text-sm outline-none focus:border-accent"
          />
          <button type="submit" className="h-11 w-full bg-accent text-sm font-medium text-bg">
            Simpan catatan
          </button>
        </form>
        <ul className="space-y-2">
          {notes.length === 0 ? <li className="text-xs text-muted">Belum ada catatan di peramban ini.</li> : null}
          {notes.map((note) => (
            <li key={note.id} className="border border-line p-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-xs">
                    {note.symbol} · {note.side}
                    {note.price ? ` · ${note.price}` : ""}
                  </div>
                  <p className="text-sm text-pretty">{note.text}</p>
                  <div className="text-xs text-muted">{formatWhen(note.at)}</div>
                </div>
                <button type="button" aria-label="Hapus catatan" onClick={() => removeNote(note.id)} className="text-muted">
                  <X className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <form
          className="space-y-2 border-t border-line pt-3"
          onSubmit={(event) => {
            event.preventDefault();
            const price = Number(alertPrice);
            if (!Number.isFinite(price) || price <= 0) return;
            addAlert({ symbol, price, direction });
            setAlertPrice("");
            toast("Alert disimpan", { description: "Dicek tiap kuotasi disegarkan. Bukan notifikasi ponsel." });
          }}
        >
          <h3 className="text-xs tracking-wide text-muted uppercase">Alert harga</h3>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Harga" value={alertPrice} onChange={setAlertPrice} />
            <label className="flex flex-col gap-1 text-xs text-muted">
              Arah
              <select
                value={direction}
                onChange={(event) => setDirection(event.target.value as "above" | "below")}
                className="h-11 border border-line bg-bg px-2 text-sm text-fg"
              >
                <option value="above">Naik ke / lewat</option>
                <option value="below">Turun ke / lewat</option>
              </select>
            </label>
          </div>
          <button type="submit" className="h-11 w-full border border-line text-sm">
            Pasang alert {symbol}
          </button>
        </form>
        <ul className="space-y-1">
          {alerts.map((alert) => (
            <li key={alert.id} className="flex items-center justify-between gap-2 text-sm">
              <span className={cn("font-mono text-xs", alert.triggered && "text-accent")}>
                {alert.symbol} {alert.direction === "above" ? "≥" : "≤"} {alert.price}
                {alert.triggered ? " · kena" : ""}
              </span>
              <button type="button" aria-label="Hapus alert" onClick={() => removeAlert(alert.id)} className="text-muted">
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </PanelFrame>
  );
}

function AiPanel({ slot }: { slot?: SlotId }) {
  const symbol = useTerminal((state) => state.symbol);
  const provider = useTerminal((state) => state.provider);
  const setProvider = useTerminal((state) => state.setProvider);
  const focus = useTerminal((state) => state.focus);
  const setFocus = useTerminal((state) => state.setFocus);
  const geminiKey = useTerminal((state) => state.geminiKey);
  const deepseekKey = useTerminal((state) => state.deepseekKey);
  const range = useTerminal((state) => state.range);
  const { bySymbol } = useMarket();
  const spec = rangeSpec(range);
  const chart = useQuery({
    queryKey: ["chart", symbol, spec.range, spec.interval],
    queryFn: () => getChart({ data: { symbol, range: spec.range, interval: spec.interval } }),
    staleTime: 30_000,
  });
  const news = useQuery({
    queryKey: ["news", symbol],
    queryFn: () => getNews({ data: { symbol } }),
    staleTime: 60_000,
  });
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ model: string; parsed: ParsedAnalysis | null; raw: string } | null>(
    null,
  );

  useEffect(() => {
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
      const response = await analyzeMarket({
        data: {
          provider,
          symbol,
          brief,
          note,
          focus,
          apiKey: provider === "gemini" ? geminiKey : provider === "deepseek" ? deepseekKey : "",
        },
      });
      setResult({ model: response.model, parsed: response.parsed, raw: response.raw });
    } catch (caught) {
      setError(readError(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <PanelFrame title="Analisis" slot={slot}>
      <div className="space-y-3 p-3">
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              ["grok", "Grok"],
              ["gemini", "Gemini"],
              ["deepseek", "DeepSeek"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setProvider(id)}
              className={cn(
                "h-11 text-sm",
                provider === id ? "bg-accent text-bg" : "bg-panel-2 text-muted",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-xs text-pretty text-muted">
          {provider === "grok"
            ? "Grok memakai kuota aplikasi ini. Analisis hanya jalan saat tombol ditekan."
            : "Gemini dan DeepSeek memakai kunci Anda. Kunci disimpan di peramban ini dan dikirim hanya saat menganalisis."}
        </p>
        <div className="flex flex-wrap gap-1">
          {FOCUSES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFocus(item.id as FocusId)}
              className={cn(
                "h-9 px-2 text-xs",
                focus === item.id ? "bg-fg text-bg" : "bg-panel-2 text-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value.slice(0, 500))}
          rows={2}
          placeholder="Konteks tambahan, opsional. Misalnya: saya sudah punya posisi."
          className="w-full border border-line bg-bg px-2 py-2 text-sm outline-none focus:border-accent"
        />
        <button
          type="button"
          disabled={pending || needsKey}
          onClick={() => void run()}
          className="h-11 w-full bg-accent text-sm font-medium text-bg disabled:opacity-50"
        >
          {pending ? "Menganalisis…" : `Analisis ${symbol}`}
        </button>
        {needsKey ? (
          <p className="text-xs text-accent">Isi kunci di tombol Kunci AI pada bilah atas.</p>
        ) : null}
        {error ? <p className="text-sm text-down">{error}</p> : null}
        {result?.parsed ? <AnalysisView model={result.model} data={result.parsed} /> : null}
        {result && !result.parsed ? (
          <pre className="overflow-auto border border-line bg-bg p-2 text-xs whitespace-pre-wrap">
            {result.raw || "Model tidak mengembalikan teks."}
          </pre>
        ) : null}
        <p className="text-xs text-pretty text-muted">
          Bukan saran investasi. Model bisa keliru atau ketinggalan dari harga terakhir.
        </p>
      </div>
    </PanelFrame>
  );
}

function AnalysisView({ model, data }: { model: string; data: ParsedAnalysis }) {
  return (
    <article className="space-y-3 border border-line bg-bg p-3">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-xs font-medium tracking-wide uppercase",
            data.bias === "naik" && "text-up",
            data.bias === "turun" && "text-down",
            data.bias === "netral" && "text-accent",
          )}
        >
          {data.bias} · {data.keyakinan}
        </span>
        <span className="text-xs text-muted">{model}</span>
      </div>
      <h3 className="text-base font-medium text-balance">{data.judul}</h3>
      <p className="text-sm text-pretty">{data.ringkas}</p>
      {data.teknikal ? <p className="text-sm text-pretty text-muted">{data.teknikal}</p> : null}
      {data.level.length > 0 ? (
        <ul className="space-y-1">
          {data.level.map((level) => (
            <li key={`${level.label}-${level.harga}`} className="text-sm">
              <span className="font-mono text-accent">{level.harga}</span> {level.label}
              {level.catatan ? <span className="text-muted"> — {level.catatan}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {data.risiko.length > 0 ? (
        <ul className="list-disc space-y-1 pl-4 text-sm text-pretty">
          {data.risiko.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {data.jika_break_atas ? (
        <p className="text-sm">
          <span className="text-up">Jika tembus atas. </span>
          {data.jika_break_atas}
        </p>
      ) : null}
      {data.jika_break_bawah ? (
        <p className="text-sm">
          <span className="text-down">Jika tembus bawah. </span>
          {data.jika_break_bawah}
        </p>
      ) : null}
    </article>
  );
}

function buildBrief(
  symbol: string,
  quote: Quote | undefined,
  bars: { close: number; high: number; low: number }[],
  news: NewsItem[],
  bySymbol: Map<string, Quote>,
) {
  const closes = bars.map((bar) => bar.close);
  const sma20 = lastNumber(sma(closes, 20));
  const sma50 = lastNumber(sma(closes, 50));
  const rsiValue = rsi(closes);
  const levels = recentLevels(
    bars.map((bar) => ({ ...bar, t: 0, open: bar.close, volume: 0 })),
  );
  const lines = [
    quote
      ? `${quote.symbol} ${quote.name} | ${quote.exchange} | ${quote.currency} | tipe ${quote.quoteType}`
      : symbol,
    quote
      ? `harga ${quote.price} perubahan ${quote.change} (${quote.changePct}%) buka ${quote.open} tinggi ${quote.high} rendah ${quote.low} sebelumnya ${quote.prevClose}`
      : "harga belum tersedia",
    quote
      ? `volume ${quote.volume} rata-rata ${quote.avgVolume} kapitalisasi ${quote.marketCap} PE ${quote.pe} dividen ${quote.dividendYield}`
      : "",
    quote ? `52w ${quote.weekLow}-${quote.weekHigh} bid ${quote.bid} ask ${quote.ask} sma50-kuotasi ${quote.sma50} sma200-kuotasi ${quote.sma200}` : "",
    `indikator deret aktif: SMA20 ${sma20} SMA50 ${sma50} RSI14 ${rsiValue == null ? "n/a" : rsiValue.toFixed(1)}`,
    levels ? `swing support ${levels.support} resistance ${levels.resistance}` : "",
    `penutupan terbaru: ${closes
      .slice(-24)
      .map((value) => (Math.abs(value) >= 100 ? Math.round(value) : Math.round(value * 100) / 100))
      .join(", ")}`,
    "pita makro:",
    ...TAPE.map((item) => {
      const row = bySymbol.get(item.symbol);
      return row ? `${item.label} ${row.price} (${row.changePct}%)` : `${item.label} n/a`;
    }),
    "judul berita:",
    ...(news.length ? news.slice(0, 5).map((item) => `- ${item.title}`) : ["- tidak ada"]),
  ];
  return lines.filter(Boolean).join("\n");
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="truncate font-mono text-sm tabular-nums">{value}</dd>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted">
      {label}
      <input
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/[^\d.,-]/g, ""))}
        className="h-11 border border-line bg-bg px-2 font-mono text-sm text-fg outline-none focus:border-accent"
      />
    </label>
  );
}

function position(price?: number | null, low?: number | null, high?: number | null) {
  if (price == null || low == null || high == null || high <= low) return 0;
  return Math.min(100, Math.max(0, ((price - low) / (high - low)) * 100));
}

async function copyBrief(
  symbol: string,
  quote: Quote | undefined,
  sma20: number | null,
  sma50: number | null,
  rsiValue: number | null,
) {
  const currency = quote?.currency;
  const text = [
    `${symbol} ${quote?.name ?? ""}`.trim(),
    `${formatPrice(quote?.price, currency)} ${currency ?? ""} ${formatPct(quote?.changePct)}`.trim(),
    `O ${formatPrice(quote?.open, currency)} H ${formatPrice(quote?.high, currency)} L ${formatPrice(quote?.low, currency)} Prev ${formatPrice(quote?.prevClose, currency)}`,
    `RSI ${rsiValue == null ? "—" : rsiValue.toFixed(0)} SMA20 ${formatPrice(sma20, currency)} SMA50 ${formatPrice(sma50, currency)}`,
  ].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    toast("Ringkas disalin");
  } catch {
    toast("Tidak bisa menyalin");
  }
}

function sizePosition(input: {
  equity: number;
  riskPct: number;
  entry: number;
  stop: number;
  target: number;
  currency: string;
  fx: number | null;
  idx: boolean;
  index: boolean;
}) {
  const empty = {
    riskText: "—",
    distanceText: "—",
    sizeText: "—",
    valueText: "—",
    rrText: "—",
    rewardText: "—",
    note: input.index ? "Ini indeks, bukan saham yang bisa dibeli langsung. Angka hanya skenario." : "",
    idx: input.idx,
  };
  if (![input.equity, input.riskPct, input.entry, input.stop].every((value) => Number.isFinite(value))) {
    return empty;
  }
  if (input.equity <= 0 || input.riskPct <= 0 || input.entry <= 0 || input.stop <= 0) return empty;
  const distance = Math.abs(input.entry - input.stop);
  if (distance === 0) return { ...empty, note: "Stop tidak boleh sama dengan harga masuk." };
  const riskIdr = input.equity * (input.riskPct / 100);
  const fx = input.currency === "IDR" ? 1 : input.fx;
  if (fx == null || fx <= 0) {
    return { ...empty, note: "Kurs USD/IDR belum masuk, jadi ukuran posisi dolar belum bisa dihitung." };
  }
  const riskQuote = input.currency === "IDR" ? riskIdr : riskIdr / fx;
  let units = Math.floor(riskQuote / distance);
  let lots: number | null = null;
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
    note: input.index
      ? "Ini indeks. Hasilnya skenario nilai, bukan order."
      : input.idx
        ? "Saham IDX dibulatkan ke bawah per lot 100."
        : input.currency !== "IDR"
          ? "Jarak stop dalam dolar, modal tetap rupiah."
          : "",
    idx: input.idx,
  };
}

function parseLoose(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return Number.NaN;
  if (trimmed.includes(",") && trimmed.includes(".")) {
    return Number(trimmed.replace(/\./g, "").replace(",", "."));
  }
  if (trimmed.includes(",")) return Number(trimmed.replace(",", "."));
  if ((trimmed.match(/\./g) ?? []).length > 1) return Number(trimmed.replace(/\./g, ""));
  return Number(trimmed);
}

function formatIdr(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
