import { ConsentType } from '@upon/contracts';

/**
 * Versão vigente de cada texto (RF13). Os textos legais ainda não existem: trocar estes valores
 * quando forem publicados e a cada revisão.
 */
export const CONSENT_VERSIONS: Record<ConsentType, string> = {
  TERMS: '2026-12-provisoria',
  PRIVACY: '2026-12-provisoria',
  MARKETING: '2026-12-provisoria',
};

export interface ConsentRecord {
  type: ConsentType;
  version: string;
  acceptedAt: Date;
}

/** O contrato já exige o aceite dos termos e da privacidade; marketing é opcional. */
export function consentsAtSignup(
  { marketing }: { marketing: boolean },
  now: Date,
): ConsentRecord[] {
  const types: ConsentType[] = [ConsentType.TERMS, ConsentType.PRIVACY];
  if (marketing) types.push(ConsentType.MARKETING);
  return types.map((type) => ({ type, version: CONSENT_VERSIONS[type], acceptedAt: now }));
}
