import { defineConfig } from 'vite';
import house from './src/house.js';
import { head, body } from './src/render.js';

const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = house.siteUrl || (vercel ? `https://${vercel}` : '');

export default defineConfig({
  build: { target: 'es2022' },
  plugins: [{
    name: 'house',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace('<!--head-->', () => head(house, siteUrl)).replace('<!--body-->', () => body(house)),
    },
    // In "npm run dev", restart when the house or its photos change.
    configureServer(server) {
      server.watcher.on('change', (f) => /house\.js$|photos\.json$/.test(f) && server.restart());
    },
  }],
});
