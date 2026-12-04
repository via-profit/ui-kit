import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import useDatePickerFormat from './useDatePickerFormat';

const setUp = () => renderHook(() => useDatePickerFormat()).result.current;

describe('useDatePickerFormat', () => {
  describe('isValidTemplate', () => {
    it('accepts the supported characters', () => {
      const { isValidTemplate } = setUp();

      ['dd.mm.yyyy', 'dd.mm.yy', 'yyyy-mm-dd', 'DD.mm.yyyy', 'dd/mm/yyyy', 'd.m'].forEach(
        template => {
          expect(isValidTemplate(template)).toBe(true);
        },
      );
    });

    it('rejects the unsupported tokens', () => {
      const { isValidTemplate } = setUp();

      // The month is lowercase only
      ['', 'hello', 'dd.MM.yyyy', 'HH:MM'].forEach(template => {
        expect(isValidTemplate(template)).toBe(false);
      });
    });
  });

  describe('validateTemplate', () => {
    it('throws with the template in the message', () => {
      const { validateTemplate } = setUp();

      expect(() => validateTemplate('dd.MM.yyyy')).toThrowError(/dd\.MM\.yyyy/);
      expect(() => validateTemplate('dd.mm.yyyy')).not.toThrow();
    });
  });

  describe('getMaskByTemplate', () => {
    it('maps the pattern characters to the digits and keeps the separators', () => {
      const { getMaskByTemplate } = setUp();
      const mask = getMaskByTemplate('dd.mm.yyyy');

      expect(mask).toHaveLength(10);
      expect(mask[0]).toBeInstanceOf(RegExp);
      expect(mask[2]).toBe('.');
      expect(mask[6]).toBeInstanceOf(RegExp);
    });
  });

  describe('parseInputByTemplate', () => {
    it('parses the input by the template', () => {
      const { parseInputByTemplate } = setUp();

      const date = parseInputByTemplate('31.12.2026', 'dd.mm.yyyy');
      expect(date).toBeInstanceOf(Date);
      expect([date?.getFullYear(), date?.getMonth(), date?.getDate()]).toEqual([2026, 11, 31]);

      expect(parseInputByTemplate('05.12.2026', 'DD.mm.yyyy')?.getDate()).toBe(5);
    });

    it('adds the current century to the two-digit year', () => {
      const { parseInputByTemplate } = setUp();

      expect(parseInputByTemplate('01.01.26', 'dd.mm.yy')?.getFullYear()).toBe(2026);
    });

    it('rejects the overflowed dates instead of moving them to the next month', () => {
      const { parseInputByTemplate } = setUp();

      expect(parseInputByTemplate('31.02.2026', 'dd.mm.yyyy')).toBeNull();
      expect(parseInputByTemplate('32.01.2026', 'dd.mm.yyyy')).toBeNull();
      expect(parseInputByTemplate('00.01.2026', 'dd.mm.yyyy')).toBeNull();
    });

    it('rejects the wrong length and the non-digit input', () => {
      const { parseInputByTemplate } = setUp();

      expect(parseInputByTemplate('31122026', 'dd.mm.yyyy')).toBeNull();
      expect(parseInputByTemplate('ab.12.2026', 'dd.mm.yyyy')).toBeNull();
    });
  });

  describe('formatInputByTemplate', () => {
    const date = new Date(2026, 11, 5);

    it('formats the date with the leading zeros', () => {
      const { formatInputByTemplate } = setUp();

      expect(formatInputByTemplate(date, 'dd.mm.yyyy')).toBe('05.12.2026');
      expect(formatInputByTemplate(date, 'DD.mm.yyyy')).toBe('05.12.2026');
    });

    it('formats without the leading zeros and with the short year', () => {
      const { formatInputByTemplate } = setUp();

      expect(formatInputByTemplate(date, 'd.m.yy')).toBe('5.12.26');
      expect(formatInputByTemplate(date, 'yyyy')).toBe('2026');
    });

    it('formats the uppercase year token as the full year', () => {
      const { formatInputByTemplate } = setUp();

      expect(formatInputByTemplate(date, 'DD.mm.YYYY')).toBe('05.12.2026');
      expect(formatInputByTemplate(date, 'DD.mm.Y')).toBe('05.12.2026');
    });
  });
});
