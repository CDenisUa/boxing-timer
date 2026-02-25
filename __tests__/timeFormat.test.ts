// Utils
import { formatSecondsToClock } from '../src/utils/timeFormat';

describe('formatSecondsToClock', () => {
  it('formats full minutes and seconds', () => {
    expect(formatSecondsToClock(185)).toBe('03:05');
  });

  it('guards invalid values', () => {
    expect(formatSecondsToClock(Number.NaN)).toBe('00:00');
    expect(formatSecondsToClock(-7)).toBe('00:00');
  });

  it('floors float values', () => {
    expect(formatSecondsToClock(9.9)).toBe('00:09');
  });
});
