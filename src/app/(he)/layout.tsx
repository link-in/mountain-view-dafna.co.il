import SiteLayout, { siteMetadata } from '@/components/layout/SiteLayout'

export { viewport } from '@/components/layout/SiteLayout'
export const metadata = siteMetadata('he')

export default function HebrewLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteLayout locale="he">{children}</SiteLayout>
}
