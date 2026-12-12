import type { NextConfig } from 'next';

const pagesBasePath = process.env.NEXT_PUBLIC_PAGES_BASE_PATH;
const config: NextConfig = {
  devIndicators: false,
  ...(pagesBasePath !== undefined && {
    basePath: pagesBasePath,
    output: 'export',
    trailingSlash: true,
  }),
};

export default config;
