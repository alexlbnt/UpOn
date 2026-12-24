import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import * as contracts from './index.js';

const schemas = Object.entries<unknown>(contracts).flatMap(
  ([name, value]): [string, z.ZodType][] => (value instanceof z.ZodType ? [[name, value]] : []),
);

/** OpenAPI 3.1 usa JSON Schema 2020-12; o Zod lança erro no que não é representável. */
describe('compatibilidade com OpenAPI 3.1', () => {
  it('encontra os schemas exportados', () => {
    expect(schemas.map(([name]) => name)).toEqual(
      expect.arrayContaining(['problemDetailsSchema', 'healthResponseSchema', 'offerStatusSchema']),
    );
  });

  it.each(schemas)('%s vira JSON Schema 2020-12', (_name, schema) => {
    for (const io of ['input', 'output'] as const) {
      expect(() => z.toJSONSchema(schema, { target: 'draft-2020-12', io })).not.toThrow();
    }
  });
});
