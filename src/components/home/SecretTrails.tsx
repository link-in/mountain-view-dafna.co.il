'use client'

import SecretTrailsGrid from './SecretTrailsGrid'
import type { Locale } from '@/lib/i18n'

const SecretTrails = ({ locale }: { locale: Locale }) => {
  return <SecretTrailsGrid locale={locale} />
}

export default SecretTrails
