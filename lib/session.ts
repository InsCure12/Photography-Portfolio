import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const DAY = 24 * 60 * 60 * 1000;
export const SESSION_DAYS = 30;

const sha = (text: string) => createHash('sha256').update(text).digest();
const sign = (expires: string, password: string) => createHmac('sha256', password).update(expires).digest('hex');

export const samePassword = (given: string, password: string) => timingSafeEqual(sha(given), sha(password));

// Signed with the password itself, so changing the password signs every device out.
export function createSession(password: string, now = Date.now()) {
  const expires = String(now + SESSION_DAYS * DAY);
  return `${expires}.${sign(expires, password)}`;
}

export function validSession(session: string | undefined, password: string, now = Date.now()) {
  const [expires, signature] = session?.split('.') ?? [];
  if (!expires || !signature) return false;
  return timingSafeEqual(sha(signature), sha(sign(expires, password))) && Number(expires) > now;
}
