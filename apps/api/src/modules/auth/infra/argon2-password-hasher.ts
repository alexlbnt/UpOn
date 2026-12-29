import { randomBytes } from 'node:crypto';

import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';

import { PasswordHasher } from '../application/ports.js';

/** Parâmetros recomendados pela OWASP: 19 MiB por hash cabe na memória do staging. */
const OPTIONS = { type: argon2.argon2id, memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const;

@Injectable()
export class Argon2PasswordHasher extends PasswordHasher {
  /** Hash de um valor aleatório, para a conta inexistente custar o mesmo que uma real. */
  private readonly decoy = argon2.hash(randomBytes(32), OPTIONS);

  hash(password: string): Promise<string> {
    return argon2.hash(password, OPTIONS);
  }

  async verify(hash: string | undefined, password: string): Promise<boolean> {
    const matches = await argon2.verify(hash ?? (await this.decoy), password);
    return matches && hash !== undefined;
  }
}
