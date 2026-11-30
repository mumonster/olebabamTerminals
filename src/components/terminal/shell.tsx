import { useQueryClient } from "@tanstack/react-query";
import { KeyRound, LayoutGrid, RefreshCw, Search } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { DesktopBoard, MobileBoard } from "@/components/terminal/board";
import { KeysDialog, LayoutDialog, SearchDialog } from "@/components/terminal/dialogs";
import { MarketProvider, useMarket } from "@/components/terminal/market";
import { MoneyTape } from "@/components/terminal/money-tape";
import { formatPct, formatPrice, toneClass } from "@/lib/market/format";
import { clockLabel, marketSessions } from "@/lib/market/sessions";
import { TAPE, type ModuleId } from "@/lib/market/universe";
import { cn } from "@/lib/cn";
import { useTerminal } from "@/lib/terminal/store";

export function TerminalShell() {
  const [viewport, setViewport] = useState<"desktop" | "mobile" | null>(null);
  const [mobileModule, setMobileModule] = useState<ModuleId>("watch");
  const [searchOpen, setSearchOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [keysOpen, setKeysOpen] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [layoutNonce, setLayoutNonce] = useState(0);
  const preset = useTerminal((state) => state.preset);

  useEffect(() => {
    void useTerminal.persist.rehydrate();
  }, []);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const apply = () => setViewport(media.matches ? "desktop" : "mobile");
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (typing) return;
      if (event.key === "/" || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function openSymbol(symbol: string) {
    useTerminal.getState().addWatch(symbol);
    if (viewport !== "desktop") setMobileModule("chart");
  }

  const sessions = now ? marketSessions(now) : [];

  return (
    <MarketProvider openSymbol={openSymbol}>
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex flex-wrap items-center gap-2 border-b border-line bg-panel px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center bg-accent font-mono text-sm font-semibold text-bg">
              O
            </span>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-wide whitespace-nowrap">Olebabam Terminal</div>
            </div>
          </div>
          <div className="font-mono text-xs text-muted tabular-nums">
            {now ? `${clockLabel(now)} WITA` : "— WITA"}
          </div>
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
            {sessions.map((session) => (
              <span
                key={session.id}
                className="inline-flex h-7 shrink-0 items-center gap-1 border border-line px-2 text-xs text-muted"
              >
                <span className={cn("size-1.5 rounded-full", session.open ? "bg-up" : "bg-muted")} />
                {session.label}
              </span>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-1">
            <IconButton label="Cari simbol" onClick={() => setSearchOpen(true)}>
              <Search className="size-4" />
            </IconButton>
            <RefreshButton />
            <IconButton label="Tata letak" onClick={() => setLayoutOpen(true)}>
              <LayoutGrid className="size-4" />
            </IconButton>
            <IconButton label="Kunci AI" onClick={() => setKeysOpen(true)}>
              <KeyRound className="size-4" />
            </IconButton>
          </div>
        </header>
        <Tape />
        <div className="min-h-0 flex-1">
          {viewport === "desktop" ? (
            <DesktopBoard key={`${preset}-${layoutNonce}`} preset={preset} />
          ) : viewport === "mobile" ? (
            <MobileBoard module={mobileModule} onModule={setMobileModule} />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              Menyiapkan Olebabam Terminal…
            </div>
          )}
        </div>
        <footer className="flex h-8 items-center border-t border-line px-3 text-xs text-muted">
          <span className="truncate">
            Kuotasi Yahoo Finance. M2: FRED, ECB, PBOC, IMF. On-chain Bitcoin saat dipilih. Bukan saran investasi.
          </span>
        </footer>
      </div>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <LayoutDialog
        open={layoutOpen}
        onOpenChange={setLayoutOpen}
        onReset={() => setLayoutNonce((value) => value + 1)}
      />
      <KeysDialog open={keysOpen} onOpenChange={setKeysOpen} />
    </MarketProvider>
  );
}

function Tape() {
  const { bySymbol, loading, error } = useMarket();
  const symbol = useTerminal((state) => state.symbol);
  const { openSymbol } = useMarket();
  return (
    <div className="flex overflow-x-auto border-b border-line bg-bg">
      {error ? <p className="px-3 py-2 text-xs text-down">{error}</p> : null}
      {TAPE.map((item) => {
        const quote = bySymbol.get(item.symbol);
        const active = symbol === item.symbol;
        return (
          <button
            key={item.symbol}
            type="button"
            onClick={() => openSymbol(item.symbol)}
            className={cn(
              "flex h-14 shrink-0 flex-col justify-center border-r border-line px-3 text-left",
              active && "bg-panel",
            )}
          >
            <span className="text-xs text-muted">{item.label}</span>
            <span className="font-mono text-sm tabular-nums">
              {loading && !quote ? "…" : formatPrice(quote?.price, quote?.currency)}{" "}
              <span className={toneClass(quote?.changePct)}>{formatPct(quote?.changePct)}</span>
            </span>
          </button>
        );
      })}
      <MoneyTape />
    </div>
  );
}

function RefreshButton() {
  const client = useQueryClient();
  const [spin, setSpin] = useState(false);
  return (
    <IconButton
      label="Segarkan data"
      onClick={() => {
        setSpin(true);
        void client.invalidateQueries().finally(() => window.setTimeout(() => setSpin(false), 600));
      }}
    >
      <RefreshCw className={cn("size-4", spin && "animate-spin")} />
    </IconButton>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex h-11 w-11 items-center justify-center border border-line bg-bg text-fg"
    >
      {children}
    </button>
  );
}
