/** Fuso de exibição do UPON. No banco e na API, tudo fica em UTC. */
export const DISPLAY_TIME_ZONE = 'America/Sao_Paulo';

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: DISPLAY_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const timeFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: DISPLAY_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Texto sem fuso é recusado: o JS o leria no fuso do aparelho. */
const HAS_TIME_ZONE = /T.*(?:Z|[+-]\d{2}:\d{2})$/;

function toDate(value: string | Date): Date {
  if (typeof value === 'string' && !HAS_TIME_ZONE.test(value)) {
    throw new RangeError(`Data deve ser ISO 8601 com fuso: "${value}"`);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError(`Data inválida: "${String(value)}"`);
  return date;
}

/** Instante em UTC → `24/12/2026`, no fuso de São Paulo. */
export function formatDate(value: string | Date): string {
  return dateFormat.format(toDate(value));
}

/** Instante em UTC → `24/12/2026 14:05`, no fuso de São Paulo. */
export function formatDateTime(value: string | Date): string {
  const date = toDate(value);
  return `${dateFormat.format(date)} ${timeFormat.format(date)}`;
}
