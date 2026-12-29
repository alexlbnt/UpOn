import { expect, it } from 'vitest';

import { CONSENT_VERSIONS, consentsAtSignup } from './consents.js';

const now = new Date('2026-12-28T12:00:00Z');

it('registra termos e privacidade com versão e data', () => {
  expect(consentsAtSignup({ marketing: false }, now)).toEqual([
    { type: 'TERMS', version: CONSENT_VERSIONS.TERMS, acceptedAt: now },
    { type: 'PRIVACY', version: CONSENT_VERSIONS.PRIVACY, acceptedAt: now },
  ]);
});

it('marketing só entra com aceite explícito', () => {
  const types = consentsAtSignup({ marketing: true }, now).map(({ type }) => type);
  expect(types).toEqual(['TERMS', 'PRIVACY', 'MARKETING']);
});
