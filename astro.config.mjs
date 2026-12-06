import { defineConfig } from 'astro/config';
import sitemap from "@astrojs/sitemap";
import tailwind from "@astrojs/tailwind";

import vercel from "@astrojs/vercel";

// https://astro.build/config
export default defineConfig({
  site: 'https://www.kroenger.org',

  integrations: [
    sitemap(),
    tailwind()
  ],

  adapter: vercel(),
});
