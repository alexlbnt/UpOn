import { isIP } from 'node:net';

import { normalizeIp } from '@nestjs/throttler';

interface IncomingRequest {
  ip: string;
  headers: Record<string, string | string[] | undefined>;
}

/**
 * Endereço usado no rate limit. IPv6 conta por rede /64, que é o que um cliente recebe.
 *
 * Atrás de um proxy, `ip` seria o do proxy, igual para todos. O `X-Real-IP` só vale com
 * `trustProxy`, porque sem um proxy que o sobrescreva qualquer cliente poderia inventá-lo.
 */
export function clientIp({ ip, headers }: IncomingRequest, trustProxy: boolean): string {
  const realIp = headers['x-real-ip'];
  const trusted = trustProxy && typeof realIp === 'string' && isIP(realIp) !== 0;
  return normalizeIp(trusted ? realIp : ip);
}
