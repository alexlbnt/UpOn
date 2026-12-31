import { createPublicKey } from 'node:crypto';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import { z } from 'zod';

import type { ApiEnv } from '../../../infra/config/env.js';
import { type AccessTokenClaims, AccessTokenVerifier } from '../application/ports.js';
import { tokenExpired, unauthenticated } from '../domain/errors.js';

const headerSchema = z.object({ header: z.object({ kid: z.string() }) });
const payloadSchema = z.object({ sub: z.uuid(), sid: z.uuid() });

/** Aceita a chave ativa e as de `JWT_PUBLIC_KEYS`, escolhidas pela `kid`. */
@Injectable()
export class JwtAccessTokenVerifier extends AccessTokenVerifier {
  private readonly publicKeys: ReadonlyMap<string, string>;
  private readonly issuer: string;

  constructor(
    private readonly jwt: JwtService,
    config: ConfigService<ApiEnv, true>,
  ) {
    super();
    this.issuer = config.get('JWT_ISSUER', { infer: true });
    const activeKey = createPublicKey(config.get('JWT_PRIVATE_KEY', { infer: true }));
    this.publicKeys = new Map([
      ...Object.entries(config.get('JWT_PUBLIC_KEYS', { infer: true })),
      [
        config.get('JWT_ACTIVE_KID', { infer: true }),
        activeKey.export({ type: 'spki', format: 'pem' }).toString(),
      ],
    ]);
  }

  async verify(token: string): Promise<AccessTokenClaims> {
    const publicKey = this.publicKeys.get(this.readKid(token) ?? '');
    if (!publicKey) throw unauthenticated();

    let payload: object;
    try {
      payload = await this.jwt.verifyAsync(token, {
        publicKey,
        algorithms: ['ES256'],
        issuer: this.issuer,
      });
    } catch (error) {
      // A assinatura é conferida antes da validade: só um token nosso chega a "vencido".
      throw error instanceof TokenExpiredError ? tokenExpired() : unauthenticated();
    }
    const claims = payloadSchema.safeParse(payload);
    if (!claims.success) throw unauthenticated();
    return { userId: claims.data.sub, sessionId: claims.data.sid };
  }

  private readKid(token: string): string | undefined {
    try {
      return headerSchema.safeParse(this.jwt.decode(token, { complete: true })).data?.header.kid;
    } catch {
      return undefined;
    }
  }
}
