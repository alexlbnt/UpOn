import { colors, fontSize, fontWeight, radius, spacing } from './tokens.js';

const px = (value: number) => `${value}px`;

function mapValues<K extends string, V, R>(record: Record<K, V>, map: (value: V) => R) {
  return Object.fromEntries(
    Object.entries<V>(record).map(([key, value]) => [key, map(value)]),
  ) as Record<K, R>;
}

/** Preset no formato do Tailwind 3, consumido pelo NativeWind 4 no app. */
const preset = {
  theme: {
    extend: {
      colors: { ...colors },
      spacing: mapValues(spacing, px),
      borderRadius: mapValues(radius, px),
      fontSize: mapValues(fontSize, ({ size, lineHeight }): [string, { lineHeight: string }] => [
        px(size),
        { lineHeight: px(lineHeight) },
      ]),
      fontWeight: { ...fontWeight },
    },
  },
};

export default preset;
