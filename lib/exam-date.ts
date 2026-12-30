// Exam pages never show a month earlier than January 2027.
const EARLIEST = Date.UTC(2027, 0, 1);

export type ExamDate = { year: number; long: string; short: string };

/** The current month for exam pages; moves to the next month (and year) by itself. */
export function getExamDate(now: Date = new Date()): ExamDate {
  const date = new Date(Math.max(now.getTime(), EARLIEST));
  const format = (month: "long" | "short") =>
    date.toLocaleDateString("en-US", { month, year: "numeric", timeZone: "UTC" });
  return { year: date.getUTCFullYear(), long: format("long"), short: format("short") };
}
