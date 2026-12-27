import {
  ConflictException,
  HttpException,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { problemDetailsSchema } from '@upon/contracts';
import { ZodValidationException } from 'nestjs-zod';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { toProblemDetails } from './to-problem-details.js';

describe('toProblemDetails', () => {
  it('converte erro de validação em 422 com o caminho de cada campo', () => {
    const { error } = z
      .object({ items: z.array(z.object({ name: z.string() })) })
      .safeParse({ items: [{ name: 1 }] });
    const result = toProblemDetails(new ZodValidationException(error));

    expect(result).toMatchObject({
      status: 422,
      code: 'VALIDATION_FAILED',
      errors: [{ path: 'items.0.name', code: 'invalid_type' }],
    });
    expect(problemDetailsSchema.safeParse(result).success).toBe(true);
  });

  it('mantém a mensagem de um 4xx', () => {
    expect(toProblemDetails(new ConflictException('Já existe.'))).toEqual({
      type: 'about:blank',
      title: 'Conflict',
      status: 409,
      detail: 'Já existe.',
      code: 'CONFLICT',
    });
  });

  it.each([
    [413, 'BAD_REQUEST'],
    [503, 'INTERNAL_ERROR'],
  ])('status %i sem código próprio vira %s', (status, code) => {
    expect(toProblemDetails(new HttpException('x', status))).toMatchObject({ status, code });
  });

  it.each([
    new Error('senha do banco'),
    new InternalServerErrorException('senha do banco'),
    new ServiceUnavailableException('senha do banco'),
    'senha do banco',
    null,
  ])('não expõe a mensagem interna de %s', (exception) => {
    const result = toProblemDetails(exception);
    expect(result.status).toBeGreaterThanOrEqual(500);
    expect(JSON.stringify(result)).not.toContain('senha');
  });
});
