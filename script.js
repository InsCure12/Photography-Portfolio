document.documentElement.classList.add('js');

/* Mobile menu */
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('primary-nav');

function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
}

toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
    }
});

/* Gallery filter */
const list = document.querySelector('.shots');
const shots = [...list.querySelectorAll('.shot')];
const filters = document.querySelector('.filters');
filters.hidden = false;

filters.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const category = button.dataset.filter;
    filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    shots.forEach((shot) => { shot.hidden = category !== 'all' && shot.dataset.category !== category; });
    list.classList.toggle('filtered', category !== 'all');
});

/* Lightbox: steps through the photos the current filter shows */
const lightbox = document.querySelector('.lightbox');
const photo = lightbox.querySelector('img');
const caption = lightbox.querySelector('.lightbox-caption');
const photoStatus = lightbox.querySelector('.lightbox-status');
const stepButtons = lightbox.querySelectorAll('[data-action="prev"], [data-action="next"]');
let visible = [];
let current = 0;

function showPhoto(index) {
    current = (index + visible.length) % visible.length;
    const trigger = visible[current].querySelector('button');
    photo.classList.add('pending');
    photoStatus.textContent = 'Loading photo';
    photo.alt = trigger.querySelector('img').alt;
    photo.src = trigger.dataset.full;
    caption.textContent = `${trigger.querySelector('.shot-title').textContent}, ${current + 1} of ${visible.length}`;
}

photo.addEventListener('load', () => {
    photo.classList.remove('pending');
    photoStatus.textContent = '';
});
photo.addEventListener('error', () => {
    photoStatus.textContent = 'This photo could not load. Check your connection, then close and open it again.';
});

list.addEventListener('click', (e) => {
    const trigger = e.target.closest('button');
    if (!trigger) return;
    visible = shots.filter((shot) => !shot.hidden);
    stepButtons.forEach((b) => { b.hidden = visible.length < 2; });
    showPhoto(visible.indexOf(trigger.closest('.shot')));
    document.body.style.overflow = 'hidden';
    lightbox.showModal();
});

lightbox.addEventListener('click', (e) => {
    const action = e.target.dataset.action;
    if (action === 'prev') showPhoto(current - 1);
    else if (action === 'next') showPhoto(current + 1);
    else if (action === 'close' || e.target.matches('.lightbox-stage')) lightbox.close();
});
lightbox.addEventListener('keydown', (e) => {
    if (visible.length < 2) return;
    if (e.key === 'ArrowLeft') showPhoto(current - 1);
    if (e.key === 'ArrowRight') showPhoto(current + 1);
});
lightbox.addEventListener('close', () => {
    document.body.style.overflow = '';
    photo.removeAttribute('src');
    visible[current].querySelector('button').focus();
});

/* Booking */
const form = document.getElementById('booking-form');
const formStatus = form.querySelector('.form-status');
const { whatsapp, email } = form.dataset;

if (whatsapp) form.querySelector('[type="submit"]').textContent = 'Send on WhatsApp';

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const lines = [`Hi Adip, I'm ${data.get('name')}.`, `Session: ${data.get('session')}`];
    if (data.get('date')) lines.push(`Preferred date: ${data.get('date')}`);
    lines.push('', data.get('message'));
    const text = encodeURIComponent(lines.join('\r\n'));

    if (whatsapp) {
        window.open(`https://wa.me/${whatsapp}?text=${text}`, '_blank', 'noopener');
        formStatus.textContent = `WhatsApp opens with your message filled in. Press send there to finish. If nothing opened, write to ${email}.`;
    } else {
        const subject = encodeURIComponent(`Booking: ${data.get('session')}`);
        window.location.href = `mailto:${email}?subject=${subject}&body=${text}`;
        formStatus.textContent = `Your email app opens with your message filled in. Press send there to finish. If nothing opened, write to ${email}.`;
    }
});
