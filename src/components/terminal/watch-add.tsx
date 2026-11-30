import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { searchMarket } from "@/lib/market/functions";
import { readError } from "@/lib/market/format";
import type { SearchHit } from "@/lib/market/types";
import { KNOWN, QUICK_ADD, resolveAlias } from "@/lib/market/universe";
import { cn } from "@/lib/cn";
import { useTerminal } from "@/lib/terminal/store";

export function WatchAdder() {
  const watchlist = useTerminal((state) => state.watchlist);
  const addWatch = useTerminal((state) => state.addWatch);
  const setSymbol = useTerminal((state) => state.setSymbol);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 1) {
      setHits([]);
      setPending(false);
      setError(null);
      return;
    }
    const local = localHits(q);
    setHits(local);
    const handle = window.setTimeout(() => {
      setPending(true);
      void searchMarket({ data: { query: q } })
        .then((result) => {
          setHits(merge(aliasHit(q), result.hits, local));
          setError(null);
        })
        .catch((caught: unknown) => {
          setHits(merge(aliasHit(q), [], local));
          setError(readError(caught));
        })
        .finally(() => setPending(false));
    }, 280);
    return () => window.clearTimeout(handle);
  }, [query]);

  function add(symbol: string, name?: string) {
    const clean = symbol.trim().toUpperCase();
    if (!clean) return;
    if (watchlist.includes(clean)) {
      setSymbol(clean);
      toast(`${name ?? clean} sudah ada di pantauan`);
    } else {
      addWatch(clean);
      toast(`${name ?? clean} masuk pantauan`);
    }
    setQuery("");
    setHits([]);
  }

  function submit() {
    const q = query.trim();
    if (!q) return;
    const alias = resolveAlias(q);
    if (alias) {
      add(alias, KNOWN.find((item) => item.symbol === alias)?.name);
      return;
    }
    const manual = /^[\^A-Za-z0-9.=-]{1,24}$/.test(q) ? q.toUpperCase() : "";
    const first = hits[0];
    if (first) {
      add(first.symbol, first.name);
      return;
    }
    if (manual) add(manual);
  }

  const suggestions = QUICK_ADD.filter((item) => !watchlist.includes(item.symbol));
  const crypto = suggestions.filter((item) => item.group === "Kripto");
  const stocks = suggestions.filter((item) => item.group === "Saham");

  return (
    <div className="sticky top-0 z-10 border-b border-line bg-panel p-2">
      <form
        className="flex gap-1"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tambah simbol"
          aria-label="Tambah saham atau kripto"
          className="h-11 min-w-0 flex-1 border border-line bg-bg px-2 text-sm outline-none focus:border-accent"
        />
        <button type="submit" className="h-11 shrink-0 bg-accent px-3 text-sm font-medium text-bg">
          Tambah
        </button>
      </form>
      {query.trim().length > 0 ? (
        <ul className="mt-2 max-h-48 overflow-auto border border-line">
          {pending ? <li className="px-2 py-2 text-xs text-muted">Mencari…</li> : null}
          {error ? <li className="px-2 py-2 text-xs text-down">{error}</li> : null}
          {hits.length === 0 && !pending ? (
            <li className="px-2 py-2 text-xs text-muted">Tidak ada hasil. Tekan Tambah jika simbolnya sudah tepat.</li>
          ) : null}
          {hits.map((hit) => {
            const saved = watchlist.includes(hit.symbol);
            return (
              <li key={hit.symbol} className="border-t border-line first:border-t-0">
                <button
                  type="button"
                  onClick={() => add(hit.symbol, hit.name)}
                  className="flex min-h-11 w-full items-center gap-2 px-2 text-left"
                >
                  <Plus className="size-4 shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-sm">{hit.symbol}</span>
                    <span className="block truncate text-xs text-muted">
                      {hit.name}
                      {hit.type ? ` · ${kindLabel(hit.type)}` : ""}
                    </span>
                  </span>
                  <span className={cn("shrink-0 text-xs", saved ? "text-muted" : "text-accent")}>
                    {saved ? "Ada" : "Tambah"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <details className="mt-1">
          <summary className="flex h-11 cursor-pointer list-none items-center text-xs text-muted">
            Pintasan
          </summary>
          <div className="space-y-2 pb-2">
            <ChipRow label="Kripto" items={crypto} onAdd={add} />
            <ChipRow label="Saham" items={stocks} onAdd={add} />
            <button type="button" onClick={() => useTerminal.getState().resetWatch()} className="h-11 text-xs text-muted">
              Kembalikan pantauan awal
            </button>
          </div>
        </details>
      )}
    </div>
  );
}

function ChipRow({
  label,
  items,
  onAdd,
}: {
  label: string;
  items: { symbol: string; name: string }[];
  onAdd: (symbol: string, name: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      <span className="shrink-0 text-xs text-muted">{label}</span>
      {items.map((item) => (
        <button
          key={item.symbol}
          type="button"
          onClick={() => onAdd(item.symbol, item.name)}
          className="h-11 shrink-0 border border-line bg-panel-2 px-3 text-sm"
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}

function kindLabel(type: string) {
  if (type === "CRYPTOCURRENCY") return "Kripto";
  if (type === "EQUITY") return "Saham";
  if (type === "ETF") return "ETF";
  if (type === "INDEX") return "Indeks";
  if (type === "CURRENCY") return "Kurs";
  if (type === "FUTURE") return "Berjangka";
  return type;
}

function aliasHit(query: string): SearchHit | null {
  const symbol = resolveAlias(query);
  if (!symbol) return null;
  const known = KNOWN.find((item) => item.symbol === symbol);
  return {
    symbol,
    name: known?.name ?? symbol,
    exchange: known?.exchange ?? "",
    type: known?.type ?? "CRYPTOCURRENCY",
  };
}

function localHits(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  const alias = aliasHit(query);
  const rows = KNOWN.filter(
    (item) => item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q),
  ).map((item) => ({
    symbol: item.symbol,
    name: item.name,
    exchange: item.exchange,
    type: item.type,
  }));
  return merge(alias, rows, []);
}

function merge(alias: SearchHit | null, remote: SearchHit[], local: SearchHit[]) {
  const seen = new Set<string>();
  const out: SearchHit[] = [];
  for (const hit of [...(alias ? [alias] : []), ...remote, ...local]) {
    if (!hit.symbol || seen.has(hit.symbol)) continue;
    seen.add(hit.symbol);
    out.push(hit);
  }
  return out.slice(0, 8);
}
