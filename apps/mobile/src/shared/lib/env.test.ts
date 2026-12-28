import { resolveApiUrl } from './env';

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { hostUri: 'localhost:8081' } },
}));

describe('resolveApiUrl', () => {
  it('prefere a URL configurada', () => {
    expect(
      resolveApiUrl({ configured: 'https://api.example.com', hostUri: '192.168.0.10:8081' }),
    ).toBe('https://api.example.com');
  });

  it('em dev, usa o computador que roda o Metro', () => {
    expect(resolveApiUrl({ configured: '', hostUri: '192.168.0.10:8081' })).toBe(
      'http://192.168.0.10:3000',
    );
  });

  it('falha quando não há de onde tirar a URL', () => {
    expect(() => resolveApiUrl({ configured: undefined, hostUri: undefined })).toThrow(
      'EXPO_PUBLIC_API_URL',
    );
  });
});
