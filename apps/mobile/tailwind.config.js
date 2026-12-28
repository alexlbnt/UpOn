/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [
    require('nativewind/preset'),
    // Pacote ESM: o preset vem no `default`.
    require('@upon/design-tokens/tailwind-preset').default,
  ],
};
