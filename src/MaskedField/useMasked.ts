import React from 'react';

export type Mask = (RegExp | string)[];

export interface ParseInputPayload {
  readonly text: string;
  readonly caret: number;
}

export interface FormatParsedPayload {
  readonly text: string;
  readonly caret: number;
  readonly isValid: boolean;
}

export type ParseInput = (value: string, mask: Mask, caret?: number) => ParseInputPayload;
export type FormatParsed = (parsedValue: string, mask: Mask, caret: number) => FormatParsedPayload;

// The compiled matchers are cached: the same mask object reuses them for every character.
// The fresh-RegExp-per-call semantics is kept: the stateful flags are dropped,
// so .test never advances anywhere
const matchers = new WeakMap<RegExp, RegExp>();

const matcher = (pattern: RegExp): RegExp => {
  let compiled = matchers.get(pattern);

  if (!compiled) {
    compiled = new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ''));
    matchers.set(pattern, compiled);
  }

  return compiled;
};

export const useMasked = () => {
  const parseInput: ParseInput = React.useCallback((value, mask, caret) => {
    const data = {
      text: '',
      caret: 0,
    };

    // Whitespaces are skipped in place, not stripped beforehand:
    // charIndex must stay the index in the original value to be compared with the caret
    value.split('').forEach((character, charIndex) => {
      if (/\s/.test(character)) {
        return;
      }

      const isMatch = mask.some(pattern => {
        if (typeof pattern === 'string') {
          return character === pattern && character;
        }

        if (pattern instanceof RegExp) {
          return matcher(pattern).test(character);
        }

        return false;
      });

      if (isMatch) {
        data.text = `${data.text}${character}`;

        if (charIndex < (caret || 0)) {
          data.caret += 1;
        }
      }
    });

    const result: ParseInputPayload = {
      ...data,
    };

    return result;
  }, []);

  const formatParsedInput: FormatParsed = React.useCallback((parsedValue, mask, caret) => {
    const data = {
      text: '',
      caret,
      isValid: false,
      charIndex: 0,
    };

    if (parsedValue === '') {
      return { text: '', caret, isValid: false };
    }

    const requiredCount = mask.filter(pattern => pattern instanceof RegExp).length;
    let filledCount = 0;

    let patternIndex = 0;
    for (patternIndex = 0; patternIndex < mask.length; patternIndex++) {
      if (data.charIndex >= parsedValue.length) {
        break;
      }

      const char = parsedValue[data.charIndex];
      const pattern = mask[patternIndex];

      // A mask literal (e.g. a shifted separator) got into a RegExp position:
      // drop the char and try the same pattern with the next one, otherwise the rest of input is lost
      if (pattern instanceof RegExp && !matcher(pattern).test(char) && mask.includes(char)) {
        if (data.charIndex < (caret || 0)) {
          data.caret -= 1;
        }
        data.charIndex += 1;
        patternIndex -= 1;
        continue;
      }

      // If char is correct (matched with Regexp pattern)
      // then accept char into text
      // and increment the charIndex and caret
      if (pattern instanceof RegExp && matcher(pattern).test(char)) {
        data.text = `${data.text}${char}`;
        data.charIndex += 1;
        filledCount += 1;
      }

      // If char is correct (equal with pattern string)
      // then accept char into text and increment the charIndex.
      // The caret is not changed: this char is already counted by parseInput
      if (typeof pattern === 'string' && pattern === char) {
        data.text = `${data.text}${char}`;
        data.charIndex += 1;
      }

      // If pattern is a string and char is not correct
      // (not equal with pattern string)
      // then accept pattern string into text and increment caret
      if (typeof pattern === 'string' && pattern !== char) {
        data.text = `${data.text}${pattern}`;
        if (data.charIndex < (caret || 0)) {
          data.caret += 1;
        }
      }
    }

    const result: FormatParsedPayload = {
      text: data.text,
      // Extra input beyond the mask is dropped, the caret must not point past the text
      caret: Math.min(data.caret, data.text.length),
      // Valid when every RegExp position of the mask is filled
      isValid: requiredCount > 0 && filledCount === requiredCount,
    };

    return result;
  }, []);

  const parseAndFormat = React.useCallback(
    (inputValue: string, mask: Mask, caret?: number) => {
      const parsed = parseInput(inputValue, mask, caret);

      return formatParsedInput(parsed.text, mask, parsed.caret);
    },
    [formatParsedInput, parseInput],
  );

  return {
    formatParsedInput,
    parseAndFormat,
    parseInput,
  };
};

export default useMasked;
