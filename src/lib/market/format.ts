export function formatPrice(value: number | null | undefined, currency?: string) {
  if (value == null || !Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  const digits =
    currency === "IDR" || (abs >= 100 && Number.isInteger(value))
      ? 0
      : abs >= 1
        ? 2
        : 4;
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPct(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return (
    sign +
    new Intl.NumberFormat("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value) +
    "%"
  );
}

export function formatCompact(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function toneClass(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value) || value === 0) return "text-muted";
  return value > 0 ? "text-up" : "text-down";
}

export function formatWhen(ts: number | null | undefined, withTime = true) {
  if (ts == null || !Number.isFinite(ts)) return "—";
  const date = new Date(ts > 10_000_000_000 ? ts : ts * 1000);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    day: "numeric",
    month: "short",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } : {}),
  }).format(date);
}

export function formatAxis(ts: number, intraday: boolean) {
  const date = new Date(ts * 1000);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    ...(intraday
      ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const }
      : { day: "numeric", month: "short" }),
  }).format(date);
}

export function yieldPct(value: number | null) {
  if (value == null || !Number.isFinite(value)) return null;
  return Math.abs(value) < 0.25 ? value * 100 : value;
}

export function readError(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return "Permintaan gagal. Coba lagi.";
}
