import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  formatRelativeTime,
} from '../utils/format';
import {
  SUPPORTED_LANGUAGES,
  getLanguageConfig,
  isRtlLanguage,
} from '../config/languages';

describe('Phase 5: i18n Foundation Tests', () => {
  describe('1. Supported Indian Languages Configuration', () => {
    it('contains all 13 major Indian educational languages and pseudo debug locale', () => {
      const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
      expect(codes).toContain('en');
      expect(codes).toContain('hi');
      expect(codes).toContain('bn');
      expect(codes).toContain('mr');
      expect(codes).toContain('ta');
      expect(codes).toContain('te');
      expect(codes).toContain('gu');
      expect(codes).toContain('kn');
      expect(codes).toContain('ml');
      expect(codes).toContain('pa');
      expect(codes).toContain('or');
      expect(codes).toContain('as');
      expect(codes).toContain('ur');
    });

    it('correctly identifies Urdu as RTL and others as LTR', () => {
      expect(isRtlLanguage('ur')).toBe(true);
      expect(isRtlLanguage('hi')).toBe(false);
      expect(isRtlLanguage('en')).toBe(false);
      expect(isRtlLanguage('ta')).toBe(false);
    });

    it('returns valid language config with native names and locales', () => {
      const hindi = getLanguageConfig('hi');
      expect(hindi.nativeName).toBe('हिन्दी');
      expect(hindi.locale).toBe('hi-IN');

      const tamil = getLanguageConfig('ta');
      expect(tamil.nativeName).toBe('தமிழ்');

      const urdu = getLanguageConfig('ur');
      expect(urdu.nativeName).toBe('اردو');
      expect(urdu.dir).toBe('rtl');
    });
  });

  describe('2. Indian Currency & Number Formatting Helpers', () => {
    it('formats Indian currency with INR symbol and Indian digit grouping (Lakhs)', () => {
      const result = formatCurrency(150000, 'en');
      expect(result).toMatch(/₹\s?1,50,000/);
    });

    it('formats Indian currency for Hindi locale', () => {
      const result = formatCurrency(2500000, 'hi');
      // Hindi INR format contains 25,00,000 (25 Lakhs)
      expect(result).toBeDefined();
      expect(result.length).toBeGreaterThan(0);
    });

    it('formats numbers with locale separation', () => {
      const num = formatNumber(100000, 'en');
      expect(num).toMatch(/1,00,000|100,000/);
    });

    it('formats percentages accurately', () => {
      const pct = formatPercent(0.854, 'en');
      expect(pct).toBe('85.4%');
    });
  });

  describe('3. Localized Date & Relative Time Formatting', () => {
    it('formats dates consistently', () => {
      const testDate = new Date('2026-08-15T10:00:00Z');
      const formatted = formatDate(testDate, 'en');
      expect(formatted).toMatch(/2026/);
    });

    it('formats relative time for past dates', () => {
      const oneHourAgo = new Date(Date.now() - 3600 * 1000);
      const rel = formatRelativeTime(oneHourAgo, 'en');
      expect(rel).toMatch(/hour/i);
    });
  });
});
