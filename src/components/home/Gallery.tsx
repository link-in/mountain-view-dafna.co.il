'use client'

import 'glightbox/dist/css/glightbox.min.css'
import Image from 'next/image'
import { useState, type MouseEvent } from 'react'
import { Container } from 'react-bootstrap'

import { GALLERY_CATEGORIES, GALLERY_PHOTOS, GALLERY_PREVIEW_COUNT, type GalleryCategory } from './galleryPhotos'

const Gallery = () => {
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
      elements: matching.map(({ image, alt, caption }) => ({ href: image.src, type: 'image', alt, description: caption })),
      openEffect: 'fade',
      closeEffect: 'fade',
    })
    lightbox.on('close', () => setTimeout(() => lightbox.destroy(), 500))
    lightbox.openAt(index)
  }

  return (
    <section id="portfolio-gallery" className="home-section bg-white">
      <Container>
        <h2 className="section-title">הצצה פנימה</h2>
        <div className="gallery-filter" role="group" aria-label="סינון התמונות לפי חלל">
          <button type="button" aria-pressed={!category} onClick={() => setCategory(null)}>
            הכל
          </button>
          {GALLERY_CATEGORIES.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)}>
              {name}
            </button>
          ))}
        </div>

        <div className="gallery-grid">
          {visible.map(({ image, alt }, index) => (
            <a key={image.src} href={image.src} onClick={(event) => openLightbox(event, index)}>
              <Image src={image} alt={alt} sizes="(max-width: 991px) 50vw, 400px" />
            </a>
          ))}
        </div>

        {isPreview && (
          <div className="text-center mt-4">
            <button type="button" className="btn btn-outline-dark" onClick={() => setExpanded(true)}>
              לכל {matching.length} התמונות
            </button>
          </div>
        )}
      </Container>
    </section>
  )
}

export default Gallery
