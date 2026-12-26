import assert from 'node:assert/strict';
import test from 'node:test';
import { bookingLink, whatsappLink } from './contact.mjs';

test('WhatsApp links keep every character of the message', () => {
  const text = 'Sari & Budi\n100% #1?';
  assert.equal(new URL(whatsappLink(text)).searchParams.get('text'), text);
  assert.equal(new URL(bookingLink('Weddings')).searchParams.get('text'), 'Hi Adip, I’d like to book a photo shoot. Category: Weddings');
  assert.equal(new URL(bookingLink()).searchParams.get('text'), 'Hi Adip, I’d like to book a photo shoot.');
});
