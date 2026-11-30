import { useQuery } from "@tanstack/react-query";
import { Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getOnchain } from "@/lib/market/functions";
import { formatAxis, formatCompact, readError } from "@/lib/market/format";
import type { OnchainMetric } from "@/lib/terminal/store";
import { useTerminal } from "@/lib/terminal/store";

const METRICS: { id: OnchainMetric; label: string; hint: string }[] = [
  { id: "mvrv", label: "MVRV", hint: "Di bawah 1 biasanya murah, di atas 3,5 mahal." },
  { id: "sopr", label: "SOPR", hint: "Di atas 1, koin yang bergerak dijual untung." },
  { id: "inflow", label: "Inflow bursa", hint: "BTC masuk bursa. Naik sering berarti tekanan jual." },
  { id: "outflow", label: "Outflow bursa", hint: "BTC keluar bursa, biasanya ke penyimpanan." },
  { id: "addresses", label: "Alamat aktif", hint: "Jumlah alamat yang bertransaksi hari itu." },
  { id: "volume", label: "Volume", hint: "Perkiraan nilai transaksi on-chain dalam USD." },
];

export function OnchainPane() {
  const metric = useTerminal((state) => state.onchainMetric);
  const setMetric = useTerminal((state) => state.setOnchainMetric);
  const query = useQuery({
    queryKey: ["onchain"],
    queryFn: () => getOnchain({ data: {} }),
    staleTime: 30 * 60_000,
  });
  const spec = METRICS.find((item) => item.id === metric) ?? METRICS[0];
  const points = (query.data?.[spec.id] ?? []).map((point) => ({
    t: point.t,
    value: point.value,
  }));
  const last = points.at(-1)?.value ?? null;

  return (
    <div className="flex min-h-36 flex-1 flex-col border-t border-line">
      <div className="flex flex-wrap items-center gap-1 px-2 py-1">
        <label className="sr-only" htmlFor="onchain-metric">
          Metrik on-chain
        </label>
        <select
          id="onchain-metric"
          value={spec.id}
          onChange={(event) => setMetric(event.target.value as OnchainMetric)}
          className="h-11 border border-line bg-bg px-2 text-xs"
        >
          {METRICS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <span className="font-mono text-sm tabular-nums">{formatOnchain(spec.id, last)}</span>
        <span className="min-w-0 flex-1 truncate text-xs text-muted">{spec.hint}</span>
      </div>
      <div className="min-h-28 flex-1">
        {query.isLoading ? <p className="px-3 py-2 text-sm text-muted">Mengambil on-chain…</p> : null}
        {query.isError ? <p className="px-3 py-2 text-sm text-down">{readError(query.error)}</p> : null}
        {!query.isLoading && !query.isError && points.length === 0 ? (
          <p className="px-3 py-2 text-sm text-muted">Metrik ini belum tersedia.</p>
        ) : null}
        {points.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-line)" vertical={false} />
              <XAxis
                dataKey="t"
                tickFormatter={(value) => formatAxis(Number(value), false)}
                minTickGap={28}
                tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                orientation="right"
                width={64}
                tickFormatter={(value) => formatOnchain(spec.id, Number(value))}
                tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={["auto", "auto"]}
              />
              <Tooltip content={<OnchainTip metric={spec.id} />} />
              {spec.id === "mvrv" || spec.id === "sopr" ? <ReferenceLine y={1} stroke="var(--color-muted)" strokeDasharray="3 3" /> : null}
              {spec.id === "inflow" || spec.id === "outflow" ? (
                <Bar dataKey="value" isAnimationActive={false}>
                  {points.map((point) => (
                    <Cell
                      key={point.t}
                      fill={spec.id === "outflow" ? "var(--color-up)" : "var(--color-down)"}
                      fillOpacity={0.75}
                    />
                  ))}
                </Bar>
              ) : (
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="var(--color-accent)"
                  strokeWidth={1.4}
                  dot={false}
                  isAnimationActive={false}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        ) : null}
      </div>
      {query.data?.note ? <p className="truncate px-3 pb-1 text-xs text-muted">{query.data.note}</p> : null}
    </div>
  );
}

function formatOnchain(metric: OnchainMetric, value: number | null) {
  if (value == null || !Number.isFinite(value)) return "—";
  if (metric === "mvrv" || metric === "sopr") {
    return value.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (metric === "inflow" || metric === "outflow") return `${formatCompact(value)} BTC`;
  if (metric === "volume") return formatCompact(value);
  return formatCompact(value);
}

function OnchainTip({
  active,
  payload,
  metric,
}: {
  active?: boolean;
  payload?: { payload?: { t: number; value: number } }[];
  metric: OnchainMetric;
}) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="border border-line bg-panel px-2 py-1 text-xs">
      {formatAxis(row.t, false)} · {formatOnchain(metric, row.value)}
    </div>
  );
}
