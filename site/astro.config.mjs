import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://purviljain.github.io',
  base: '/',
  vite: {
    plugins: [tailwindcss()],
  },
});
