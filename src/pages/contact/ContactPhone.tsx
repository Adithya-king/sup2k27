export default function ContactPhone({ phone, name }: { phone: string; name: string }) {
  return <a className="ct-phone" href={`tel:+91${phone}`} aria-label={`Call ${name} at +91 ${phone}`}>+91 {phone.slice(0, 5)} {phone.slice(5)}</a>;
}
