import PricesPage, { pricesMetadata, type SearchParams } from '@/components/prices/PricesPage'

export const metadata = pricesMetadata('en')

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return <PricesPage locale="en" searchParams={searchParams} />
}
