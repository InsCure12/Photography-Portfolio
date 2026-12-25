'use client';

import { useState, type FormEvent } from 'react';
import { sessionTypes, site } from '@/lib/site';

export default function BookingForm() {
  const [status, setStatus] = useState('');

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const lines = [`Hi Adip, I'm ${data.get('name')}.`, `Session: ${data.get('session')}`];
    if (data.get('date')) lines.push(`Preferred date: ${data.get('date')}`);
    lines.push('', String(data.get('message')));
    const text = encodeURIComponent(lines.join('\r\n'));

    if (site.whatsapp) {
      window.open(`https://wa.me/${site.whatsapp}?text=${text}`, '_blank', 'noopener');
    } else {
      const subject = encodeURIComponent(`Booking: ${data.get('session')}`);
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${text}`;
    }
    const app = site.whatsapp ? 'WhatsApp' : 'Your email app';
    setStatus(
      `${app} opens with your message filled in. Press send there to finish. If nothing opened, write to ${site.email}.`,
    );
  }

  return (
    <form onSubmit={onSubmit} action={`mailto:${site.email}`} method="post" encType="text/plain">
      <div className="field">
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" type="text" autoComplete="name" required />
      </div>
      <div className="field-pair">
        <div className="field">
          <label htmlFor="session">Session type</label>
          <select id="session" name="session" defaultValue="" required>
            <option value="">Choose one</option>
            {sessionTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="date">Preferred date (optional)</label>
          <input id="date" name="date" type="date" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">About the shoot</label>
        <textarea id="message" name="message" rows={4} placeholder="Location, number of people, any inspiration" required />
      </div>
      <button type="submit" className="button">{site.whatsapp ? 'Send on WhatsApp' : 'Send by email'}</button>
      <p className="form-status" role="status">{status}</p>
    </form>
  );
}
