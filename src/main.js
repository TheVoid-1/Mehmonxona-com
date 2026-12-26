import '@fontsource-variable/ysabeau';
import { startDay } from './day.js';
import { startBooking } from './booking.js';

startDay();
startBooking();

// Light bar at the top once the first photographs are behind you.
const bar = document.querySelector('.bar');
new IntersectionObserver(([e]) => bar.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' })
  .observe(document.querySelector('.day'));
