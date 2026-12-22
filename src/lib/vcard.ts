import { BioSettings, SiteProfile } from '../types/database';

function escapeVCard(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function downloadVCard(settings: BioSettings, profile: SiteProfile | null): void {
  const fullName = (settings.vcard_full_name || profile?.full_name || 'Contact').trim();
  const parts = fullName.split(/\s+/);
  const lastName = parts.length > 1 ? parts[parts.length - 1] : '';
  const firstName = parts.length > 1 ? parts.slice(0, -1).join(' ') : fullName;

  const title = settings.vcard_title || profile?.typing_roles?.[0] || 'Finance & Accounting';
  const org = settings.vcard_org || '';
  const email = settings.vcard_email || profile?.email || '';
  const rawPhone = settings.vcard_phone || profile?.whatsapp || '';
  const cleanPhone = rawPhone.replace(/[^0-9+]/g, '');
  const phone = cleanPhone
    ? cleanPhone.startsWith('+')
      ? cleanPhone
      : `+${cleanPhone}`
    : '';
  const location = settings.location_override || profile?.location || '';
  const websiteUrl =
    settings.vcard_url ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const note = settings.vcard_note || '';

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCard(lastName)};${escapeVCard(firstName)};;;`,
    `FN:${escapeVCard(fullName)}`,
    title ? `TITLE:${escapeVCard(title)}` : '',
    org ? `ORG:${escapeVCard(org)}` : '',
    phone ? `TEL;TYPE=CELL,VOICE:${phone}` : '',
    email ? `EMAIL;TYPE=INTERNET,WORK:${email}` : '',
    location ? `ADR;TYPE=WORK:;;${escapeVCard(location)};;;;` : '',
    websiteUrl ? `URL:${websiteUrl}` : '',
    profile?.linkedin_url ? `X-SOCIALPROFILE;TYPE=linkedin:${profile.linkedin_url}` : '',
    note ? `NOTE:${escapeVCard(note)}` : '',
    'END:VCARD',
  ].filter(Boolean);

  const vcfContent = lines.join('\r\n');
  const blob = new Blob([vcfContent], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const safeFilename =
    fullName
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'Contact';

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeFilename}.vcf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
