import { phoneHref } from '../../data/phone';

export default function ContactPhone({ phone, name }: { phone: string; name: string }) {
  const href = phoneHref(phone);
  const digits = phone.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  const display = local.length === 10 ? `+91 ${local.slice(0, 5)} ${local.slice(5)}` : phone;
  return href
    ? <a className="ct-phone" href={href} aria-label={`Call ${name} at ${display}`}>{display}</a>
    : <span>{display}</span>;
}
