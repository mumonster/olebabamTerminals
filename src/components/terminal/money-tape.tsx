import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bar, Cell, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getMoney } from "@/lib/market/functions";
import { formatPct, readError, toneClass } from "@/lib/market/format";
import { cn } from "@/lib/cn";

export function MoneyTape() {
  const [openId, setOpenId] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["money-supply"],
    queryFn: () => getMoney({ data: {} }),
    staleTime: 6 * 60 * 60_000,
  });
  const regions = query.data?.regions ?? [];
  const active = regions.find((region) => region.id === openId) ?? null;

  return (
    <>
      {query.isLoading ? <span className="inline-flex h-14 items-center px-3 text-xs text-muted">M2…</span> : null}
      {query.isError ? <span className="inline-flex h-14 items-center px-3 text-xs text-down">{readError(query.error)}</span> : null}
      {regions.map((region) => {
        const last = region.points.at(-1);
        return (
          <button
            key={region.id}
            type="button"
            onClick={() => setOpenId(region.id)}
            className="flex h-14 shrink-0 flex-col justify-center border-r border-line px-3 text-left"
          >
            <span className="text-xs text-muted">
              {region.label} · {region.asOf}
            </span>
            <span className="font-mono text-sm tabular-nums">
              {formatTrillion(last?.levelT)}{" "}
              <span className={toneClass(last?.addPct)}>{formatPct(last?.addPct)}</span>
            </span>
          </button>
        );
      })}
      <Dialog.Root open={active != null} onOpenChange={(open) => !open && setOpenId(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-bg/80" />
          <Dialog.Content className="fixed inset-x-3 top-10 z-50 max-h-[80vh] overflow-auto border border-line bg-panel p-4 md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2">
            {active ? (
              <>
                <Dialog.Title className="text-base font-medium">{active.label}</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-pretty text-muted">
                  Penambahan stok per bulan, 12 bulan terakhir yang tersedia. Satuan {active.unit}. Sumber {active.source}. Data sampai {active.asOf}.
                </Dialog.Description>
                <div className="mt-3 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={active.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <XAxis dataKey="label" tick={{ fill: "var(--color-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis
                        orientation="right"
                        width={48}
                        tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        content={({ active: shown, payload }) => {
                          const row = payload?.[0]?.payload as (typeof active.points)[number] | undefined;
                          if (!shown || !row) return null;
                          return (
                            <div className="border border-line bg-panel px-2 py-1 text-xs">
                              {row.label}: {signed(row.addT)} {active.unit}
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey="addT" isAnimationActive={false}>
                        {active.points.map((point) => (
                          <Cell
                            key={point.period}
                            fill={(point.addT ?? 0) >= 0 ? "var(--color-up)" : "var(--color-down)"}
                          />
                        ))}
                      </Bar>
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <table className="mt-3 w-full text-left text-sm">
                  <thead className="text-xs text-muted">
                    <tr>
                      <th className="py-1 font-normal">Bulan</th>
                      <th className="py-1 text-right font-normal">Stok</th>
                      <th className="py-1 text-right font-normal">Tambah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...active.points].reverse().map((point) => (
                      <tr key={point.period} className="border-t border-line font-mono tabular-nums">
                        <td className="py-1">{point.label}</td>
                        <td className="py-1 text-right">{formatTrillion(point.levelT)}</td>
                        <td className={cn("py-1 text-right", toneClass(point.addT))}>{signed(point.addT)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function formatTrillion(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${value.toLocaleString("id-ID", { maximumFractionDigits: 1 })} T`;
}

function signed(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return sign + value.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}
