import { ttlToMs } from './auth.service';

describe('ttlToMs', () => {
  it('parses minutes, hours and days', () => {
    expect(ttlToMs('15m')).toBe(15 * 60 * 1000);
    expect(ttlToMs('12h')).toBe(12 * 60 * 60 * 1000);
    expect(ttlToMs('7d')).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it('falls back to 7 days for invalid input', () => {
    expect(ttlToMs('weird')).toBe(7 * 24 * 60 * 60 * 1000);
  });
});
