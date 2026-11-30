type Zoned = { weekday: string; minutes: number };

function zoned(date: Date, timeZone: string): Zoned {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) map[part.type] = part.value;
  return {
    weekday: map.weekday ?? "",
    minutes: Number(map.hour ?? "0") * 60 + Number(map.minute ?? "0"),
  };
}

function weekend(day: string) {
  return day === "Sat" || day === "Sun";
}

export type SessionPill = { id: string; label: string; open: boolean };

export function marketSessions(now: Date): SessionPill[] {
  const idx = zoned(now, "Asia/Jakarta");
  const us = zoned(now, "America/New_York");
  return [
    { id: "idx", ...idxStatus(idx) },
    { id: "us", ...usStatus(us) },
    { id: "crypto", label: "Kripto 24 jam", open: true },
  ];
}

function idxStatus(clock: Zoned): { label: string; open: boolean } {
  if (weekend(clock.weekday)) return { label: "IDX libur", open: false };
  const m = clock.minutes;
  if (m >= 8 * 60 + 45 && m < 9 * 60) return { label: "IDX pra-buka", open: true };
  if (m >= 9 * 60 && m < 12 * 60) return { label: "IDX sesi 1", open: true };
  if (m >= 12 * 60 && m < 13 * 60 + 30) return { label: "IDX istirahat", open: false };
  if (m >= 13 * 60 + 30 && m < 15 * 60 + 50) return { label: "IDX sesi 2", open: true };
  if (m >= 15 * 60 + 50 && m < 16 * 60) return { label: "IDX pra-tutup", open: true };
  return { label: "IDX tutup", open: false };
}

function usStatus(clock: Zoned): { label: string; open: boolean } {
  if (weekend(clock.weekday)) return { label: "AS libur", open: false };
  const m = clock.minutes;
  if (m >= 4 * 60 && m < 9 * 60 + 30) return { label: "AS pra-buka", open: true };
  if (m >= 9 * 60 + 30 && m < 16 * 60) return { label: "AS buka", open: true };
  if (m >= 16 * 60 && m < 20 * 60) return { label: "AS after", open: true };
  return { label: "AS tutup", open: false };
}

export function clockLabel(now: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
}
