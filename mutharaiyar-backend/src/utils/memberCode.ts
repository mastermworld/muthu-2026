import { randomInt } from 'crypto';

// No 0/O, 1/I or L: they are easily misread on a printed card or over the phone.
export const MEMBER_CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const MEMBER_CODE_LENGTH = 7;

const MEMBER_CODE_PATTERN = /^[2-9A-HJKMNP-Z]{7}$/;

/** Random, unpredictable member code, e.g. "K7M4QX9". Uniqueness is enforced by the DB index. */
export function generateMemberCode(): string {
  let code = '';
  for (let i = 0; i < MEMBER_CODE_LENGTH; i++) {
    code += MEMBER_CODE_ALPHABET[randomInt(MEMBER_CODE_ALPHABET.length)];
  }
  return code;
}

/** Uppercase and strip spaces/dashes so "k7m-4qx9" matches "K7M4QX9". */
export function normalizeMemberCode(input: string): string {
  return input.toUpperCase().replace(/[\s-]/g, '');
}

export function isMemberCode(input: string): boolean {
  return MEMBER_CODE_PATTERN.test(normalizeMemberCode(input));
}
