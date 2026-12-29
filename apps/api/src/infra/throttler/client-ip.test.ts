import { expect, it } from 'vitest';

import { clientIp } from './client-ip.js';

const request = (realIp?: string) => ({ ip: '10.0.0.1', headers: { 'x-real-ip': realIp } });

it('ignora o X-Real-IP sem proxy confiável', () => {
  expect(clientIp(request('203.0.113.7'), false)).toBe('10.0.0.1');
});

it('atrás do proxy, usa o X-Real-IP', () => {
  expect(clientIp(request('203.0.113.7'), true)).toBe('203.0.113.7');
});

it.each([undefined, '', 'qualquer-coisa'])('volta ao IP da conexão com X-Real-IP %j', (realIp) => {
  expect(clientIp(request(realIp), true)).toBe('10.0.0.1');
});

it('agrupa IPv6 pela rede /64', () => {
  const [a, b, other] = ['2001:db8:1:2::1', '2001:db8:1:2:ffff::9', '2001:db8:1:3::1'].map((ip) =>
    clientIp(request(ip), true),
  );
  expect(a).toBe(b);
  expect(a).not.toBe(other);
});
