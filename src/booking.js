// Calendar, booking message, WhatsApp / Telegram.
import house from './house.js';

const DAY = 864e5;
const LOCALE = 'en-GB';
const fmt = (o) => { const f = new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...o }); return (t) => f.format(t); };
const longDay = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const midDay = fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const shortDay = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
const monthName = fmt({ month: 'long', year: 'numeric' });
const nightsText = (n) => `${n} ${n === 1 ? 'night' : 'nights'}`;
const ymd = (t) => new Date(t);
const monthStart = (t, add = 0) => Date.UTC(ymd(t).getUTCFullYear(), ymd(t).getUTCMonth() + add, 1);

function today() { // the date in Bukhara, not on the guest's phone
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: house.booking.timeZone }).format(new Date()).split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function startBooking() {
  const form = document.querySelector('#booking-slot');
  if (!form) return; // the form was replaced by a channel manager's widget
  const $ = (s) => form.querySelector(s);
  const months = $('.cal-months'), says = $('.cal-says'), letter = $('.letter-text'), error = $('.ask-error');
  const [back, next] = form.querySelectorAll('.cal-nav');
  const first = today();
  const last = monthStart(first, house.booking.monthsAhead + 1) - DAY;
  const maxNights = house.booking.maxNights;
  let from = null, to = null, hover = null, guests = 2;
  let view = monthStart(first), focus = first;
  const nights = () => (from && to ? Math.round((to - from) / DAY) : 0);
  const room = () => house.rooms.find((r) => r.id === form.elements.room.value) ?? house.rooms[0];
  const count = () => (matchMedia('(min-width: 1080px)').matches ? 2 : 1);

  // ── Calendar ──
  function month(start) {
    const pad = (ymd(start).getUTCDay() + 6) % 7;
    const len = Math.round((monthStart(start, 1) - start) / DAY);
    let cells = '<span></span>'.repeat(pad);
    for (let i = 0; i < len; i++) {
      const t = start + i * DAY;
      cells += `<button type="button" data-day="${t}" tabindex="-1">${i + 1}</button>`;
    }
    return `<div class="cal-month"><h3>${monthName(start)}</h3><div class="cal-week" aria-hidden="true">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => `<span>${d}</span>`).join('')}</div><div class="cal-days">${cells}</div></div>`;
  }
  function drawMonths() {
    months.innerHTML = Array.from({ length: count() }, (_, i) => month(monthStart(view, i))).join('');
    back.disabled = view <= monthStart(first);
    next.disabled = monthStart(view, count() - 1) >= monthStart(last);
    paint();
  }
  const visible = (t) => t >= view && t < monthStart(view, count());
  function paint() {
    if (!visible(focus)) focus = Math.max(first, view);
    const end = to ?? (from && hover > from && hover - from <= maxNights * DAY ? hover : null);
    for (const b of months.querySelectorAll('[data-day]')) {
      const t = +b.dataset.day;
      const off = t < first || t > last;
      const isIn = t === from, isOut = t === to;
      b.setAttribute('aria-disabled', off);
      b.tabIndex = t === focus ? 0 : -1;
      b.className = [off && 'off', isIn && 'in', (isOut || (!to && t === end)) && 'out', from && end && t > from && t < end && 'mid', from && end && 'pair', t === first && 'now'].filter(Boolean).join(' ');
      b.setAttribute('aria-pressed', isIn || isOut);
      b.setAttribute('aria-label', longDay(t) + (off ? ', not available' : isIn ? ', arrival' : isOut ? ', departure' : ''));
    }
  }
  function pick(t) {
    if (t < first || t > last) return;
    if (!from || to || t <= from) {
      if (from && !to && t === from) return say('Choose a later day to leave. The shortest stay is one night.');
      from = t; to = null;
    } else if (t - from > maxNights * DAY) {
      return say(`The longest stay here is ${maxNights} nights. Choose an earlier day to leave.`);
    } else to = t;
    hover = null; focus = t; error.textContent = '';
    say(); paint(); write();
  }
  function say(msg) {
    says.textContent = msg ?? (!from ? 'Choose the day you arrive.'
      : !to ? `Arriving ${midDay(from)}. Now choose the day you leave.`
        : `${midDay(from)} to ${midDay(to)}, ${nightsText(nights())}.`);
  }
  function move(t) {
    focus = Math.min(last, Math.max(first, t));
    if (!visible(focus)) { view = focus < view ? monthStart(focus) : monthStart(focus, 1 - count()); drawMonths(); } else paint();
    if (from && !to) { hover = focus; paint(); }
    months.querySelector(`[data-day="${focus}"]`).focus();
  }
  const jump = (t, n) => { // same day in another month
    const m = monthStart(t, n), len = (monthStart(m, 1) - m) / DAY;
    return m + (Math.min(ymd(t).getUTCDate(), len) - 1) * DAY;
  };
  months.addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) pick(+b.dataset.day); });
  months.addEventListener('pointerover', (e) => {
    const b = e.target.closest('[data-day]');
    if (b && e.pointerType === 'mouse' && from && !to) { hover = +b.dataset.day; paint(); }
  });
  months.addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-day]'); if (!b) return;
    const t = +b.dataset.day, wd = (ymd(t).getUTCDay() + 6) % 7;
    const to_ = { ArrowLeft: t - DAY, ArrowRight: t + DAY, ArrowUp: t - 7 * DAY, ArrowDown: t + 7 * DAY, Home: t - wd * DAY, End: t + (6 - wd) * DAY, PageUp: jump(t, -1), PageDown: jump(t, 1) }[e.key];
    if (to_ !== undefined) { e.preventDefault(); move(to_); }
  });
  for (const b of [back, next]) b.addEventListener('click', () => { view = monthStart(view, +b.dataset.move); drawMonths(); });
  let shown = count();
  addEventListener('resize', () => { if (count() !== shown) { shown = count(); drawMonths(); } });

  // ── Guests ──
  const out = $('output'), [less, more] = form.querySelectorAll('[data-guest]');
  const most = Math.max(...house.rooms.map((r) => r.sleeps));
  function setGuests(n) {
    guests = Math.min(most, Math.max(1, n));
    out.textContent = guests; less.disabled = guests === 1; more.disabled = guests === most;
    write();
  }
  for (const b of [less, more]) b.addEventListener('click', () => setGuests(guests + +b.dataset.guest));

  // ── The message ──
  const name = () => form.elements.name.value.trim().replace(/\s+/g, ' ');
  function message() {
    const r = room(), n = nights(), { sign, code } = house.currency;
    return `Hello! I would like to stay at ${house.name}.

Arriving: ${from ? midDay(from) : '…'}
Leaving: ${to ? midDay(to) : '…'}${n ? ` (${nightsText(n)})` : ''}
Room: ${r.name}
Guests: ${guests}
${n ? `Price on your page: ${n} × ${sign}${r.price} = ${sign}${n * r.price} ${code}\n` : ''}
Is it free? My name is ${name() ? `${name()}.` : '…'}`;
  }
  const tooMany = () => (guests > room().sleeps
    ? `The ${room().name} sleeps ${room().sleeps}. Choose ${house.rooms.filter((r) => r.sleeps >= guests).map((r) => `the ${r.name}`).join(' or ')}, or fewer guests.` : '');
  function write() {
    letter.textContent = message();
    error.textContent = tooMany();
    for (const [k, v] of [['in', from], ['out', to]]) for (const el of document.querySelectorAll(`[data-show="${k}"]`)) el.textContent = v ? shortDay(v) : 'Choose a day';
  }
  form.addEventListener('input', () => { form.elements.name.removeAttribute('aria-invalid'); write(); });

  // ── Send ──
  const dialog = document.querySelector('.sent');
  const words = { whatsapp: 'WhatsApp', telegram: 'Telegram' };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fail = (msg, el) => { error.textContent = msg; el?.focus(); };
    const day = () => months.querySelector('[tabindex="0"]');
    if (!from) return fail('Choose the day you arrive in the calendar.', day());
    if (!to) return fail('Choose the day you leave in the calendar.', day());
    if (from < today()) return fail('The day you arrive has already passed. Choose it again.', day());
    if (tooMany()) return fail(tooMany());
    if (!name()) { form.elements.name.setAttribute('aria-invalid', 'true'); return fail('Write your name, so the owner knows who is asking.', form.elements.name); }
    const via = e.submitter?.value || (house.contact.whatsapp ? 'whatsapp' : 'telegram');
    const text = message();
    if (!house.sample) {
      const url = via === 'whatsapp'
        ? `https://wa.me/${house.contact.whatsapp}?text=${encodeURIComponent(text)}`
        : `https://t.me/${house.contact.telegram}?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener');
      return;
    }
    dialog.querySelector('h2').textContent = 'Your message is ready';
    dialog.querySelector('.sent-why').textContent = `This page is a sample, so nothing was sent. On a real guesthouse’s page, ${words[via]} opens now with this message to the owner:`;
    dialog.querySelector('.sent-text').textContent = text;
    dialog.querySelector('[data-copy]').textContent = 'Copy message';
    dialog.showModal();
  });
  dialog.addEventListener('click', async (e) => {
    if (e.target === dialog || e.target.closest('[data-close]')) return dialog.close();
    const b = e.target.closest('[data-copy]');
    if (b) {
      try { await navigator.clipboard.writeText(dialog.querySelector('.sent-text').textContent); b.textContent = 'Copied'; }
      catch { getSelection().selectAllChildren(dialog.querySelector('.sent-text')); b.textContent = 'Selected, now copy it'; }
    }
  });

  // "Ask for the Lamp room" buttons choose that room in the form.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-room]');
    if (a) { form.elements.room.value = a.dataset.room; write(); }
  });

  drawMonths(); say(); setGuests(2);
}
