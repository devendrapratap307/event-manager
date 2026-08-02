import {
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
} from 'date-fns';

/** Builds the full 6-week grid of days needed to render a month calendar. */
export function buildMonthGrid(monthAnchor: Date): Date[] {
  const start = startOfWeek(startOfMonth(monthAnchor), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(monthAnchor), { weekStartsOn: 0 });

  const days: Date[] = [];
  let cursor = start;
  while (cursor <= end) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

export const dateFmt = {
  monthLabel: (d: Date): string => format(d, 'MMMM yyyy'),
  dayNumber: (d: Date): string => format(d, 'd'),
  fullDate: (isoOrDate: string | Date): string => format(new Date(isoOrDate), 'EEE, MMM d, yyyy'),
  time: (isoOrDate: string | Date): string => format(new Date(isoOrDate), 'h:mm a'),
  dateTime: (isoOrDate: string | Date): string => format(new Date(isoOrDate), 'MMM d, yyyy \u2022 h:mm a'),
  inputValue: (isoOrDate: string | Date): string => format(new Date(isoOrDate), "yyyy-MM-dd'T'HH:mm"),
};

export { isSameDay, isSameMonth };
