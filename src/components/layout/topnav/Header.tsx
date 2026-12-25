'use client'

import useScrollEvent from '@/hook/useScrollEvent'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { Container } from 'react-bootstrap'
import { homePath, type Locale } from '@/lib/i18n'
import { property } from '@/lib/property'

interface MenuItem {
  title: string
  href: string
}

/** ניווט לסקשנים בדף הבית בלבד — בלי קישורי דמו מתבנית */
const MENU: Record<Locale, MenuItem[]> = {
  he: [
    { title: 'בית', href: '/' },
    { title: 'גלריה', href: '/#portfolio-gallery' },
  ],
  en: [
    { title: 'Home', href: '/en' },
    { title: 'Gallery', href: '/en#portfolio-gallery' },
  ],
}

const Header = ({ locale }: { locale: Locale }) => {
  const home = homePath(locale)
  const name = locale === 'he' ? property.name : property.nameEn
  const { scrollY } = useScrollEvent()
  const [navOpen, setNavOpen] = useState(false)
  const toggleNav = () => setNavOpen(!navOpen)

  return (
    <>
      <header id="topnav" className={`defaultscroll fixed-top navbar-sticky bg-white border-bottom ${scrollY > 100 && 'darkheader'}`}>
        <Container>
          <div>
            <Link href={home} className="logo">
              {name}
            </Link>
          </div>
          <div className="menu-extras">
            <div className="menu-item">
              {/* לוגו במובייל במקום כפתור התפריט */}
              <div className="mobile-logo" style={{ display: 'none' }}>
                <Link href={home}>
                  <Image
                    src="/photos/logo.png"
                    alt={name}
                    width={120}
                    height={60}
                    style={{ objectFit: 'contain', width: '100%' }}
                  />
                </Link>
              </div>
              {/* כפתור תפריט (מוסתר במובייל) */}
              <Link
                href={home}
                className={`navbar-toggle ${navOpen ? 'open' : ''}`}
                onClick={(e) => {
                  e.preventDefault()
                  toggleNav()
                }}
                style={{ cursor: 'pointer' }}
              >
                <div className="lines">
                  <span />
                  <span />
                  <span />
                </div>
              </Link>
            </div>
          </div>
          <div id="navigation" className={`${navOpen ? 'open' : ''}`}>
            <ul className="navigation-menu">
              {MENU[locale].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setNavOpen(false)}>
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </header>
    </>
  )
}

export default Header
