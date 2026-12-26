'use client';

import { WHATSAPP, whatsappLink } from '../lib/contact.mjs';

export default function ContactForm() {
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const session = f.get('session').trim();
    const url = whatsappLink([`Hi Adip, I’m ${f.get('name').trim()}.`, session && `Session type: ${session}`, f.get('text').trim()].filter(Boolean).join('\n\n'));
    // Some in-app browsers allow no new tab
    if (!window.open(url, '_blank')) window.location.href = url;
  }

  // Without JavaScript the browser itself opens WhatsApp with the message, because the field is called text
  return (
    <form className="contact-form" action={`https://wa.me/${WHATSAPP}`} onSubmit={submit}>
      <div className="form-row">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" autoComplete="name" required />
      </div>
      <div className="form-row">
        <label htmlFor="session">Session type</label>
        <input id="session" name="session" type="text" placeholder="Wedding, portrait, product or event" />
      </div>
      <div className="form-row">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="text" rows={5} placeholder="Date, place and what you have in mind" required />
      </div>
      <button type="submit" className="btn">Continue in WhatsApp</button>
      <p className="form-note">Opens WhatsApp with your message filled in, ready to send</p>
    </form>
  );
}
