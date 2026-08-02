import { useMemo, useState } from 'react';
import type { Invitation } from '../../types';
import { buildMonthGrid, dateFmt, isSameDay, isSameMonth } from '../../utils/date';
import { addMonths, subMonths } from 'date-fns';

interface EventCalendarProps {
  invitations: Invitation[];
  currentUserId: string;
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
}

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function EventCalendar({ invitations, currentUserId, selectedDate, onSelectDate }: EventCalendarProps) {
  const [monthAnchor, setMonthAnchor] = useState(new Date());
  const days = useMemo(() => buildMonthGrid(monthAnchor), [monthAnchor]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, Invitation[]>();
    for (const inv of invitations) {
      const key = new Date(inv.eventDate).toDateString();
      const list = map.get(key) ?? [];
      list.push(inv);
      map.set(key, list);
    }
    return map;
  }, [invitations]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-medium text-[var(--color-ink)]">{dateFmt.monthLabel(monthAnchor)}</h3>
        <div className="flex gap-1">
          <button
            aria-label="Previous month"
            onClick={() => setMonthAnchor((d) => subMonths(d, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--color-line)] text-[var(--color-ink-soft)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
          >
            ‹
          </button>
          <button
            aria-label="Next month"
            onClick={() => setMonthAnchor((d) => addMonths(d, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--color-line)] text-[var(--color-ink-soft)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium uppercase tracking-wide text-[var(--color-ink-faint)]">
        {WEEKDAY_LABELS.map((d, i) => (
          <div key={i} className="py-1.5">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dayEvents = eventsByDay.get(day.toDateString()) ?? [];
          const inCurrentMonth = isSameMonth(day, monthAnchor);
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const isToday = isSameDay(day, new Date());

          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDate(day)}
              className={`flex h-16 flex-col items-start rounded-sm border px-2 py-1.5 text-left transition-colors
                ${isSelected ? 'border-[var(--color-ink)] bg-[var(--color-ink)]/5' : 'border-[var(--color-line)] hover:border-[var(--color-ink-faint)]'}
                ${inCurrentMonth ? '' : 'opacity-35'}`}
            >
              <span
                className={`font-mono text-xs ${
                  isToday ? 'flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-ink)] text-white' : 'text-[var(--color-ink-soft)]'
                }`}
              >
                {dateFmt.dayNumber(day)}
              </span>
              {dayEvents.length > 0 && (
                <div className="mt-auto flex gap-1">
                  {dayEvents.slice(0, 3).map((ev) => (
                    <span
                      key={ev.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          ev.status === 'accepted'
                            ? 'var(--color-moss)'
                            : ev.status === 'declined'
                              ? 'var(--color-seal)'
                              : 'var(--color-gold)',
                      }}
                      title={`${ev.eventTitle}${ev.senderId === currentUserId ? ' (sent)' : ' (received)'}`}
                    />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
