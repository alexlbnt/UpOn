import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, getSchemaPath, type OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import { problemDetailsSchema } from '@upon/contracts';
import { cleanupOpenApiDoc, createZodDto } from 'nestjs-zod';

import { API_VERSION } from './infra/config/version.js';

class ProblemDetailsDto extends createZodDto(problemDetailsSchema) {}

/**
 * Documento OpenAPI 3.1, gerado dos schemas de `@upon/contracts`. O Orval lê este documento, então
 * os nomes daqui viram nomes de hooks e tipos em `@upon/api-client`.
 */
export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setOpenAPIVersion('3.1.0')
    .setTitle('UPON API')
    .setVersion(API_VERSION)
    // Vale para toda rota; as `@Public()` declaram que não precisam.
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .addGlobalResponse({
      status: 'default',
      description: 'Erro (Problem Details, RFC 9457)',
      content: {
        'application/problem+json': { schema: { $ref: getSchemaPath(ProblemDetailsDto.Output) } },
      },
    })
    .build();
  const document = SwaggerModule.createDocument(app, config, {
    extraModels: [ProblemDetailsDto.Output],
    // `HealthController.live` → `health_live` → `useHealthLive`.
    operationIdFactory: (controller, method) => {
      const name = controller.replace(/Controller$/, '');
      return `${name.charAt(0).toLowerCase()}${name.slice(1)}_${method}`;
    },
  });
  return normalizeOpenApiDocument(cleanupOpenApiDoc(document));
}

const REF_PREFIX = '#/components/schemas/';
const OUTPUT_SUFFIX = '_Output';

/**
 * Deixa o documento estável e com nomes limpos: rotas e schemas em ordem alfabética (a ordem dos
 * módulos não importa) e sem o sufixo `_Output` do nestjs-zod, que só fica quando o mesmo schema
 * também é usado como entrada.
 */
export function normalizeOpenApiDocument(document: OpenAPIObject): OpenAPIObject {
  assertUniqueOperationIds(document);
  const schemas = document.components?.schemas ?? {};
  const rename = (name: string) => {
    const base = name.endsWith(OUTPUT_SUFFIX) ? name.slice(0, -OUTPUT_SUFFIX.length) : name;
    return base in schemas ? name : base;
  };
  const renameRefs = (key: string, value: unknown): unknown =>
    key === '$ref' && typeof value === 'string' && value.startsWith(REF_PREFIX)
      ? REF_PREFIX + rename(value.slice(REF_PREFIX.length))
      : value;

  const sorted: OpenAPIObject = {
    ...document,
    paths: sortKeys(document.paths),
    components: {
      ...document.components,
      schemas: sortKeys(
        Object.fromEntries(Object.entries(schemas).map(([name, schema]) => [rename(name), schema])),
      ),
    },
  };
  return JSON.parse(JSON.stringify(sorted, renameRefs)) as OpenAPIObject;
}

/** Comparação por código, e não por `localeCompare`: o resultado não depende do idioma da máquina. */
const sortKeys = <T>(record: Record<string, T>): Record<string, T> =>
  Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : 1)));

/** Ids repetidos fariam um hook sobrescrever o outro. */
function assertUniqueOperationIds(document: OpenAPIObject): void {
  const seen = new Set<string>();
  for (const path of Object.values(document.paths)) {
    for (const operation of Object.values(path) as { operationId?: string }[]) {
      const id = operation.operationId;
      if (!id) continue;
      if (seen.has(id)) throw new Error(`operationId repetido no OpenAPI: ${id}`);
      seen.add(id);
    }
  }
}
