import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import useMasked from './useMasked';
import type { Mask } from './useMasked';
import { kpp, snils, vin } from './templates';

const setUp = () => renderHook(() => useMasked()).result.current;

describe('useMasked', () => {
  describe('parseInput', () => {
    it('keeps only the mask characters and tracks the caret', () => {
      const { parseInput } = setUp();
      const mask: Mask = [/\d/, /\d/, /\d/];

      expect(parseInput('a1b2 3c', mask, 5)).toEqual({ text: '123', caret: 2 });
      // Without the caret everything kept is before it
      expect(parseInput('a1b2 3c', mask)).toEqual({ text: '123', caret: 0 });
    });

    it('matches the string literals of the mask too', () => {
      const { parseInput } = setUp();

      expect(parseInput('+5', ['+', /\d/], 2)).toEqual({ text: '+5', caret: 2 });
    });

    it('skips the whitespaces in place, keeping the character indexes', () => {
      const { parseInput } = setUp();

      expect(parseInput(' 1 2 ', [/\d/, /\d/])).toEqual({ text: '12', caret: 0 });
    });
  });

  describe('formatParsedInput', () => {
    it('inserts the literals and counts the filled positions', () => {
      const { formatParsedInput } = setUp();

      expect(formatParsedInput('12345', ['(', /\d/, /\d/, ')', /\d/, /\d/], 0)).toEqual({
        text: '(12)34',
        caret: 0,
        isValid: true,
      });
    });

    it('shifts the caret past the literal inserted before it', () => {
      const { formatParsedInput } = setUp();

      // The user has typed one digit, the literal «+» appears before the caret
      expect(formatParsedInput('12', ['+', /\d/, /\d/], 1)).toEqual({
        text: '+12',
        caret: 2,
        isValid: true,
      });
    });

    it('recovers a literal that got into a RegExp position', () => {
      const { formatParsedInput } = setUp();

      // «(» typed too early: dropped and re-consumed as the mask literal
      expect(formatParsedInput('1(23', ['(', /\d/, /\d/, /\d/], 2)).toEqual({
        text: '(123',
        caret: 2,
        isValid: true,
      });
    });

    it('drops the extra input and clamps the caret to the text', () => {
      const { formatParsedInput } = setUp();

      expect(formatParsedInput('123456', ['+', /\d/, /\d/], 10)).toEqual({
        text: '+12',
        caret: 3,
        isValid: true,
      });
    });

    it('is valid only when every RegExp position of the mask is filled', () => {
      const { formatParsedInput } = setUp();
      const mask: Mask = ['+', /\d/, /\d/, /\d/];

      expect(formatParsedInput('', mask, 0).isValid).toBe(false);
      expect(formatParsedInput('12', mask, 0).isValid).toBe(false);
      expect(formatParsedInput('123', mask, 0).isValid).toBe(true);
      // A mask without the RegExp positions is never valid
      expect(formatParsedInput('+', ['+'], 0).isValid).toBe(false);
    });
  });

  describe('parseAndFormat', () => {
    it('runs the whole pipeline: filter, format, recover the literals', () => {
      const { parseAndFormat } = setUp();

      // The «-» typed too early is dropped and re-inserted by the mask;
      // the caret counts against the original position, so it ends at the text end
      expect(parseAndFormat('+1-2 3', ['+', /\d/, /\d/, '-', /\d/], 7)).toEqual({
        text: '+12-3',
        caret: 5,
        isValid: true,
      });
    });
  });

  describe('the bundled templates', () => {
    it('have a sane structure', () => {
      [kpp, snils, vin].forEach(mask => {
        expect(mask.length).toBeGreaterThan(0);
        mask.forEach(pattern => {
          expect(['string', 'object']).toContain(typeof pattern);
        });
      });
    });

    it('format the full input into the document form', () => {
      const { parseAndFormat } = setUp();

      expect(parseAndFormat('11223344595', snils, 11)).toMatchObject({
        text: '112-233-445-95',
        isValid: true,
      });
      expect(parseAndFormat('123456789', kpp, 9)).toMatchObject({
        text: '1234-56-789',
        isValid: true,
      });
      expect(parseAndFormat('XTA210990YD123456', vin, 17)).toMatchObject({
        text: 'XTA-210990YD-123456',
        isValid: true,
      });
    });
  });
});
