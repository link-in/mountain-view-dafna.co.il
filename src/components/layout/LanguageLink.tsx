import type { Locale } from '@/lib/i18n'

/** Leads to the same page in the other language. A plain link: each language is a document of its own. */
const LanguageLink = ({ locale, href, className }: { locale: Locale; href: string; className?: string }) => {
  const target = locale === 'he' ? 'en' : 'he'
  return (
    <a href={href} hrefLang={target} lang={target} className={className}>
      {target === 'en' ? 'English' : 'עברית'}
    </a>
  )
}

export default LanguageLink
