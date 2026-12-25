import PricesPage, { pricesMetadata, type SearchParams } from '@/components/prices/PricesPage'

export const metadata = pricesMetadata('he')

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return <PricesPage locale="he" searchParams={searchParams} />
}
