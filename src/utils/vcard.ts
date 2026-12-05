import { formatMemberCode } from './memberCode';

export interface VCardContact {
  memberCode?: string | null;
  fullName: string;
  mobile?: string;
  mobileAreaCode?: string | null;
  altMobile?: string | null;
  altMobileAreaCode?: string | null;
  email?: string | null;
  jobDescription?: string | null;
  village?: string | null;
  taluk?: string | null;
  district?: string | null;
  state?: string | null;
  country?: string | null;
}

const ORGANIZATION = 'Mutharaiyar';

// vCard reserves backslash, comma, semicolon and newline inside values.
function esc(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function cap(s?: string | null): string {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function toE164(number?: string | null, areaCode?: string | null): string {
  if (!number) return '';
  const digits = number.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  return `${(areaCode || '+91').trim()}${digits}`;
}

/** Builds a vCard 3.0 string that phone cameras recognise as "Add contact". */
export function buildVCard(c: VCardContact): string {
  const name = c.fullName.trim();
  const parts = name.split(/\s+/);
  const lastName = parts.length > 1 ? parts[parts.length - 1] : '';
  const firstName = parts.length > 1 ? parts.slice(0, -1).join(' ') : name;

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(lastName)};${esc(firstName)};;;`,
    `FN:${esc(name)}`,
    `ORG:${ORGANIZATION}`,
  ];

  if (c.jobDescription) lines.push(`TITLE:${esc(c.jobDescription)}`);

  const mobile = toE164(c.mobile, c.mobileAreaCode);
  if (mobile) lines.push(`TEL;TYPE=CELL:${mobile}`);

  const altMobile = toE164(c.altMobile, c.altMobileAreaCode);
  if (altMobile) lines.push(`TEL;TYPE=VOICE:${altMobile}`);

  if (c.email) lines.push(`EMAIL;TYPE=INTERNET:${esc(c.email)}`);

  const locality = [cap(c.village), cap(c.taluk)].filter(Boolean).join(', ');
  if (locality || c.district || c.state || c.country) {
    // ADR fields: PO box; extended; street; locality; region; postal code; country
    lines.push(
      `ADR;TYPE=HOME:;;;${esc(locality || cap(c.district))};${esc(cap(c.state))};;${esc(cap(c.country))}`
    );
  }

  if (c.memberCode) lines.push(`NOTE:${ORGANIZATION} Member ID: ${formatMemberCode(c.memberCode)}`);

  lines.push('END:VCARD');
  return lines.join('\r\n');
}
