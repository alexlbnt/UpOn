import type { ExpoConfig } from 'expo/config';

import pkg from './package.json';

/** Uma variante por ambiente: as três podem ficar instaladas no mesmo aparelho. */
const variants = {
  development: { name: 'UPON (dev)', idSuffix: '.dev', scheme: 'upon-dev' },
  preview: { name: 'UPON (preview)', idSuffix: '.preview', scheme: 'upon-preview' },
  production: { name: 'UPON', idSuffix: '', scheme: 'upon' },
} as const;

/** PROVISÓRIO até a marca ser definida (D13). Depois de publicado nas lojas, não muda mais. */
const BASE_ID = 'br.com.upon.app';

/**
 * Id do projeto no EAS (não é segredo). Vazio até o `eas init`, que mostra o valor: docs/OPERACAO.md.
 * Sem ele, `eas build` e `eas update` não funcionam.
 */
const EAS_PROJECT_ID: string = '';

function readVariant(): keyof typeof variants {
  const value = process.env.APP_VARIANT || 'development';
  if (!Object.hasOwn(variants, value)) {
    throw new Error(`APP_VARIANT inválida: "${value}". Use ${Object.keys(variants).join(', ')}.`);
  }
  return value as keyof typeof variants;
}

const variant = readVariant();
// Em dev o app descobre a API sozinho. Fora dele, faltar a URL tem que quebrar o build, não o app.
if (variant !== 'development' && !process.env.EXPO_PUBLIC_API_URL) {
  throw new Error(`Defina EXPO_PUBLIC_API_URL para a variante "${variant}".`);
}

const { name, idSuffix, scheme } = variants[variant];
const appId = `${BASE_ID}${idSuffix}`;

const config: ExpoConfig = {
  name,
  slug: 'upon',
  version: pkg.version,
  scheme,
  orientation: 'portrait',
  // Só existe tema claro por enquanto (design-tokens).
  userInterfaceStyle: 'light',
  platforms: ['ios', 'android'],
  ios: { bundleIdentifier: appId },
  android: { package: appId },
  plugins: ['expo-router'],
  experiments: { typedRoutes: true },
  // Um update só chega a builds com a mesma parte nativa. O fingerprint muda sozinho quando uma
  // dependência ou config nativa muda; aí é preciso um build novo.
  runtimeVersion: { policy: 'fingerprint' },
  ...(EAS_PROJECT_ID && { updates: { url: `https://u.expo.dev/${EAS_PROJECT_ID}` } }),
  extra: { variant, ...(EAS_PROJECT_ID && { eas: { projectId: EAS_PROJECT_ID } }) },
};

export default config;
