// Admin usernames. Supabase Auth signs in with an email, so a username such as "HKMSSH" is
// sent as "hkmssh@uosce.admin" (ADMIN_LOGIN_DOMAIN). A full email still works as typed.
import { ADMIN_LOGIN_DOMAIN } from '../config';

const SUFFIX = `@${ADMIN_LOGIN_DOMAIN}`;

/** What Supabase receives for what was typed in the Username box. */
export function toLoginEmail(input: string): string {
  const value = input.trim();
  if (value.includes('@')) return value;
  return `${value.toLowerCase()}${SUFFIX}`;
}

/** How a signed-in admin is shown: the username for internal addresses, else the email. */
export function toAdminName(email: string | null | undefined): string {
  if (!email) return '';
  return email.toLowerCase().endsWith(SUFFIX)
    ? email.slice(0, -SUFFIX.length).toUpperCase()
    : email;
}
