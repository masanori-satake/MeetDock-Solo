import * as assert from 'assert';
import {
  addZonedDays,
  createDateInTimeZone,
  getDaysInMonth,
  getZonedDateParts,
  normalizeTimeZone,
} from '../dateTime';

suite('DateTime Test Suite', () => {
  suite('normalizeTimeZone', () => {
    test('returns undefined for undefined and empty strings', () => {
      assert.strictEqual(normalizeTimeZone(undefined), undefined);
      assert.strictEqual(normalizeTimeZone(''), undefined);
      assert.strictEqual(normalizeTimeZone('   '), undefined);
    });

    test('returns valid IANA time zone names', () => {
      assert.strictEqual(normalizeTimeZone('Asia/Tokyo'), 'Asia/Tokyo');
      assert.strictEqual(normalizeTimeZone('  America/New_York  '), 'America/New_York');
    });

    test('normalizes known aliases and offsets', () => {
      assert.strictEqual(normalizeTimeZone('UTC'), '+00:00');
      assert.strictEqual(normalizeTimeZone('JST'), '+09:00');
      assert.strictEqual(normalizeTimeZone('+9'), '+09:00');
      assert.strictEqual(normalizeTimeZone('UTC-05:30'), '-05:30');
    });

    test('returns undefined for invalid time zone names and offsets', () => {
      assert.strictEqual(normalizeTimeZone('Invalid/Zone'), undefined);
      assert.strictEqual(normalizeTimeZone('NotATimeZone'), undefined);
      assert.strictEqual(normalizeTimeZone('+25:00'), undefined);
      assert.strictEqual(normalizeTimeZone('+09:99'), undefined);
    });
  });

  suite('getDaysInMonth', () => {
    test('returns 29 for February in leap years', () => {
      assert.strictEqual(getDaysInMonth(2024, 1), 29);
      assert.strictEqual(getDaysInMonth(2000, 1), 29);
    });

    test('returns 28 for February in common years', () => {
      assert.strictEqual(getDaysInMonth(2023, 1), 28);
      assert.strictEqual(getDaysInMonth(1900, 1), 28);
    });

    test('returns 31 and 30 for corresponding months', () => {
      assert.strictEqual(getDaysInMonth(2025, 0), 31); // January
      assert.strictEqual(getDaysInMonth(2025, 2), 31); // March
      assert.strictEqual(getDaysInMonth(2025, 3), 30); // April
      assert.strictEqual(getDaysInMonth(2025, 5), 30); // June
      assert.strictEqual(getDaysInMonth(2025, 11), 31); // December
    });
  });

  suite('createDateInTimeZone and getZonedDateParts round-trip', () => {
    test('round-trips date parts in Asia/Tokyo', () => {
      const date = createDateInTimeZone(2026, 2, 15, 9, 30, 45, 123, 'Asia/Tokyo');
      const parts = getZonedDateParts(date, 'Asia/Tokyo');

      assert.strictEqual(parts.year, 2026);
      assert.strictEqual(parts.month, 2);
      assert.strictEqual(parts.day, 15);
      assert.strictEqual(parts.hour, 9);
      assert.strictEqual(parts.minute, 30);
      assert.strictEqual(parts.second, 45);
      assert.strictEqual(parts.millisecond, 123);
      assert.strictEqual(parts.dayOfWeek, 0); // Sunday
      // 09:30:45.123 JST equals 00:30:45.123 UTC
      assert.strictEqual(date.toISOString(), '2026-03-15T00:30:45.123Z');
    });

    test('round-trips date parts in UTC', () => {
      const date = createDateInTimeZone(2026, 11, 31, 23, 59, 59, 500, 'UTC');
      const parts = getZonedDateParts(date, 'UTC');

      assert.strictEqual(parts.year, 2026);
      assert.strictEqual(parts.month, 11);
      assert.strictEqual(parts.day, 31);
      assert.strictEqual(parts.hour, 23);
      assert.strictEqual(parts.minute, 59);
      assert.strictEqual(parts.second, 59);
      assert.strictEqual(parts.millisecond, 500);
      assert.strictEqual(parts.dayOfWeek, 4); // Thursday
      assert.strictEqual(date.toISOString(), '2026-12-31T23:59:59.500Z');
    });
  });

  suite('addZonedDays', () => {
    test('handles month rollover', () => {
      const base = createDateInTimeZone(2026, 0, 31, 10, 15, 0, 0, 'Asia/Tokyo');
      const next = addZonedDays(base, 1, 'Asia/Tokyo');
      const parts = getZonedDateParts(next, 'Asia/Tokyo');

      assert.strictEqual(parts.year, 2026);
      assert.strictEqual(parts.month, 1);
      assert.strictEqual(parts.day, 1);
      assert.strictEqual(parts.hour, 10);
      assert.strictEqual(parts.minute, 15);
    });

    test('handles year rollover', () => {
      const base = createDateInTimeZone(2026, 11, 31, 23, 0, 0, 0, 'Asia/Tokyo');
      const next = addZonedDays(base, 1, 'Asia/Tokyo');
      const parts = getZonedDateParts(next, 'Asia/Tokyo');

      assert.strictEqual(parts.year, 2027);
      assert.strictEqual(parts.month, 0);
      assert.strictEqual(parts.day, 1);
      assert.strictEqual(parts.hour, 23);
      assert.strictEqual(parts.minute, 0);
    });

    test('handles negative days', () => {
      const base = createDateInTimeZone(2026, 0, 1, 8, 30, 0, 0, 'UTC');
      const prev = addZonedDays(base, -1, 'UTC');
      const parts = getZonedDateParts(prev, 'UTC');

      assert.strictEqual(parts.year, 2025);
      assert.strictEqual(parts.month, 11);
      assert.strictEqual(parts.day, 31);
      assert.strictEqual(parts.hour, 8);
      assert.strictEqual(parts.minute, 30);
    });
  });
});
