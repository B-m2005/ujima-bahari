/** Normalises Kenyan numbers (07.., 01.., 7.., +2547..) to +254XXXXXXXXX. */
export function normalizeKenyanPhone(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const digits = value.replace(/[\s\-()]/g, '');
  if (/^\+254[17]\d{8}$/.test(digits)) return digits;
  if (/^254[17]\d{8}$/.test(digits)) return `+${digits}`;
  if (/^0[17]\d{8}$/.test(digits)) return `+254${digits.slice(1)}`;
  if (/^[17]\d{8}$/.test(digits)) return `+254${digits}`;
  return value;
}
export const KENYAN_PHONE_REGEX = /^\+254[17]\d{8}$/;
