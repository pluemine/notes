import type { NextConfig } from 'next';

const config: NextConfig = {
  // GitHub Pages serves files only, so every page is written at build time.
  output: 'export',
  // The site shares its domain with others, and this is its part of the address.
  basePath: '/notes',
};

export default config;
