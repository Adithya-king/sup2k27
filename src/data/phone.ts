/** Build a dialer link for Indian numbers and explicitly international numbers. */
export function phoneHref(phone: string): string | undefined {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `tel:+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `tel:+${digits}`;
  if (phone.trim().startsWith('+') && digits.length >= 8 && digits.length <= 15) return `tel:+${digits}`;
  return undefined;
}
