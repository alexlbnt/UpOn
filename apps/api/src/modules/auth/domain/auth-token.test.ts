import { expect, it } from 'vitest';

import { AuthTokenPurpose, issueAuthToken } from './auth-token.js';

const now = new Date('2026-12-28T12:00:00Z');

it.each([
  [AuthTokenPurpose.EMAIL_VERIFICATION, '2026-12-29T12:00:00.000Z'],
  [AuthTokenPurpose.PASSWORD_RESET, '2026-12-28T13:00:00.000Z'],
])('%s vence em %s', (purpose, expected) => {
  const { value, record } = issueAuthToken(purpose, now);
  expect(record.purpose).toBe(purpose);
  expect(record.expiresAt.toISOString()).toBe(expected);
  expect(JSON.stringify(record)).not.toContain(value);
});
