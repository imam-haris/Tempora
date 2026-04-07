import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  format,
  addMonths,
  subMonths,
  isToday,
  isBefore,
  isAfter,
  getDay,
} from "date-fns";

export type Note = {
  id: string;
  date?: string; // ISO date string, undefined = general month note
  text: string;
  createdAt: string;
};

export type DateRange = {
  start: Date | null;
  end: Date | null;
};

export function getCalendarDays(date: Date): Date[] {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 1 });
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function isInRange(day: Date, range: DateRange): boolean {
  if (!range.start || !range.end) return false;
  const s = isBefore(range.start, range.end) ? range.start : range.end;
  const e = isAfter(range.end, range.start) ? range.end : range.start;
  return isWithinInterval(day, { start: s, end: e });
}

export function isRangeStart(day: Date, range: DateRange): boolean {
  if (!range.start) return false;
  if (!range.end) return isSameDay(day, range.start);
  return isSameDay(day, isBefore(range.start, range.end) ? range.start : range.end);
}

export function isRangeEnd(day: Date, range: DateRange): boolean {
  if (!range.start || !range.end) return false;
  return isSameDay(day, isAfter(range.end, range.start) ? range.end : range.start);
}

export function isPastDay(day: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return isBefore(day, today);
}

export { isSameMonth, isSameDay, isToday, format, addMonths, subMonths, getDay };
