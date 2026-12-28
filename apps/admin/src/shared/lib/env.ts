import { resolveApiUrl } from './api-url';

export const env = {
  apiUrl: resolveApiUrl(import.meta.env.VITE_API_URL),
  appVersion: __APP_VERSION__,
};
