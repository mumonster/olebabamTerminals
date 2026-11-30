import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { getQuotes } from "@/lib/market/functions";
import { formatPrice } from "@/lib/market/format";
import type { Quote } from "@/lib/market/types";
import { HEAT_SYMBOLS, TAPE } from "@/lib/market/universe";
import { readError } from "@/lib/market/format";
import { useTerminal } from "@/lib/terminal/store";

type MarketValue = {
  quotes: Quote[];
  bySymbol: Map<string, Quote>;
  loading: boolean;
  error: string | null;
  updatedAt: number | null;
  refresh: () => void;
  openSymbol: (symbol: string) => void;
};

const MarketContext = createContext<MarketValue | null>(null);

export function useMarket() {
  const value = useContext(MarketContext);
  if (!value) throw new Error("Konteks pasar belum siap.");
  return value;
}

export function MarketProvider({
  children,
  openSymbol,
}: {
  children: React.ReactNode;
  openSymbol: (symbol: string) => void;
}) {
  const watchlist = useTerminal((state) => state.watchlist);
  const symbols = useMemo(() => {
    const set = new Set<string>([...TAPE.map((item) => item.symbol), ...HEAT_SYMBOLS, ...watchlist]);
    return [...set].slice(0, 60);
  }, [watchlist]);
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["quotes", symbols],
    queryFn: () => getQuotes({ data: { symbols } }),
    refetchInterval: 60_000,
    staleTime: 20_000,
  });
  const quotes = query.data?.quotes ?? [];
  const bySymbol = useMemo(() => new Map(quotes.map((quote) => [quote.symbol, quote])), [quotes]);
  const value: MarketValue = {
    quotes,
    bySymbol,
    loading: query.isLoading,
    error: query.isError ? readError(query.error) : null,
    updatedAt: query.data?.asOf ?? null,
    refresh: () => {
      void queryClient.invalidateQueries();
    },
    openSymbol,
  };

  return (
    <MarketContext.Provider value={value}>
      {children}
      <AlertBridge bySymbol={bySymbol} />
    </MarketContext.Provider>
  );
}

function AlertBridge({ bySymbol }: { bySymbol: Map<string, Quote> }) {
  const alerts = useTerminal((state) => state.alerts);
  const markAlert = useTerminal((state) => state.markAlert);

  useEffect(() => {
    for (const alert of alerts) {
      if (alert.triggered) continue;
      const quote = bySymbol.get(alert.symbol);
      if (quote?.price == null) continue;
      const hit = alert.direction === "above" ? quote.price >= alert.price : quote.price <= alert.price;
      if (!hit) continue;
      markAlert(alert.id);
      toast(`Alert ${alert.symbol}`, {
        description: `Harga ${formatPrice(quote.price, quote.currency)} sudah ${
          alert.direction === "above" ? "menyentuh atau melewati" : "turun ke"
        } ${formatPrice(alert.price, quote.currency)}.`,
      });
    }
  }, [alerts, bySymbol, markAlert]);

  return null;
}
