/** "K7M4QX9" → "K7M-4QX9" for easier reading on cards; search accepts either form. */
export function formatMemberCode(code?: string | null): string {
  if (!code) return '';
  return code.length === 7 ? `${code.slice(0, 3)}-${code.slice(3)}` : code;
}
