// Turns house.js into the page. Runs once, at build time, so the finished site
// is plain HTML. You do not need to change this file for a new guesthouse.
import photos from './photos.json' with { type: 'json' };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function picture(name, { alt = '', sizes = '100vw', eager = false, later = false, cls = '' } = {}) {
  const p = photos[name];
  if (!p) throw new Error(`Photo "${name}" is missing. Put ${name}.jpg in /photos and run: npm run photos`);
  const set = (t, max = 1e9) => p.widths.filter((w) => w <= max).map((w) => `/photos/${name}-${w}.${t} ${w}w`).join(', ');
  const d = later ? 'data-' : '';
  const mid = p.widths.find((w) => w >= 1440) ?? p.widths.at(-1);
  return `<picture${cls ? ` class="${cls}"` : ''}>
${p.phone ? ['avif', 'webp'].map((t) => `<source media="${UPRIGHT}" type="image/${t}" ${d}srcset="${phoneSet(name, t)}" sizes="${phoneSizes}">`).join('\n') : ''}
<source type="image/avif" ${d}srcset="${set('avif')}" sizes="${sizes}">
<img ${d}srcset="${set('webp', 3840)}" sizes="${sizes}" ${d}src="/photos/${name}-${mid}.webp" width="${p.width}" height="${p.height}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : later ? '' : ' loading="lazy"'} decoding="async"></picture>`;
}

// How wide a hero photo is drawn: it can be zoomed up to about 1.65 screens wide.
export const UPRIGHT = '(max-aspect-ratio: 4/5)'; // the same test is in day.js
const phoneSizes = '190vh';
const phoneSet = (n, t) => photos[n].phone.widths.map((w) => `/photos/${n}-phone-${w}.${t} ${w}w`).join(', ');
const daySizes = (n) => {
  const p = photos[n];
  return `max(165vw, ${Math.round((p.width / p.height) * 125)}vh)`;
};

const money = (h, n) => `${h.currency.sign}${n}`;

export function head(h, siteUrl) {
  const abs = (p) => (siteUrl ? siteUrl.replace(/\/$/, '') + p : p);
  const first = h.day[0].photo;
  return `<title>${esc(h.title)}</title>
<meta name="description" content="${esc(h.description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(h.title)}">
<meta property="og:description" content="${esc(h.description)}">
<meta property="og:image" content="${abs('/share.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${siteUrl ? `<meta property="og:url" content="${abs('/')}">\n<link rel="canonical" href="${abs('/')}">` : ''}
<meta name="twitter:card" content="summary_large_image">
${h.sample ? '<meta name="robots" content="noindex">' : ''}
${photos[first].phone ? `<link rel="preload" as="image" type="image/avif" media="${UPRIGHT}" imagesrcset="${phoneSet(first, 'avif')}" imagesizes="${phoneSizes}">` : ''}
<link rel="preload" as="image" type="image/avif"${photos[first].phone ? ' media="(min-aspect-ratio: 4/5)"' : ''} imagesrcset="${photos[first].widths.map((w) => `/photos/${first}-${w}.avif ${w}w`).join(', ')}" imagesizes="${daySizes(first)}">`;
}

const roomText = (h, r) => `
<h3>${esc(r.name)}</h3>
<p class="room-price"><b>${money(h, r.price)}</b> a night</p>
<p class="room-about">${esc(r.text)}</p>
<dl>
<div><dt>Beds</dt><dd>${esc(r.beds)}</dd></div>
<div><dt>Sleeps</dt><dd>${r.sleeps}</dd></div>
<div><dt>Size</dt><dd>${esc(r.size)}</dd></div>
<div><dt>In the price</dt><dd>${esc((r.includes.join(', ')).replace(/^./, (c) => c.toUpperCase()))}</dd></div>
</dl>
<a class="btn" href="#book" data-room="${esc(r.id)}">Ask for the ${esc(r.name)}</a>`;

export function body(h) {
  const [firstRoom, ...rooms] = h.rooms;
  const also = [['Booking.com', h.alsoOn.booking], ['Trip.com', h.alsoOn.tripcom], ['Agoda', h.alsoOn.agoda], ['Airbnb', h.alsoOn.airbnb]]
    .filter(([, u]) => u).map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${n}</a>`);
  const alsoHtml = also.length
    ? `<p class="also">Also on ${also.join(', ').replace(/, (?=[^,]*$)/, ' and ')}</p>` : '';
  const { lat, lon, name: pointName } = h.place.point;

  return `
<a class="skip" href="#rooms">Skip to rooms</a>
<header class="bar" data-text="${h.day[0].text}">
  <a class="bar-name" href="#top">${esc(h.name)}</a>
  <nav aria-label="Page">
    <a href="#rooms">Rooms</a><a href="#house">House</a><a href="#place">Location</a>
  </nav>
  <a class="btn bar-btn" href="#book">Check dates</a>
</header>

<main id="top">
<section class="day" aria-label="A day in Bukhara" style="--stages:${h.day.length}">
  <div class="day-screen" data-text="${h.day[0].text}">
    ${h.day.map((s, i) => `<div class="day-photo" data-stage="${i}">${picture(s.photo, { alt: s.alt, sizes: daySizes(s.photo), eager: i === 0, later: i > 0 })}</div>`).join('\n')}
    <div class="day-copy">
      <h1>${esc(h.name)}</h1>
      <p class="day-clock" aria-hidden="true">${h.day[0].clock}</p>
      <div class="day-lines">
        ${h.day.map((s, i) => `<p data-line="${i}">${esc(s.line)}</p>`).join('\n')}
      </div>
    </div>
    <a class="day-dates" href="#book">
      <span><i>Arrive</i><b data-show="in">Choose a day</b></span>
      <span><i>Leave</i><b data-show="out">Choose a day</b></span>
      <strong>Check dates</strong>
    </a>
  </div>
</section>

<section class="rooms" id="rooms" aria-labelledby="rooms-title">
  <article class="room-first">
    ${picture(firstRoom.photo, { alt: firstRoom.alt, sizes: 'max(100vw, 190vh)' })}
    <h2 id="rooms-title">${esc(h.roomsTitle)}</h2>
    <div class="room-text">${roomText(h, firstRoom)}</div>
  </article>
  <div class="rooms-rest" style="--n:${rooms.length}">
    ${rooms.map((r, i) => `<article class="room" style="--i:${i + 1}">
      <figure>${picture(r.photo, { alt: r.alt, sizes: '(max-width: 800px) max(100vw, 65vh), max(54vw, 76vh)' })}</figure>
      <div class="room-text">${roomText(h, r)}</div>
    </article>`).join('\n')}
  </div>
</section>

<section class="house" id="house" aria-labelledby="house-title">
  <figure class="house-gate">${picture(h.house.photo, { alt: h.house.alt, sizes: '(max-width: 800px) 100vw, 46vw' })}<figcaption>${esc(h.house.caption)}</figcaption></figure>
  <div class="house-text">
    <h2 id="house-title">${esc(h.house.title)}</h2>
    <p>${esc(h.house.text)}</p>
    <dl>${h.house.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
  </div>
  <div class="morning-text">
    <h2>${esc(h.breakfast.title)}</h2>
    <p>${esc(h.breakfast.text)}</p>
    <p class="hours">${esc(h.breakfast.hours)}</p>
  </div>
  <figure class="morning-tea">${picture(h.breakfast.photo, { alt: h.breakfast.alt, sizes: '(max-width: 800px) 86vw, 40vw' })}</figure>
</section>
<figure class="bread">${picture(h.breakfast.widePhoto, { alt: h.breakfast.wideAlt, sizes: 'max(100vw, 150vh)' })}<figcaption>${esc(h.breakfast.wideCaption)}</figcaption></figure>

<section class="place" id="place" aria-labelledby="place-title">
  <div class="place-photo">
    ${picture(h.place.photo, { alt: h.place.alt, sizes: 'max(100vw, 142vh)' })}
    <h2 id="place-title">${esc(h.place.title)}</h2>
  </div>
  <div class="place-under">
    <div>
      <ul class="walks">
        ${h.place.walks.map((w) => `<li><b>${w.minutes}<span> min</span></b><span class="walk-to"><strong>${esc(w.name)}</strong>${esc(w.what)}</span></li>`).join('\n')}
      </ul>
      <p class="fine">On foot, along the streets, from <a href="https://www.openstreetmap.org/?mlat=${lat}&amp;mlon=${lon}#map=17/${lat}/${lon}" rel="noopener">this point on ${esc(pointName)}</a>.</p>
    </div>
    <div class="arrive">
      ${h.place.arrive.map((a) => `<h3>${esc(a.from)}</h3><p>${esc(a.text)}</p>`).join('\n')}
    </div>
  </div>
</section>

<section class="book" id="book" aria-labelledby="book-title" tabindex="-1">
  <div class="book-head">
    <h2 id="book-title">${esc(h.booking.title)}</h2>
    <p>${esc(h.booking.text)}</p>
  </div>

  <!-- ═══ BOOKING SLOT: START ═══════════════════════════════════════════════
       To use a channel manager later (for example TravelLine or Exely), replace the
       whole <form> below, up to "BOOKING SLOT: END", with the code they give
       you. Nothing else on the page depends on it. See README. -->
  <form id="booking-slot" novalidate>
    <div class="cal" role="group" aria-label="Choose your dates">
      <div class="cal-top">
        <button type="button" class="cal-nav" data-move="-1" aria-label="Earlier months"><span></span></button>
        <button type="button" class="cal-nav next" data-move="1" aria-label="Later months"><span></span></button>
      </div>
      <div class="cal-months"></div>
      <p class="cal-says" role="status"></p>
    </div>
    <div class="ask">
      <fieldset class="ask-rooms"><legend>Room</legend>
        ${h.rooms.map((r, i) => `<label><input type="radio" name="room" value="${esc(r.id)}"${i ? '' : ' checked'}><span>${esc(r.name)}<small>${money(h, r.price)}, sleeps ${r.sleeps}</small></span></label>`).join('\n')}
      </fieldset>
      <div class="ask-row">
        <div class="ask-guests" role="group" aria-labelledby="guests-label"><span id="guests-label">Guests</span>
          <div><button type="button" data-guest="-1" aria-label="One guest fewer">−</button><output aria-live="polite">2</output><button type="button" data-guest="1" aria-label="One guest more">+</button></div>
        </div>
        <label class="ask-name"><span>Your name</span><input name="name" autocomplete="name" maxlength="80" placeholder="As in your passport"></label>
      </div>
    </div>
    <div class="letter"><p class="letter-to">Your message to the owner</p><p class="letter-text"></p></div>
    <div class="ask-end">
      <p class="ask-error" role="alert"></p>
      <div class="ask-send">
        ${h.contact.whatsapp ? '<button class="btn" type="submit" value="whatsapp">Send on WhatsApp</button>' : ''}
        ${h.contact.telegram ? '<button class="btn quiet" type="submit" value="telegram">Send on Telegram</button>' : ''}
      </div>
      ${alsoHtml}
    </div>
  </form>
  <!-- ═══ BOOKING SLOT: END ═════════════════════════════════════════════════ -->
</section>
</main>

<dialog class="sent" aria-labelledby="sent-title">
  <h2 id="sent-title"></h2>
  <p class="sent-why"></p>
  <p class="sent-text" tabindex="0"></p>
  <div><button class="btn" type="button" data-copy>Copy message</button><button class="btn quiet" type="button" data-close>Close</button></div>
</dialog>

<footer>
  <p class="foot-name">${esc(h.name)}</p>
  <address>${esc(h.contact.address)}<br>${h.sample ? esc(h.contact.phoneShown) : `<a href="tel:${esc(h.contact.phoneShown.replace(/[^+\d]/g, ''))}">${esc(h.contact.phoneShown)}</a>`}</address>
  ${alsoHtml}
  ${h.sample ? `<p class="fine">${esc(h.sampleNote)}</p>` : ''}
</footer>`;
}
