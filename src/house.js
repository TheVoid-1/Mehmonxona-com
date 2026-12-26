// ─────────────────────────────────────────────────────────────────────────────
//  THE HOUSE
//  Everything that belongs to one guesthouse is in this file.
//  New guesthouse = change this file + change the photos in the /photos folder.
//  (Photos: see README, "Change the photos".)
// ─────────────────────────────────────────────────────────────────────────────

export default {
  // ── Name and texts for Google and for shared links ─────────────────────────
  name: 'Shabada',
  title: 'Shabada, a courtyard guesthouse in the old town of Bukhara',
  description:
    'A small family guesthouse in the old town of Bukhara. Four rooms around one courtyard, breakfast included, ten minutes on foot from the Kalyan Minaret. Ask the owner directly.',
  // Web address of the finished site, e.g. 'https://shabada.uz'.
  // Leave '' on Vercel: the address is filled in by itself.
  siteUrl: '',

  // ── Is this still a sample? ────────────────────────────────────────────────
  // true  = nothing is sent. The guest sees the finished message, and the footer
  //         says the page is a sample.
  // false = the buttons open WhatsApp / Telegram with the owner's contact below.
  sample: true,

  // ── Owner's contacts ───────────────────────────────────────────────────────
  contact: {
    hosts: 'the family',                 // e.g. 'Nodira and Rustam'
    phoneShown: '+998 00 000 00 00',     // how the number looks on the page
    whatsapp: '998000000000',            // digits only, with country code. '' = no WhatsApp button
    telegram: 'your_telegram_name',      // username without @. '' = no Telegram button
    address: 'Gavkushon street, old town, Bukhara',
  },

  // ── Links to the same house elsewhere. Empty = the link is not shown ───────
  alsoOn: {
    booking: '', // 'https://www.booking.com/hotel/uz/...'
    tripcom: '', // 'https://www.trip.com/hotels/...'
    agoda: '',   // 'https://www.agoda.com/...'
    airbnb: '',  // 'https://www.airbnb.com/rooms/...'
  },

  // ── First screen: one day, told by four photographs of the same minaret ────
  // tower = where the top of the minaret is in the photo (0 to 1, from the left
  //         and from the top) and how wide it is. The page keeps it steady while
  //         one photo turns into the next. If your photos have no common object,
  //         point it at the most important place in each photo.
  // rest / restPhone = where that point stands on the screen.
  // text = 'dark' or 'light', whichever reads better on the photo.
  day: [
    {
      photo: 'day-morning', clock: '07:00', text: 'dark',
      alt: 'The Kalyan Minaret between two tiled portals in low morning sun',
      line: 'A family courtyard house in the old town of Bukhara.',
      tower: { x: 0.597, y: 0.41, w: 0.07 }, rest: { x: 0.6, y: 0.42 }, restPhone: { x: 0.6, y: 0.46 },
    },
    {
      photo: 'day-noon', clock: '13:00', text: 'dark',
      alt: 'The Kalyan Minaret and turquoise domes of Bukhara under a blue midday sky',
      line: 'The squares are bright and hot. The courtyard keeps its shade, and the kettle is on.',
      tower: { x: 0.511, y: 0.15, w: 0.0495 }, rest: { x: 0.52, y: 0.15 }, restPhone: { x: 0.8, y: 0.15 },
    },
    {
      photo: 'day-dusk', clock: '18:30', text: 'dark',
      alt: 'The same skyline at dusk under a pale violet sky',
      line: 'The brick cools and the lanes fill again. Everything is a walk away.',
      tower: { x: 0.5205, y: 0.28, w: 0.058 }, rest: { x: 0.52, y: 0.19 }, restPhone: { x: 0.8, y: 0.25 },
    },
    {
      photo: 'day-night', clock: '21:00', text: 'light',
      alt: 'The lantern of the Kalyan Minaret lit up at night beside a dark dome',
      line: 'The lamps come on, and you walk ten minutes home.',
      tower: { x: 0.205, y: 0.405, w: 0.088 }, rest: { x: 0.205, y: 0.42 }, restPhone: { x: 0.62, y: 0.44 },
    },
  ],

  // ── Rooms. The first one gets the whole screen ─────────────────────────────
  currency: { sign: '$', code: 'USD' },
  roomsTitle: 'Four rooms, one courtyard',
  rooms: [
    {
      id: 'lamp', name: 'Lamp room', price: 55, sleeps: 2, photo: 'room-lamp',
      alt: 'A wooden double bed between two lit lamps, with a shuttered window',
      beds: 'One double bed', size: '20 m²',
      text: 'The room at the quiet end of the house. Wooden shutters, a lamp on each side, and a tiled floor that stays cool in July.',
      includes: ['breakfast', 'private bathroom', 'air conditioning', 'Wi-Fi'],
    },
    {
      id: 'window', name: 'Window room', price: 35, sleeps: 1, photo: 'room-window',
      alt: 'A bed with white linen beside a tall double-arched window full of trees',
      beds: 'One single bed', size: '14 m²',
      text: 'Two tall windows and green leaves behind them. Made for one person with a book.',
      includes: ['breakfast', 'private bathroom', 'air conditioning', 'Wi-Fi'],
    },
    {
      id: 'clay', name: 'Clay room', price: 42, sleeps: 2, photo: 'room-clay',
      alt: 'A low double bed with white cotton in a room with warm plaster walls',
      beds: 'One double bed', size: '16 m²',
      text: 'Plain plaster walls, a low bed and very little else. It is the first room to go dark and the last to get warm.',
      includes: ['breakfast', 'private bathroom', 'air conditioning', 'Wi-Fi'],
    },
    {
      id: 'arch', name: 'Arch room', price: 60, sleeps: 3, photo: 'room-arch',
      alt: 'A bed under a whitewashed vault, with a wooden bench at its foot',
      beds: 'One double bed, an extra bed on request', size: '22 m²',
      text: 'A bed under a whitewashed vault, with room for a third person or for everything you bought at the trading domes.',
      includes: ['breakfast', 'private bathroom', 'air conditioning', 'Wi-Fi'],
    },
  ],

  // ── The house and breakfast ────────────────────────────────────────────────
  house: {
    title: 'You come in from the lane, and it goes quiet',
    text: 'Four rooms open onto one courtyard. The family lives on the other side of it, so there is always someone to ask about a bus, a doctor or a good place for plov.',
    photo: 'courtyard',
    alt: 'A brick courtyard with a tree and clay jars, seen through a dark arched gateway',
    caption: 'A courtyard in Bukhara',
    facts: [
      ['Check in', 'from 14:00'],
      ['Check out', 'until 11:00'],
      ['Bags', 'kept free before and after'],
      ['Pay', 'at the house, cash or card'],
    ],
  },
  breakfast: {
    title: 'Breakfast is at the long table',
    text: 'Bread from the clay oven, eggs, fresh cheese, nuts, fruit and as much green tea as you like. It is part of the price. Leaving on an early train? We pack it.',
    hours: 'Every day, 7:30 to 10:00',
    photo: 'breakfast',
    alt: 'Tea, almonds, walnuts and a round flatbread on a wooden table',
    widePhoto: 'bread',
    wideAlt: 'Flatbreads baking on the inside wall of a clay oven',
    wideCaption: 'Flatbread in a clay oven, Tashkent',
  },

  // ── Where it is ────────────────────────────────────────────────────────────
  // Minutes on foot are measured along real streets (OpenStreetMap routes) from
  // the point below. When you change the point, measure the minutes again:
  // openstreetmap.org → Directions → Foot.
  place: {
    title: 'Ten minutes to the minaret',
    photo: 'old-town',
    alt: 'Two monumental portals facing each other in the old town of Bukhara in the evening, the Kalyan Minaret far behind',
    point: { lat: 39.772618, lon: 64.418266, name: 'Gavkushon street' },
    walks: [
      { name: 'Lyabi-Hauz', what: 'the pond and its old mulberry trees', minutes: 4 },
      { name: 'Toqi Zargaron', what: 'the jewellers’ trading dome', minutes: 7 },
      { name: 'Po-i-Kalyan', what: 'the minaret, the mosque, the madrasa', minutes: 10 },
      { name: 'Chor Minor', what: 'four small towers in a back street', minutes: 14 },
      { name: 'The Ark', what: 'the fortress of the emirs', minutes: 18 },
    ],
    arrive: [
      {
        from: 'From the railway station',
        text: 'Trains stop at Bukhara-1, which is in the next town, Kagan. It is about 17 km by road. Allow half an hour by taxi.',
      },
      {
        from: 'From the airport',
        text: 'About 7 km by road, usually 15 minutes by taxi.',
      },
      {
        from: 'The last few steps',
        text: 'Cars cannot enter every lane in the old town. Tell us when you arrive and we will meet you where the taxi stops.',
      },
    ],
  },

  // ── Booking request ────────────────────────────────────────────────────────
  booking: {
    title: 'Ask for your dates',
    text: 'Choose your nights and send the message. The owner checks the calendar and answers you. Your booking is made only when the owner confirms. You pay nothing here, and this page does not store what you write.',
    maxNights: 30,        // longest stay
    monthsAhead: 14,      // how far ahead guests can choose
    timeZone: 'Asia/Tashkent',
  },

  // ── Small print at the very bottom (shown only while sample = true) ────────
  sampleNote:
    'This page is a sample. Shabada is not a real guesthouse: the name, rooms, prices, phone number and address are placeholders, and the room photographs were taken in other places. The photographs of Bukhara and the walking times are real.',
};
