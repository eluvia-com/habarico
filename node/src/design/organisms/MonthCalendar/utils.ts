/** Day of the week a calendar week starts on: 0 Sunday, 1 Monday. */
export type WeekStart = 0 | 1;

const DAY_MS = 24 * 60 * 60 * 1000;

/** The UTC midnight of a `YYYY-MM-DD` date, so weekdays do not shift with the time zone. */
export const parseDay = (date: string) => new Date(`${date}T00:00:00Z`);

export const formatDay = (day: Date) => day.toISOString().slice(0, 10);

/** Today's date in the local time zone, as `YYYY-MM-DD`. */
export const localToday = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** Every date of the whole weeks that cover a `YYYY-MM` month. */
export const monthDates = (month: string, weekStartsOn: WeekStart = 1): string[] => {
  const first = parseDay(`${month}-01`);
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0));
  const lead = (first.getUTCDay() - weekStartsOn + 7) % 7;
  const trail = (weekStartsOn + 6 - last.getUTCDay()) % 7;
  const start = first.getTime() - lead * DAY_MS;
  const count = Math.round((last.getTime() - first.getTime()) / DAY_MS) + 1 + lead + trail;
  return Array.from({length: count}, (_, index) => formatDay(new Date(start + index * DAY_MS)));
};

export const isWeekend = (date: string) => {
  const weekday = parseDay(date).getUTCDay();
  return weekday === 0 || weekday === 6;
};
