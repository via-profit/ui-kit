import { describe, expect, it } from 'vitest';

import { formatFileSize, isFileAccepted } from './utils';

const file = (name: string, type: string) => ({ name, type }) as File;

describe('FileDropzone utils', () => {
  describe('isFileAccepted', () => {
    it('takes any file without accept', () => {
      expect(isFileAccepted(file('report.pdf', 'application/pdf'))).toBe(true);
      expect(isFileAccepted(file('report.pdf', 'application/pdf'), '')).toBe(true);
    });

    it('matches the MIME type', () => {
      expect(isFileAccepted(file('photo.png', 'image/png'), 'image/png')).toBe(true);
      expect(isFileAccepted(file('photo.png', 'image/png'), 'image/jpeg')).toBe(false);
    });

    it('matches the MIME group', () => {
      expect(isFileAccepted(file('photo.png', 'image/png'), 'image/*')).toBe(true);
      expect(isFileAccepted(file('notes.txt', 'text/plain'), 'image/*')).toBe(false);
    });

    it('matches the extension case-insensitively', () => {
      expect(isFileAccepted(file('report.PDF', 'application/pdf'), '.pdf')).toBe(true);
      expect(isFileAccepted(file('photo.png.txt', 'text/plain'), '.pdf')).toBe(false);
    });

    it('matches any of the comma-separated rules with whitespace', () => {
      expect(isFileAccepted(file('photo.png', 'image/png'), ' image/png , .pdf ')).toBe(true);
      expect(isFileAccepted(file('report.doc', 'application/msword'), 'image/png, .pdf')).toBe(
        false,
      );
      expect(isFileAccepted(file('notes.txt', 'text/plain'), 'image/png, .pdf, text/*')).toBe(true);
    });
  });

  describe('formatFileSize', () => {
    it('formats the bytes as the file managers do', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(512)).toBe('512 B');
      expect(formatFileSize(1000)).toBe('1 KB');
      expect(formatFileSize(1500)).toBe('1.5 KB');
      expect(formatFileSize(2_300_000)).toBe('2.3 MB');
      expect(formatFileSize(54_100_000)).toBe('54.1 MB');
      expect(formatFileSize(1_500_000_000)).toBe('1.5 GB');
    });

    it('stops at gigabytes', () => {
      expect(formatFileSize(1_500_000_000_000)).toBe('1500 GB');
    });
  });
});
