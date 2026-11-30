import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { useEffect, useState } from "react";
import { searchMarket } from "@/lib/market/functions";
import { readError } from "@/lib/market/format";
import type { SearchHit } from "@/lib/market/types";
import { KNOWN, PRESETS, SLOT_IDS, resolveAlias, type ModuleId, type PresetId, type SlotId } from "@/lib/market/universe";
import { cn } from "@/lib/cn";
import { useTerminal } from "@/lib/terminal/store";
import { useMarket } from "@/components/terminal/market";
import { resetLayoutStorage } from "@/components/terminal/board";

const SLOT_LABEL: Record<SlotId, string> = {
  left: "Kolom kiri",
  center: "Tengah atas",
  side: "Kanan atas",
  bottom: "Bawah kiri",
  corner: "Bawah tengah",
  dock: "Kanan bawah",
};

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { openSymbol } = useMarket();

  useEffect(() => {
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
      void searchMarket({ data: { query: q } })
        .then((result) => {
          setHits(mergeHits(result.hits, local));
          setError(null);
        })
        .catch((caught: unknown) => setError(readError(caught)))
        .finally(() => setPending(false));
    }, 280);
    return () => window.clearTimeout(handle);
  }, [open, query]);

  const manual = /^[\^A-Za-z0-9.=-]{1,24}$/.test(query.trim()) ? query.trim().toUpperCase() : "";

  function choose(symbol: string) {
    openSymbol(symbol);
    onOpenChange(false);
    setQuery("");
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-bg/80" />
        <Dialog.Content className="fixed inset-x-3 top-16 z-50 border border-line bg-panel md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2">
          <Dialog.Title className="sr-only">Cari simbol</Dialog.Title>
          <Dialog.Description className="sr-only">
            Cari saham IDX, saham luar, atau kripto. Pilihan masuk ke pantauan.
          </Dialog.Description>
          <Command shouldFilter={false} label="Cari simbol">
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="BBCA, emas, bitcoin, AAPL…"
              className="h-12 w-full border-b border-line bg-transparent px-3 text-sm outline-none"
            />
            <Command.List className="max-h-80 overflow-auto p-1">
              {pending ? <p className="px-2 py-2 text-xs text-muted">Mencari di Yahoo…</p> : null}
              {error ? <p className="px-2 py-2 text-xs text-down">{error}</p> : null}
              <Command.Empty className="px-2 py-3 text-sm text-muted">Tidak ada hasil.</Command.Empty>
              {manual && !hits.some((hit) => hit.symbol === manual) ? (
                <Command.Item
                  value={manual}
                  onSelect={() => choose(manual)}
                  className="flex min-h-11 cursor-pointer items-center px-2 text-sm"
                >
                  Gunakan simbol {manual}
                </Command.Item>
              ) : null}
              {hits.map((hit) => (
                <Command.Item
                  key={hit.symbol}
                  value={`${hit.symbol} ${hit.name}`}
                  onSelect={() => choose(hit.symbol)}
                  className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-2"
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-sm">{hit.symbol}</span>
                    <span className="block truncate text-xs text-muted">{hit.name}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {hit.exchange || hit.type}
                  </span>
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function LayoutDialog({
  open,
  onOpenChange,
  onReset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReset: () => void;
}) {
  const preset = useTerminal((state) => state.preset);
  const setPreset = useTerminal((state) => state.setPreset);
  const slots = useTerminal((state) => state.slots);
  const setSlot = useTerminal((state) => state.setSlot);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-bg/80" />
        <Dialog.Content className="fixed inset-x-3 top-14 bottom-6 z-50 overflow-auto border border-line bg-panel p-4 md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2">
          <Dialog.Title className="text-base font-medium">Tata letak</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-pretty text-muted">
            Pilih preset, lalu ganti modul tiap kotak. Di layar lebar, seret garis antar panel. Ukuran
            tersimpan di peramban ini.
          </Dialog.Description>
          <div className="mt-4 grid gap-2">
            {(Object.keys(PRESETS) as PresetId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setPreset(id)}
                className={cn(
                  "border px-3 py-3 text-left",
                  preset === id ? "border-accent bg-panel-2" : "border-line",
                )}
              >
                <span className="block text-sm font-medium">{PRESETS[id].label}</span>
                <span className="block text-xs text-muted">{PRESETS[id].detail}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-2">
            {SLOT_IDS.map((slot) => (
              <label key={slot} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted">{SLOT_LABEL[slot]}</span>
                <select
                  value={slots[slot]}
                  onChange={(event) => setSlot(slot, event.target.value as ModuleId)}
                  className="h-11 border border-line bg-bg px-2 text-sm text-fg"
                >
                  {(
                    [
                      ["watch", "Pantauan"],
                      ["chart", "Grafik"],
                      ["quote", "Kuotasi"],
                      ["news", "Berita"],
                      ["ai", "Analisis"],
                      ["risk", "Risiko"],
                      ["heat", "Peta"],
                      ["notes", "Catatan"],
                    ] as const
                  ).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <button
            type="button"
            className="mt-4 h-11 w-full border border-line text-sm"
            onClick={() => {
              resetLayoutStorage(preset);
              onReset();
            }}
          >
            Kembalikan ukuran panel
          </button>
          <Dialog.Close className="mt-2 h-11 w-full bg-accent text-sm font-medium text-bg">
            Selesai
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function KeysDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const geminiKey = useTerminal((state) => state.geminiKey);
  const deepseekKey = useTerminal((state) => state.deepseekKey);
  const setGeminiKey = useTerminal((state) => state.setGeminiKey);
  const setDeepseekKey = useTerminal((state) => state.setDeepseekKey);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-bg/80" />
        <Dialog.Content className="fixed inset-x-3 top-16 z-50 border border-line bg-panel p-4 md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2">
          <Dialog.Title className="text-base font-medium">Kunci AI</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-pretty text-muted">
            Grok sudah terhubung. Gemini dan DeepSeek opsional. Kunci tidak disimpan di server, hanya di
            peramban ini, dan hanya dikirim saat Anda menekan Analisis.
          </Dialog.Description>
          <label className="mt-4 flex flex-col gap-1 text-xs text-muted">
            Gemini
            <input
              type="password"
              autoComplete="off"
              value={geminiKey}
              onChange={(event) => setGeminiKey(event.target.value.trim())}
              className="h-11 border border-line bg-bg px-2 font-mono text-sm text-fg outline-none focus:border-accent"
            />
          </label>
          <label className="mt-3 flex flex-col gap-1 text-xs text-muted">
            DeepSeek
            <input
              type="password"
              autoComplete="off"
              value={deepseekKey}
              onChange={(event) => setDeepseekKey(event.target.value.trim())}
              className="h-11 border border-line bg-bg px-2 font-mono text-sm text-fg outline-none focus:border-accent"
            />
          </label>
          <button
            type="button"
            className="mt-3 text-xs text-muted"
            onClick={() => {
              setGeminiKey("");
              setDeepseekKey("");
            }}
          >
            Hapus kedua kunci
          </button>
          <Dialog.Close className="mt-4 h-11 w-full bg-accent text-sm font-medium text-bg">
            Simpan di peramban
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function filterKnown(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  const alias = resolveAlias(query);
  const rows = q
    ? KNOWN.filter(
        (item) =>
          item.symbol.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.symbol === alias,
      )
    : [
        ...KNOWN.filter((item) => item.type === "CRYPTOCURRENCY"),
        ...KNOWN.filter((item) => item.type !== "CRYPTOCURRENCY"),
      ].slice(0, 8);
  const hits = rows.slice(0, 8).map((item) => ({
    symbol: item.symbol,
    name: item.name,
    exchange: item.exchange,
    type: item.type,
  }));
  if (alias && !hits.some((hit) => hit.symbol === alias)) {
    const known = KNOWN.find((item) => item.symbol === alias);
    hits.unshift({
      symbol: alias,
      name: known?.name ?? alias,
      exchange: known?.exchange ?? "",
      type: known?.type ?? "CRYPTOCURRENCY",
    });
  }
  return hits.slice(0, 8);
}

function mergeHits(remote: SearchHit[], local: SearchHit[]) {
  const seen = new Set<string>();
  const merged: SearchHit[] = [];
  for (const hit of [...remote, ...local]) {
    if (seen.has(hit.symbol)) continue;
    seen.add(hit.symbol);
    merged.push(hit);
  }
  return merged.slice(0, 12);
}
