'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { Container } from 'react-bootstrap'
import MdiIcon from './MdiIcon'
import type { Locale } from '@/lib/i18n'

interface Trail {
  id: number
  title: string
  distance: string
  description: string
  wazeQuery: string
  image: string
  en: { title: string; distance: string; description: string }
}

const secretTrails: Trail[] = [
  {
    id: 1,
    title: "עין ירדנון",
    distance: "10 דק' נסיעה",
    description: "בריכה נסתרת וקסומה בלב צמחייה עבותה. מקום מושלם למי שמחפש שקט מוחלט ומים קרירים וצלולים הרחק מהמסלולים המוכרים.",
    wazeQuery: "עין%20ירדנון",
    image: "/photos/yardenon_spring.jpg",
    en: {
      title: 'Ein Yardenon',
      distance: '10 min by car',
      description: 'A hidden, magical pool surrounded by thick greenery. Perfect if you are looking for complete quiet and cool, clear water, far from the well-known trails.',
    },
  },
  {
    id: 2,
    title: "הטנק הסורי בבניאס",
    distance: "12 דק' נסיעה",
    description: "מסלול קצר ומרתק בתוך ערוץ הנחל שמוביל לטנק סורי שהתהפך לתוך המים. שילוב של היסטוריה, ממים זורמים וטבע פראי.",
    wazeQuery: "הטנק%20הסורי%20בניאס",
    image: "/photos/syrian_tank.jpg",
    en: {
      title: 'The Syrian tank at Banias',
      distance: '12 min by car',
      description: 'A short, fascinating trail along the stream bed that leads to a Syrian tank overturned in the water. History, flowing water and wild nature in one walk.',
    },
  },
  {
    id: 3,
    title: "מפל פרע - הג'ונגל הנסתר",
    distance: "10 דק' נסיעה",
    image: "/photos/prat_spring.jpg",
    description: "חווית מים נדירה שנמצאת ממש ליד קיבוץ שניר. מפל פרע הוא מפל עונתי שמתעורר לחיים רק לאחר גשמים משמעותיים או שיטפונות. המסלול אליו קצר מאוד, אך הוא הופך לבוצי ומחליק במיוחד – מה שמוסיף לאווירת ההרפתקה.",     wazeQuery: "מפל%20פרע",
    en: {
      title: 'Pera Falls, the hidden jungle',
      distance: '10 min by car',
      description: 'A rare sight right next to Kibbutz Snir. This seasonal waterfall comes to life only after heavy rain or floods. The trail is very short, but it gets muddy and especially slippery, which adds to the adventure.',
    },
  },
  {
    id: 4,
    title: "תל עזזיאת - המוצב הנטוש",
    distance: "18 דק' נסיעה",
    description: "תצפית מדהימה מתל בזלת קדום על הר החרמון ועמק החולה. עקבות ישוב קדום ומוצב צבאי נטוש המספרים את סיפור המקום. מקום מושלם לשקיעה ולצילומים מיוחדים.",
    wazeQuery: "תל%20עזזיאת",
    image: "/photos/tel_azaziat.jpg",
    en: {
      title: 'Tel Azaziat, the abandoned outpost',
      distance: '18 min by car',
      description: 'A stunning lookout from an ancient basalt hill over Mount Hermon and the Hula Valley. Traces of an old settlement and an abandoned military post tell the story of the place. Perfect for sunset and for photos.',
    },
  }
]

const TEXT = {
  he: {
    title: 'טיולים OFF-GRID בגליל העליון',
    lead: 'מסלולים נסתרים וייחודיים שרוב המטיילים לא מכירים. מקומות שקטים ומיוחדים במיוחד למי שמחפש את האמיתי.',
    navigate: 'נווט עם Waze',
  },
  en: {
    title: 'Off-grid trails in the Upper Galilee',
    lead: 'Hidden trails that most visitors never hear about. Quiet, special places for anyone looking for the real thing.',
    navigate: 'Navigate with Waze',
  },
}

const SecretTrailsGrid = ({ locale }: { locale: Locale }) => {
  const text = TEXT[locale]
  const trails = locale === 'he' ? secretTrails : secretTrails.map((trail) => ({ ...trail, ...trail.en }))

  return (
    <section className="home-section bg-light">
      <Container>
        <div className="section-head">
          <div>
            <h2 className="section-title with-icon">
              <MdiIcon name="compass" size={32} />
              {text.title}
            </h2>
            <p className="section-lead">
              {text.lead}
            </p>
          </div>
        </div>

        {/* Grid of Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '24px',
          }}
        >
          {trails.map((trail) => (
            <div
              key={trail.id}
              style={{
                background: '#fff',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)'
                e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.15)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              {/* Image with Badge */}
              <div style={{ position: 'relative', width: '100%', height: '220px', overflow: 'hidden' }}>
                <Image
                  src={trail.image}
                  alt={trail.title}
                  fill
                  style={{ objectFit: 'cover', transition: 'transform 0.3s ease' }}
                  unoptimized={trail.image.startsWith('http')}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)'
                  }}
                />
                {/* Badge Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    insetInlineStart: '12px',
                    background: 'rgba(13, 148, 136, 0.95)',
                    color: '#fff',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '13px',
                    fontWeight: '600',
                    backdropFilter: 'blur(4px)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  {trail.distance}
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: '20px' }}>
                <h3
                  style={{
                    fontSize: '22px',
                    fontWeight: 'bold',
                    color: '#1f2937',
                    marginBottom: '12px',
                    fontFamily: 'Rubik, sans-serif',
                  }}
                >
                  {trail.title}
                </h3>
                <p
                  style={{
                    fontSize: '15px',
                    color: '#6b7280',
                    lineHeight: '1.6',
                    marginBottom: '20px',
                  }}
                >
                  {trail.description}
                </p>

                {/* Waze Button */}
                <a
                  href={`https://waze.com/ul?q=${trail.wazeQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    padding: '12px 20px',
                    background: 'transparent',
                    color: '#0d9488',
                    border: '2px solid #0d9488',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#0d9488'
                    e.currentTarget.style.color = '#fff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = '#0d9488'
                  }}
                >
                  <Icon icon="mdi:waze" style={{ fontSize: '20px' }} />
                  {text.navigate}
                </a>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

export default SecretTrailsGrid
