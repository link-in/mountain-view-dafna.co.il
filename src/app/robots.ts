import { MetadataRoute } from 'next'

// The old template paths are deliberately not disallowed: Google has to crawl them
// to see the 301 redirects in next.config.ts and drop them from its index.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://mountain-view-dafna.co.il/sitemap.xml',
    host: 'https://mountain-view-dafna.co.il',
  }
}
