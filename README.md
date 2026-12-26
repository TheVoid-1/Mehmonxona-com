# A page for a small guesthouse in Bukhara

One page that makes a traveller want to stay, and sends the booking request straight to the owner.
The house on it now, **Shabada**, is invented. It is a sample to show to owners.

## See it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer.

```
npm install
npm run dev
```

Open the address it prints.

## Make it a real guesthouse

**1. The words.** Open `src/house.js`. The name, rooms, prices, phone, address, walking times and
texts are all there, with a note beside each one. Change what is inside the quotes.

**2. The photos.** Put the owner's photos in the `photos` folder with the same names as now
(for example `room-lamp.jpg`), and delete the old ones. Then run:

```
npm run photos
```

This makes all the sizes that phones and big screens need. For one photo: `npm run photos -- room-lamp`.
Use the biggest original you have. A photo sent through WhatsApp or Telegram as a picture is too small;
ask for it as a file. For a full-screen photo, 3840 pixels wide or more is best.

The four `day-…` photos show Bukhara, not the house, so you can keep them.

**3. Turn the sample off.** In `src/house.js` change `sample: true` to `sample: false`. Now:

- the buttons open WhatsApp or Telegram with the message already written to the owner;
- the "this page is a sample" note disappears;
- Google is allowed to list the page.

Do this only after the phone number and Telegram name are the owner's. Send yourself one test request first.

**4. The picture for shared links and the browser tab icon.** Run once after the name or first photo changes:

```
npm i --no-save playwright && npx playwright install chromium
npm run share
```

**5. Credits.** Update `CREDITS.md` so it lists only the photos you use.

## "Also on Booking.com, Trip.com, Agoda, Airbnb"

Paste the owner's links into `alsoOn` in `src/house.js`: `booking`, `tripcom`, `agoda`, `airbnb`. An empty link is not shown.

## Using a booking system later (for example TravelLine or Exely)

Today a request is only a message. Nobody pays, nothing is stored, and the owner answers by hand.
If the owner gets a channel manager, its booking form can take the place of ours. Two examples are
TravelLine and Exely; Exely is based in Tashkent.

1. Ask the company for their booking form code for a website.
2. In `src/render.js` find `BOOKING SLOT: START` and `BOOKING SLOT: END`.
3. Delete everything between them and paste the company's code there.

The rest of the page keeps working, and the "book" links still lead to that place. This is not connected yet.

## Put it online

On [Vercel](https://vercel.com), import this repository. It finds the settings by itself
(build: `npm run build`, folder: `dist`). Every push to `main` updates the site.
If the site gets its own address, write it in `siteUrl` in `src/house.js`.

## What is where

| | |
|---|---|
| `src/house.js` | everything about the guesthouse |
| `photos/` | original photos |
| `public/photos/`, `src/photos.json` | made by `npm run photos`, do not edit |
| `src/render.js`, `src/style.css` | how the page is built and looks |
| `src/day.js`, `src/booking.js` | the first screen, the calendar |
| `CREDITS.md` | whose photos these are |
