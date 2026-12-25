'use client'

import 'glightbox/dist/css/glightbox.min.css'
import Image from 'next/image'
import { useState, type MouseEvent } from 'react'
import { Container } from 'react-bootstrap'

import { GALLERY_CATEGORIES, GALLERY_PHOTOS, GALLERY_PREVIEW_COUNT, photoText, type GalleryCategory } from './galleryPhotos'
import type { Locale } from '@/lib/i18n'

const TEXT = {
  he: { title: 'הצצה פנימה', filter: 'סינון התמונות לפי חלל', all: 'הכל', showAll: (count: number) => `לכל ${count} התמונות` },
  en: { title: 'A look inside', filter: 'Filter photos by room', all: 'All', showAll: (count: number) => `Show all ${count} photos` },
}

const Gallery = ({ locale }: { locale: Locale }) => {
  const text = TEXT[locale]
  const [category, setCategory] = useState<GalleryCategory | null>(null)
  const [expanded, setExpanded] = useState(false)

  const matching = category ? GALLERY_PHOTOS.filter((photo) => photo.category === category) : GALLERY_PHOTOS
  const isPreview = !category && !expanded
  const visible = isPreview ? matching.slice(0, GALLERY_PREVIEW_COUNT) : matching

  // The lightbox browses all matching photos, including those behind "show all".
  // Without JavaScript the link simply opens the photo.
  const openLightbox = async (event: MouseEvent, index: number) => {
    event.preventDefault()
    const { default: GLightbox } = await import('glightbox')
    const lightbox = GLightbox({
      elements: matching.map((photo) => {
        const { alt, caption } = photoText(photo, locale)
        return { href: photo.image.src, type: 'image', alt, description: caption }
      }),
      openEffect: 'fade',
      closeEffect: 'fade',
    })
    lightbox.on('close', () => setTimeout(() => lightbox.destroy(), 500))
    lightbox.openAt(index)
  }

  return (
    <section id="portfolio-gallery" className="home-section bg-white">
      <Container>
        <h2 className="section-title">{text.title}</h2>
        <div className="gallery-filter" role="group" aria-label={text.filter}>
          <button type="button" aria-pressed={!category} onClick={() => setCategory(null)}>
            {text.all}
          </button>
          {GALLERY_CATEGORIES.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)}>
              {name[locale]}
            </button>
          ))}
        </div>

        <div className="gallery-grid">
          {visible.map((photo, index) => (
            <a key={photo.image.src} href={photo.image.src} onClick={(event) => openLightbox(event, index)}>
              <Image src={photo.image} alt={photoText(photo, locale).alt} sizes="(max-width: 991px) 50vw, 400px" />
            </a>
          ))}
        </div>

        {isPreview && (
          <div className="text-center mt-4">
            <button type="button" className="btn btn-outline-dark" onClick={() => setExpanded(true)}>
              {text.showAll(matching.length)}
            </button>
          </div>
        )}
      </Container>
    </section>
  )
}

export default Gallery
