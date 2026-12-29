import { describe, expect, it } from 'vitest';

import { lockoutSeconds } from './lockout-policy.js';

describe('lockoutSeconds', () => {
  it.each([
    [1, 0],
    [4, 0],
    [5, 60],
    [6, 120],
    [7, 240],
    [10, 1920],
    [11, 3600],
    [5000, 3600],
  ])('na tentativa %i sem acerto, bloqueia por %i s', (attempt, expected) => {
    expect(lockoutSeconds(attempt)).toBe(expected);
  });
});
