import type { NextConfig } from 'next'

// Pages of the original site theme that Google indexed before they were removed.
// They redirect permanently to the homepage.
const OLD_TEMPLATE_PATHS = ['/contact', '/about', '/service', '/shop', '/blog', '/portfolio', '/home']

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [60, 75],
  },
  turbopack: {},
  async redirects() {
    return OLD_TEMPLATE_PATHS.flatMap((path) => [
      { source: path, destination: '/', statusCode: 301 },
      { source: `${path}/:rest*`, destination: '/', statusCode: 301 },
    ])
  },
}

export default nextConfig
