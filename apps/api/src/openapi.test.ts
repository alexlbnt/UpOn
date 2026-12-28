import type { OpenAPIObject } from '@nestjs/swagger';
import { describe, expect, it } from 'vitest';

import { createOpenApiDocument } from './openapi.js';
import { normalizeOpenApiDocument } from './swagger.js';

const problemRef = {
  'application/problem+json': { schema: { $ref: '#/components/schemas/ProblemDetails' } },
};

describe('createOpenApiDocument', () => {
  it('sai igual em duas gerações, sem banco nem servidor', async () => {
    const [first, second] = [await createOpenApiDocument(), await createOpenApiDocument()];
    expect(JSON.stringify(first)).toBe(JSON.stringify(second));
    expect(first.openapi).toBe('3.1.0');
  });

  it('usa nomes limpos em rotas e schemas', async () => {
    const doc = await createOpenApiDocument();
    expect(doc.paths['/v1/health/live']?.get?.operationId).toBe('health_live');
    expect(Object.keys(doc.components?.schemas ?? {})).toEqual(
      expect.arrayContaining(['ErrorCode', 'HealthResponse', 'HealthStatus', 'ProblemDetails']),
    );
    expect(JSON.stringify(doc)).not.toContain('_Output');
  });

  it('declara Problem Details como erro padrão de toda rota', async () => {
    const doc = await createOpenApiDocument();
    for (const path of Object.values(doc.paths)) {
      for (const operation of Object.values(path) as { responses: Record<string, unknown> }[]) {
        expect(operation.responses.default).toMatchObject({ content: problemRef });
      }
    }
  });
});

describe('normalizeOpenApiDocument', () => {
  const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
  const base: OpenAPIObject = { openapi: '3.1.0', info: { title: 't', version: '1' }, paths: {} };

  it('ordena rotas e schemas', () => {
    const doc = normalizeOpenApiDocument({
      ...base,
      paths: { '/b': {}, '/a': {} },
      components: { schemas: { B: {}, A_Output: {} } },
    });
    expect(Object.keys(doc.paths)).toEqual(['/a', '/b']);
    expect(Object.keys(doc.components?.schemas ?? {})).toEqual(['A', 'B']);
  });

  it('mantém o sufixo quando entrada e saída têm schemas próprios', () => {
    const doc = normalizeOpenApiDocument({
      ...base,
      components: {
        schemas: {
          Offer: {},
          Offer_Output: {},
          Page_Output: { properties: { item: ref('Offer_Output'), next: ref('Page_Output') } },
        },
      },
    });
    expect(doc.components?.schemas).toEqual({
      Offer: {},
      Offer_Output: {},
      Page: { properties: { item: ref('Offer_Output'), next: ref('Page') } },
    });
  });

  it('recusa operationId repetido', () => {
    const operation = { operationId: 'offers_list', responses: {} };
    expect(() =>
      normalizeOpenApiDocument({
        ...base,
        paths: { '/a': { get: operation }, '/b': { get: operation } },
      }),
    ).toThrow('offers_list');
  });
});
