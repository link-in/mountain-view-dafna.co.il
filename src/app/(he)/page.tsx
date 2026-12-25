import HomePage, { homeMetadata } from '@/components/home/HomePage'

// The structured data and the price summary show live prices.
export const revalidate = 3600
export const metadata = homeMetadata('he')

export default function Page() {
  return <HomePage locale="he" />
}
