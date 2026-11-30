import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { FocusId, ProviderId } from "@/lib/market/types";
import {
  DEFAULT_WATCH,
  PRESETS,
  RANGES,
  type ModuleId,
  type PresetId,
  type RangeId,
  type SlotId,
  type SlotMap,
} from "@/lib/market/universe";

export type AlertItem = {
  id: string;
  symbol: string;
  price: number;
  direction: "above" | "below";
  triggered: boolean;
};

export type NoteItem = {
  id: string;
  symbol: string;
  side: "long" | "short" | "amati";
  price: string;
  text: string;
  at: number;
};

export type ChartStyle = "line" | "candle";
export type OnchainMetric = "mvrv" | "sopr" | "inflow" | "outflow" | "addresses" | "volume";

type TerminalData = {
  symbol: string;
  watchlist: string[];
  preset: PresetId;
  slots: SlotMap;
  provider: ProviderId;
  geminiKey: string;
  deepseekKey: string;
  focus: FocusId;
  alerts: AlertItem[];
  notes: NoteItem[];
  showSma: boolean;
  showBb: boolean;
  showRsi: boolean;
  chartStyle: ChartStyle;
  showOnchain: boolean;
  onchainMetric: OnchainMetric;
  range: RangeId;
};

type Terminal = TerminalData & {
  setSymbol: (symbol: string) => void;
  addWatch: (symbol: string) => void;
  removeWatch: (symbol: string) => void;
  resetWatch: () => void;
  setPreset: (preset: PresetId) => void;
  setSlot: (slot: SlotId, module: ModuleId) => void;
  setProvider: (provider: ProviderId) => void;
  setGeminiKey: (value: string) => void;
  setDeepseekKey: (value: string) => void;
  setFocus: (focus: FocusId) => void;
  setShowSma: (value: boolean) => void;
  setShowBb: (value: boolean) => void;
  setShowRsi: (value: boolean) => void;
  setChartStyle: (value: ChartStyle) => void;
  setShowOnchain: (value: boolean) => void;
  setOnchainMetric: (value: OnchainMetric) => void;
  setRange: (range: RangeId) => void;
  addAlert: (alert: Omit<AlertItem, "id" | "triggered">) => void;
  markAlert: (id: string) => void;
  removeAlert: (id: string) => void;
  addNote: (note: Omit<NoteItem, "id" | "at">) => void;
  removeNote: (id: string) => void;
};

const ONCHAIN_METRICS = new Set<OnchainMetric>(["mvrv", "sopr", "inflow", "outflow", "addresses", "volume"]);

function isOnchainMetric(value: unknown): value is OnchainMetric {
  return typeof value === "string" && ONCHAIN_METRICS.has(value as OnchainMetric);
}

const memoryStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

const initial: TerminalData = {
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
  showBb: false,
  showRsi: false,
  chartStyle: "line",
  showOnchain: false,
  onchainMetric: "mvrv",
  range: "1d",
};

export const useTerminal = create<Terminal>()(
  persist(
    (set) => ({
      ...initial,
      setSymbol: (symbol) => set({ symbol }),
      addWatch: (symbol) =>
        set((state) => ({
          symbol,
          watchlist: [symbol, ...state.watchlist.filter((item) => item !== symbol)].slice(0, 40),
        })),
      removeWatch: (symbol) =>
        set((state) => {
          const watchlist = state.watchlist.filter((item) => item !== symbol);
          return {
            watchlist,
            symbol: state.symbol === symbol ? (watchlist[0] ?? state.symbol) : state.symbol,
          };
        }),
      resetWatch: () => set({ watchlist: DEFAULT_WATCH, symbol: DEFAULT_WATCH[0] }),
      setPreset: (preset) => set({ preset, slots: { ...PRESETS[preset].slots } }),
      setSlot: (slot, module) =>
        set((state) => {
          const slots = { ...state.slots };
          const previous = slots[slot];
          const other = (Object.keys(slots) as SlotId[]).find(
            (key) => key !== slot && slots[key] === module,
          );
          slots[slot] = module;
          if (other) slots[other] = previous;
          return { slots };
        }),
      setProvider: (provider) => set({ provider }),
      setGeminiKey: (geminiKey) => set({ geminiKey }),
      setDeepseekKey: (deepseekKey) => set({ deepseekKey }),
      setFocus: (focus) => set({ focus }),
      setShowSma: (showSma) => set({ showSma }),
      setShowBb: (showBb) => set({ showBb }),
      setShowRsi: (showRsi) => set({ showRsi }),
      setChartStyle: (chartStyle) => set({ chartStyle }),
      setShowOnchain: (showOnchain) => set({ showOnchain }),
      setOnchainMetric: (onchainMetric) => set({ onchainMetric }),
      setRange: (range) => set({ range }),
      addAlert: (alert) =>
        set((state) => ({
          alerts: [
            {
              ...alert,
              id: `${alert.symbol}-${alert.direction}-${alert.price}-${Date.now()}`,
              triggered: false,
            },
            ...state.alerts,
          ].slice(0, 20),
        })),
      markAlert: (id) =>
        set((state) => ({
          alerts: state.alerts.map((alert) =>
            alert.id === id ? { ...alert, triggered: true } : alert,
          ),
        })),
      removeAlert: (id) =>
        set((state) => ({ alerts: state.alerts.filter((alert) => alert.id !== id) })),
      addNote: (note) =>
        set((state) => ({
          notes: [{ ...note, id: `${Date.now()}`, at: Date.now() }, ...state.notes].slice(0, 50),
        })),
      removeNote: (id) => set((state) => ({ notes: state.notes.filter((note) => note.id !== id) })),
    }),
    {
      name: "sentra-terminal-v1",
      skipHydration: true,
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? memoryStorage : localStorage,
      ),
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
        showBb: state.showBb,
        showRsi: state.showRsi,
        chartStyle: state.chartStyle,
        showOnchain: state.showOnchain,
        onchainMetric: state.onchainMetric,
        range: state.range,
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<TerminalData>;
        const slots = { ...current.slots, ...(saved.slots ?? {}) };
        const watchlist =
          Array.isArray(saved.watchlist) && saved.watchlist.length > 0
            ? saved.watchlist.filter((item) => typeof item === "string").slice(0, 40)
            : current.watchlist;
        return {
          ...current,
          ...saved,
          slots,
          watchlist,
          alerts: Array.isArray(saved.alerts) ? saved.alerts.slice(0, 20) : current.alerts,
          notes: Array.isArray(saved.notes) ? saved.notes.slice(0, 50) : current.notes,
          showSma: typeof saved.showSma === "boolean" ? saved.showSma : current.showSma,
          showBb: typeof saved.showBb === "boolean" ? saved.showBb : current.showBb,
          showRsi: typeof saved.showRsi === "boolean" ? saved.showRsi : current.showRsi,
          chartStyle: saved.chartStyle === "candle" || saved.chartStyle === "line" ? saved.chartStyle : current.chartStyle,
          showOnchain: typeof saved.showOnchain === "boolean" ? saved.showOnchain : current.showOnchain,
          onchainMetric: isOnchainMetric(saved.onchainMetric) ? saved.onchainMetric : current.onchainMetric,
          range: RANGES.some((item) => item.id === saved.range) ? (saved.range as RangeId) : current.range,
        };
      },
    },
  ),
);
