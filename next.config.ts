import type { NextConfig } from 'next';
import site from './content/site.json';

const config: NextConfig = {
  // GitHub Pages serves files only, so every page is written at build time.
  output: 'export',
  // The site shares its domain with others, and this is its part of the address.
  basePath: new URL(site.url).pathname.slice(0, -1),
  // Every page is a folder with an index.html, which is what GitHub Pages looks for.
  trailingSlash: true,
  // It would stand on the button of the menu.
  devIndicators: false,
};

export default config;
