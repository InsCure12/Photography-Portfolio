import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const DAY = 24 * 60 * 60 * 1000;
export const SESSION_DAYS = 30;

const sha = (text) => createHash('sha256').update(text).digest();
const sign = (expires, password) => createHmac('sha256', password).update(expires).digest('hex');

export const samePassword = (given, password) => timingSafeEqual(sha(given), sha(password));

// Signed with the password itself, so changing the password signs every device out.
export function createSession(password, now = Date.now()) {
  const expires = String(now + SESSION_DAYS * DAY);
  return `${expires}.${sign(expires, password)}`;
}

export function validSession(session, password, now = Date.now()) {
  const [expires, signature] = session?.split('.') ?? [];
  if (!expires || !signature) return false;
  return timingSafeEqual(sha(signature), sha(sign(expires, password))) && Number(expires) > now;
}
