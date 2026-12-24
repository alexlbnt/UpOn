import { describe, expect, it } from 'vitest';

import { ErrorCode } from './error-codes.js';
import { problemDetailsSchema } from './problem-details.js';

const notFound = {
  type: 'about:blank',
  title: 'Not Found',
  status: 404,
  code: ErrorCode.NOT_FOUND,
};

describe('problemDetailsSchema', () => {
  it('aceita um erro sem detail nem errors', () => {
    expect(problemDetailsSchema.parse(notFound)).toEqual(notFound);
  });

  it('aceita um 422 com os erros por campo', () => {
    const problem = {
      type: 'about:blank',
      title: 'Unprocessable Content',
      status: 422,
      detail: 'Há campos inválidos.',
      code: ErrorCode.VALIDATION_FAILED,
      errors: [{ path: 'address.cep', code: 'invalid_format', message: 'CEP inválido' }],
    };
    expect(problemDetailsSchema.parse(problem)).toEqual(problem);
  });

  it('recusa code fora do catálogo e status que não é de erro', () => {
    expect(problemDetailsSchema.safeParse({ ...notFound, code: 'OOPS' }).success).toBe(false);
    expect(problemDetailsSchema.safeParse({ ...notFound, status: 200 }).success).toBe(false);
  });
});
