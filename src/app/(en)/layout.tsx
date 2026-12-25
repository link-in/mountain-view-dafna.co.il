import SiteLayout, { siteMetadata } from '@/components/layout/SiteLayout'

export { viewport } from '@/components/layout/SiteLayout'
export const metadata = siteMetadata('en')

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteLayout locale="en">{children}</SiteLayout>
}
