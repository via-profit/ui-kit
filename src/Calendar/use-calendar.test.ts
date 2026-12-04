import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import useCalendar from './use-calendar';
import type { UseCalendarProps } from './use-calendar';

const initialProps: UseCalendarProps = {
  locale: 'en-US',
  weekStartDay: 'monday',
  displayLeadingZero: false,
  minDate: new Date(2020, 0, 1),
  maxDate: new Date(2030, 11, 31),
};

const setUp = (overrides: Partial<UseCalendarProps> = {}) => {
  const { result } = renderHook((props: UseCalendarProps) => useCalendar(props), {
    initialProps: { ...initialProps, ...overrides },
  });

  return result.current;
};

const day = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

// The next calendar day, immune to the DST transitions
const nextDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

describe('useCalendar', () => {
  describe('getWeeks', () => {
    it('builds the month grid with the leading and trailing days of the neighbors', () => {
      const { getWeeks } = setUp();
      const weeks = getWeeks(new Date(2026, 0, 15)); // January 2026, Jan 1 is a Thursday

      expect(weeks).toHaveLength(5);
      expect(weeks.every(week => week.days.length === 7)).toBe(true);
      // The grid starts on the Monday before the 1st: Dec 29 2025
      expect(day(weeks[0].days[0].date)).toBe('2025-11-29');
      // And ends on the Sunday after the 31st: Feb 1 2026
      expect(day(weeks[4].days[6].date)).toBe('2026-1-1');
    });

    it('keeps the grid consecutive: every day follows the previous one', () => {
      const { getWeeks } = setUp();
      const weeks = getWeeks(new Date(2026, 9, 15)); // October 2026

      weeks.forEach(week => {
        week.days.forEach((current, index) => {
          if (index > 0) {
            expect(day(current.date)).toBe(day(nextDay(week.days[index - 1].date)));
          }
        });
      });
    });

    it('numbers the weeks by ISO 8601 when the week starts on Monday', () => {
      const { getWeeks } = setUp();

      // Jan 1 2026 is the first Thursday of the year: its week is the week 1 of 2026
      const january = getWeeks(new Date(2026, 0, 15));
      expect(january[0].weekNumber).toBe(1);
      expect(day(january[0].days[0].date)).toBe('2025-11-29');

      // 2026 has 53 ISO weeks: the last one starts on Dec 28
      const december = getWeeks(new Date(2026, 11, 15));
      expect(day(december[0].days[0].date)).toBe('2026-10-30');
      expect(december[4].weekNumber).toBe(53);
      expect(day(december[4].days[0].date)).toBe('2026-11-28');
    });

    it('numbers the weeks by the «contains January 1» system when the week starts on Sunday', () => {
      const { getWeeks } = setUp({ weekStartDay: 'sunday' });

      const weeks = getWeeks(new Date(2026, 0, 15));

      // The grid starts on the Sunday before the 1st: Dec 28 2025
      expect(day(weeks[0].days[0].date)).toBe('2025-11-28');
      // The first week contains Jan 1 of the next year: numbered 1
      expect(weeks[0].weekNumber).toBe(1);
      // The second week starts on Sunday Jan 4: numbered 2
      expect(weeks[1].weekNumber).toBe(2);
    });

    it('marks the days outside the bounds as disabled', () => {
      const { getWeeks } = setUp();
      const weeks = getWeeks(new Date(2030, 11, 15)); // December 2030, the max month

      // Dec 1 2030 is a Sunday: the Monday grid is six weeks long, Dec 29–31 in the last one
      expect(weeks).toHaveLength(6);

      const days = weeks.flatMap(week => week.days);

      // The trailing days of January 2031 are after the max date: disabled
      expect(days.filter(({ date }) => date.getFullYear() === 2031).every(d => d.isDisabled)).toBe(
        true,
      );
      // The days of December stay enabled: the bound is expanded to the end of the day
      expect(
        days
          .filter(({ date }) => date.getFullYear() === 2030 && date.getMonth() === 11)
          .every(d => !d.isDisabled),
      ).toBe(true);
    });

    it('caches the built weeks', () => {
      const { getWeeks } = setUp();
      const needle = new Date(2026, 5, 10);

      expect(getWeeks(needle)).toBe(getWeeks(needle));
      expect(getWeeks(new Date(2026, 6, 10))).not.toBe(getWeeks(needle));
    });
  });

  describe('isSameDay', () => {
    it('compares by the calendar day', () => {
      const { isSameDay } = setUp();

      expect(isSameDay(new Date(2026, 0, 1, 10, 30), new Date(2026, 0, 1, 23, 59))).toBe(true);
      expect(isSameDay(new Date(2026, 0, 1), new Date(2026, 0, 2))).toBe(false);
    });
  });

  describe('isToday', () => {
    it('marks the current day only', () => {
      const { isToday } = setUp();
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

      expect(isToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()))).toBe(true);
      expect(isToday(tomorrow)).toBe(false);
    });
  });

  describe('isDisabled through the grid', () => {
    it('marks the leading days before the min bound as disabled', () => {
      const { getWeeks } = setUp();
      const weeks = getWeeks(new Date(2020, 0, 15)); // January 2020, the min month

      // Jan 1 2020 is a Wednesday: the Monday grid starts on Dec 30 2019
      const days = weeks.flatMap(week => week.days);

      expect(days.filter(({ date }) => date.getFullYear() === 2019).every(d => d.isDisabled)).toBe(
        true,
      );
      // The min day itself is available from midnight
      expect(
        days
          .filter(({ date }) => date.getFullYear() === 2020 && date.getMonth() === 0)
          .every(d => !d.isDisabled),
      ).toBe(true);
    });
  });

  describe('the labels', () => {
    it('renders the day with or without the leading zero', () => {
      expect(setUp().getDayLabel(new Date(2026, 11, 5))).toBe('5');
      expect(setUp({ displayLeadingZero: true }).getDayLabel(new Date(2026, 11, 5))).toBe('05');
    });

    it('capitalizes the month name and renders the year for the locale', () => {
      const { getMonthLabel, getYearLabel } = setUp();

      expect(getMonthLabel(new Date(2026, 0, 15))).toBe('January');
      expect(getYearLabel(new Date(2026, 0, 15))).toBe('2026');
    });
  });

  describe('the ranges', () => {
    it('lists the years between the bounds', () => {
      const { getYearsRange } = setUp();

      expect(getYearsRange(new Date(2020, 0, 1), new Date(2024, 11, 31))).toEqual([
        2020, 2021, 2022, 2023, 2024,
      ]);
    });

    it('lists the months intersecting the bounds for the year', () => {
      const { getMonthsRange } = setUp();

      expect(getMonthsRange(new Date(2026, 0, 15), new Date(2026, 2, 20), 2026)).toEqual([0, 1, 2]);
      expect(getMonthsRange(new Date(2026, 0, 15), new Date(2026, 2, 20), 2030)).toEqual([]);
    });
  });
});
