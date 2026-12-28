# @upon/mobile

App do UPON para consumidor e lojista (ADR-007): Expo SDK 58, Expo Router, NativeWind 4 e TanStack Query.

## Rodar no celular

Precisa do Expo Go **com o SDK 58**, do celular e do computador na mesma rede e dos pacotes compilados (`pnpm build`, uma vez).

```bash
pnpm --filter @upon/api dev      # terminal 1
pnpm --filter @upon/mobile dev   # terminal 2: leia o QR code (Android: no Expo Go; iOS: na câmera)
```

O app chama a API no IP do computador que roda o Metro, na porta 3000. Se aparecer "Não foi possível falar com a API", abra no navegador do celular o endereço mostrado na tela, seguido de `/v1/health/live`. Se não abrir, libere o Node no firewall do Windows (portas 3000 e 8081, no perfil da sua rede). O modo `--tunnel` só expõe o Metro: nele, defina `EXPO_PUBLIC_API_URL`.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `app/` | Só rotas e layouts. Grupos `(public)`, `(auth)`, `(consumer)/(tabs)` e `(merchant)` |
| `src/features/` | Telas, componentes e hooks por área |
| `src/shared/ui/` | Componentes base |
| `src/shared/lib/` | Ambiente, API, TanStack Query e Sentry |
| `src/session/` | **Stub**: sempre visitante, até a S1 |

`Stack.Protected` só decide o que aparece. Quem autoriza é a API.

## Ambientes

Variáveis em `.env` nesta pasta (modelo em `.env.example`); o `.env` da raiz não é lido. `APP_VARIANT` escolhe nome, bundle id e scheme. Fora de `development`, `EXPO_PUBLIC_API_URL` é obrigatória, e o build falha sem ela.

| Variante | Nome | Bundle id (provisório) |
|---|---|---|
| `development` | UPON (dev) | `br.com.upon.app.dev` |
| `preview` | UPON (preview) | `br.com.upon.app.preview` |
| `production` | UPON | `br.com.upon.app` |

O Sentry fica desligado em dev e sem DSN.

## Builds e updates (EAS)

Perfis em `eas.json`, cada um com o canal de mesmo nome. Setup e comandos em [`docs/OPERACAO.md`](../../docs/OPERACAO.md).

| Perfil | Para quê |
|---|---|
| `development` | Dev build, no lugar do Expo Go: depois de instalado, rode `pnpm --filter @upon/mobile dev:client` |
| `preview` | APK interno, ligado à API de staging. Recebe um update a cada merge na `main` |
| `production` | Lojas (ainda sem uso) |

O `runtimeVersion` é o fingerprint da parte nativa. Mudou dependência ou config nativa? Os updates novos não chegam aos builds antigos: gere outro build.

## Dependências (pnpm e monorepo)

- Instale sempre com `pnpm exec expo install <pacote>` nesta pasta. Confira com `pnpm --filter @upon/mobile run doctor`.
- `react` no `api-client` e no app tem que ser **a mesma versão exata**. Duas cópias quebram os hooks.
- O pnpm isolado só enxerga o que está declarado. Por isso `react-native-css-interop` (usado pelo NativeWind) e `@react-native/metro-config` aparecem no `package.json`, mesmo sem import direto. Mantenha o primeiro na versão que o NativeWind pede e o segundo na do React Native.
- Não defina `watchFolders` nem `nodeModulesPaths` no Metro: a config do Expo já trata o monorepo.
- O aviso do Metro sobre `expo-router/build/global-state/router-store` no `exports` vem do Sentry e não impede o bundle.
