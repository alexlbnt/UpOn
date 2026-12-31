import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';

export const IS_PUBLIC = 'upon:is-public';

/**
 * Abre a rota, ou o controller inteiro, para quem não tem token. Toda rota aberta também entra na
 * lista de `test/app.e2e.test.ts`.
 */
export const Public = () => applyDecorators(SetMetadata(IS_PUBLIC, true), ApiSecurity({}));
