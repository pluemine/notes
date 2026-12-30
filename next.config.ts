import type { NextConfig } from 'next';
import site from './content/site.json';

const config: NextConfig = {
  // GitHub Pages serves files only, so every page is written at build time.
  output: 'export',
  // The site shares its domain with others, and this is its part of the address.
  basePath: new URL(site.url).pathname.slice(0, -1),
};

export default config;
