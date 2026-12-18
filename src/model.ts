// Pure rules for the time capsule: dates, countdowns, sorting, notification targets and export text.
export type CapsuleStatus = "sealed" | "opened";
export type CapsuleNote = { mood: string; weather: string; city: string };
export type Capsule = {
  id: string;
  title: string;
  body: string;
  note: CapsuleNote;
  createdAt: string;
  openAt: string;
  status: CapsuleStatus;
  openedAt: string | null;
};
export type CapsuleConfig = {
  privacyLock: boolean;
  pin: string;
  notify: boolean;
  notifyEarly: boolean;
};

const pad = (n: number): string => String(n).padStart(2, "0");
export const dateKey = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayKey = (now: Date = new Date()): string => dateKey(now);
export const parseKey = (key: string): Date => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
};
export const addDaysKey = (key: string, days: number): string => {
  const d = parseKey(key);
  d.setDate(d.getDate() + days);
  return dateKey(d);
};
export const addYearsKey = (key: string, years: number): string => {
  const d = parseKey(key);
  d.setFullYear(d.getFullYear() + years);
  return dateKey(d);
};
/** ISO-8601 with the device's local offset, e.g. 2026-12-18T16:00:00+08:00. */
export const localIso = (d: Date = new Date()): string => {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  const abs = Math.abs(off);
  return `${dateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
};
/** June 7 of this year, or next year once that day has passed. */
export const gaokaoKey = (today: string): string => {
  const year = Number(today.slice(0, 4));
  const thisYear = `${year}-06-07`;
  return thisYear < today ? `${year + 1}-06-07` : thisYear;
};
export const daysUntil = (openAt: string, today: string): number =>
  Math.round((parseKey(openAt).getTime() - parseKey(today).getTime()) / 86400000);
export const isOpenable = (c: Capsule, today: string): boolean => c.status === "sealed" && c.openAt <= today;
export const sortSealed = (list: Capsule[]): Capsule[] =>
  list.filter((c) => c.status === "sealed").sort((a, b) => a.openAt.localeCompare(b.openAt) || a.createdAt.localeCompare(b.createdAt));
export const sortOpened = (list: Capsule[]): Capsule[] =>
  list.filter((c) => c.status === "opened").sort((a, b) => (b.openedAt ?? "").localeCompare(a.openedAt ?? ""));
export const nearestSealed = (list: Capsule[]): Capsule | null => sortSealed(list)[0] ?? null;
export const isValidPin = (pin: string): boolean => /^\d{4}$/.test(pin);

export const notifyId = (c: Capsule): string => `capsule:${c.id}`;

/** When to remind about a sealed capsule: on its open day, or one day early. Null means no notification. */
export function notificationAt(c: Capsule, today: string, early: boolean, now: Date = new Date()): number | null {
  if (c.status !== "sealed") return null;
  const days = daysUntil(c.openAt, today);
  if (days <= 0 || days > 30) return null;
  const target = early && days >= 1 ? addDaysKey(c.openAt, -1) : c.openAt;
  const d = parseKey(target);
  d.setHours(9, 0, 0, 0);
  let at = d.getTime();
  if (at <= now.getTime()) at = now.getTime() + 60000;
  return at;
}

export const formatDate = (key: string, lang: "zh" | "en"): string => {
  const [y, m, d] = key.split("-").map(Number);
  return lang === "en" ? `${y}-${pad(m)}-${pad(d)}` : `${y} 年 ${m} 月 ${d} 日`;
};
export const formatStamp = (iso: string | null, lang: "zh" | "en"): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return formatDate(dateKey(d), lang);
};

/** Plain-text export of opened letters. */
export function exportText(list: Capsule[], lang: "zh" | "en"): string {
  const opened = sortOpened(list);
  if (!opened.length) return lang === "en" ? "No opened letters yet." : "还没有已拆开的信。";
  return opened
    .map((c) => {
      const lines = [
        c.title,
        lang === "en"
          ? `Written ${formatStamp(c.createdAt, "en")} · Opened ${formatStamp(c.openedAt, "en")}`
          : `写于 ${formatStamp(c.createdAt, "zh")} · 拆于 ${formatStamp(c.openedAt, "zh")}`,
        "",
        c.body,
      ];
      const note = [c.note.mood, c.note.weather, c.note.city].filter(Boolean).join(" · ");
      if (note) lines.push("", note);
      return lines.join("\n");
    })
    .join("\n\n— — —\n\n");
}
