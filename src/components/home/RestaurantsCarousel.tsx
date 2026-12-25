'use client'

import React, { useRef, useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Container } from 'react-bootstrap'
import { Icon } from '@iconify/react'
import CarouselArrows from './CarouselArrows'
import { dirOf, type Locale } from '@/lib/i18n'

interface Restaurant {
  id: number
  title: string
  distance: string
  image: string
  description: string
  wazeQuery: string
  en: { title: string; distance: string; description: string }
}

// רשימת מסעדות עם תיאורים ארוכים יותר
const restaurants: Restaurant[] = [
  { 
    id: 1, 
    title: "סימני דרך - כפר סאלד", 
    distance: "7 דק' נסיעה", 
    image: "/photos/simanei_derech.jpg",
    description: "עגלת קפה וסנדוויצ'ים מעולה בכפר סאלד. האווירה רגועה, הנוף פתוח והאוכל טרי ואיכותי. המלצה חמה שלנו לארוחת בוקר או קפה של אמצע היום - הרבה יותר מוצלח מבתי הקפה הסטנדרטיים באזור.",
    wazeQuery: "סימני%20דרך%20כפר%20סאלד",
    en: {
      title: 'Simanei Derech, Kfar Szold',
      distance: '7 min by car',
      description: 'An excellent coffee and sandwich cart in Kfar Szold, with a relaxed feel, open views and fresh, quality food. Our warm recommendation for breakfast or a midday coffee.',
    },
  },
  { 
    id: 2, 
    title: "לה לונה - הגושרים", 
    distance: "5 דק' נסיעה", 
    image: "/photos/la_luna.jpg",
    description: "מסעדה איטלקית נהדרת ופיצה מעולה בקיבוץ הגושרים. מקום עם אווירה טובה שמתאים מאוד לערב זוגי או משפחתי. המנות נדיבות והשירות חם.",
    wazeQuery: "לה%20לונה%20הגושרים",
    en: {
      title: 'La Luna, HaGoshrim',
      distance: '5 min by car',
      description: 'A lovely Italian restaurant with excellent pizza in Kibbutz HaGoshrim. Good atmosphere for an evening as a couple or with the family, generous portions and warm service.',
    },
  },
  { 
    id: 3, 
    title: "קולקטיב - עמיר", 
    distance: "8 דק' נסיעה", 
    image: "/photos/collective.jpg",
    description: "בר יין עם שיק תל אביבי בלב קיבוץ עמיר. מציע מבחר יינות מצוין לצד אוכל איכותי ומנות קטנות וטעימות. מושלם למי שמחפש בילוי לילי ברמה גבוהה.",
    wazeQuery: "קולקטיב%20עמיר",
    en: {
      title: 'Collective, Amir',
      distance: '8 min by car',
      description: 'A wine bar with Tel Aviv style in the heart of Kibbutz Amir. A great choice of wines with quality food and tasty small plates. Perfect for a special night out.',
    },
  },
  { 
    id: 4, 
    title: "שירי פסטה - דפנה", 
    distance: "במרחק הליכה", 
    image: "/photos/shiri_pasta.jpg",
    description: "פסטה טרייה בעבודת יד המוגשת ברחבת הכלבו בתוך קיבוץ דפנה. חוויה קולינרית פשוטה, טעימה ואותנטית ממש ליד הבית. מתאים מאוד לארוחת צהריים משפחתית.",
    wazeQuery: "שירי%20פסטה%20דפנה",
    en: {
      title: 'Shiri Pasta, Dafna',
      distance: 'Walking distance',
      description: 'Fresh handmade pasta served by the general store in Kibbutz Dafna. Simple, tasty and authentic, right next to home. Great for a family lunch.',
    },
  },
  { 
    id: 5, 
    title: "דארמה - הגושרים", 
    distance: "5 דק' נסיעה", 
    image: "/photos/darma.png",
    description: "הפאב המקומי בהגושרים. יש כאן שולחן סנוקר, אוכל טוב, ולעיתים קרובות הופעות חיות ומסיבות. מקום עם וייב גלילי צעיר ותוסס.",
    wazeQuery: "דארמה%20הגושרים",
    en: {
      title: 'Darma, HaGoshrim',
      distance: '5 min by car',
      description: 'The local pub in HaGoshrim, with a snooker table, good food and often live music and parties. Young, lively Galilee vibes.',
    },
  },
  { 
    id: 6, 
    title: "לולו קיבוצטריה - עמיר", 
    distance: "8 דק' נסיעה", 
    image: "/photos/lulu.jpg",
    description: "מסעדה איטלקית איכותית בקיבוץ עמיר הפתוחה גם בשבת. המקום ידוע ברמה קולינרית גבוהה ושירות מצוין. מחירים גבוהים יחסית אבל התמורה שווה את זה.",
    wazeQuery: "מסעדת%20לולו%20עמיר",
    en: {
      title: 'Lulu Kibbutzteria, Amir',
      distance: '8 min by car',
      description: 'A quality Italian restaurant in Kibbutz Amir that is also open on Saturdays. Known for its high standard of cooking and excellent service. Prices are on the high side, and worth it.',
    },
  },
  { 
    id: 7, 
    title: "קפה פילוסוף - הגושרים", 
    distance: "5 דק' נסיעה", 
    image: "/photos/cafe_philosopher.jpg",
    description: "בית קפה ייחודי עם אווירה של פעם, מוזיקה מתקליטים וסנדוויצ'ים מעולים. המקום המושלם לעצור בו למנוחה וליהנות מהרגע.",
    wazeQuery: "קפה%20פילוסוף%20הגושרים",
    en: {
      title: 'Cafe Philosopher, HaGoshrim',
      distance: '5 min by car',
      description: 'A one-of-a-kind cafe with an old-time feel, music from vinyl records and excellent sandwiches. The perfect place to stop, rest and enjoy the moment.',
    },
  }
]

const TEXT = {
  he: {
    title: 'מסעדות באזור',
    lead: 'מגוון רחב של מסעדות ובתי קפה בקרבת היחידה',
    close: 'סגור',
    fromUnit: (distance: string) => `${distance} מהיחידה`,
    navigate: 'נווט ב-Waze',
  },
  en: {
    title: 'Restaurants nearby',
    lead: 'A good choice of restaurants and cafes close to the apartment',
    close: 'Close',
    fromUnit: (distance: string) => `${distance} from the apartment`,
    navigate: 'Navigate with Waze',
  },
}

const RestaurantsCarousel = ({ locale }: { locale: Locale }) => {
  const text = TEXT[locale]
  const items = locale === 'he' ? restaurants : restaurants.map((item) => ({ ...item, ...item.en }))
  const scrollRef = useRef<HTMLDivElement>(null)
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null)

  const openModal = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant)
    document.body.style.overflow = 'hidden' // מונע גלילה ברקע
  }

  const closeModal = useCallback(() => {
    setSelectedRestaurant(null)
    document.body.style.overflow = 'unset'
  }, [])

  const handleWazeClick = (wazeQuery: string) => {
    const wazeUrl = `https://waze.com/ul?q=${wazeQuery}&navigate=yes`
    window.open(wazeUrl, '_blank', 'noopener,noreferrer')
  }

  // סגירה עם מקש Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedRestaurant) {
        closeModal()
      }
    }

    if (selectedRestaurant) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [selectedRestaurant, closeModal])

  return (
    <section className="home-section bg-white">
      <Container>
        <div className="section-head">
          <div>
            <h2 className="section-title">{text.title}</h2>
            <p className="section-lead">{text.lead}</p>
          </div>
          
          <CarouselArrows target={scrollRef} locale={locale} />
        </div>

        {/* הקרוסלה */}
        <div 
          ref={scrollRef}
          style={{
            display: 'flex',
            overflowX: 'auto',
            gap: '16px',
            padding: '0 16px 32px 16px',
            scrollSnapType: 'x mandatory',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
          className="restaurants-carousel"
        >
          {items.map((item) => (
            <div 
              key={item.id}
              onClick={() => openModal(item)}
              style={{
                flex: '0 0 auto',
                width: '280px',
                aspectRatio: '3/4',
                position: 'relative',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                scrollSnapAlign: 'start',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)'
                e.currentTarget.style.boxShadow = '0 25px 30px -5px rgba(0, 0, 0, 0.15), 0 15px 15px -5px rgba(0, 0, 0, 0.06)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
              }}
            >
              {/* תמונה */}
              <Image 
                src={item.image} 
                alt={item.title}
                fill
                style={{
                  objectFit: 'cover',
                  transition: 'transform 0.5s ease',
                }}
                className="restaurant-image"
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)'
                }}
              />
              
              {/* Overlay כהה לטקסט */}
              <div 
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.2), transparent)',
                }}
              />
              
              {/* תוכן הטקסט */}
              <div 
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '24px',
                  color: 'white',
                  textAlign: 'start',
                }}
              >
                <span 
                  style={{
                    display: 'inline-block',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(8px)',
                    fontSize: '12px',
                    marginBottom: '12px',
                    fontWeight: '500',
                    color: 'white',
                  }}
                >
                  {item.distance}
                </span>
                <h3 
                  style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    lineHeight: '1.2',
                    margin: 0,
                    fontFamily: 'Rubik, sans-serif',
                    color: 'white',
                  }}
                >
                  {item.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </Container>

      {/* Modal */}
      {selectedRestaurant && (
        <>
          {/* רקע מעומעם */}
          <div
            onClick={closeModal}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(4px)',
              zIndex: 9998,
              animation: 'fadeIn 0.3s ease-out',
            }}
          />
          
          {/* Modal */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '90%',
              maxWidth: '800px',
              maxHeight: '90vh',
              background: 'white',
              borderRadius: '24px',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              zIndex: 9999,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              animation: 'slideInUp 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              direction: dirOf(locale),
            }}
          >
            {/* כפתור סגירה */}
            <button
              onClick={closeModal}
              style={{
                position: 'absolute',
                top: '16px',
                insetInlineEnd: '16px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.9)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10000,
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'white'
                e.currentTarget.style.transform = 'scale(1.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.9)'
                e.currentTarget.style.transform = 'scale(1)'
              }}
              aria-label={text.close}
            >
              <Icon icon="mdi:close" style={{ fontSize: '24px', color: '#374151' }} />
            </button>

            {/* תמונה גדולה */}
            <div
              style={{
                width: '100%',
                height: '300px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Image
                src={selectedRestaurant.image}
                alt={selectedRestaurant.title}
                fill
                style={{
                  objectFit: 'cover',
                }}
              />
            </div>

            {/* תוכן */}
            <div
              style={{
                padding: '32px',
                overflowY: 'auto',
                flex: 1,
              }}
            >
              {/* כותרת */}
              <h2
                style={{
                  fontSize: '32px',
                  fontWeight: 'bold',
                  color: '#1f2937',
                  marginBottom: '12px',
                  lineHeight: '1.2',
                  fontFamily: 'Rubik, sans-serif',
                }}
              >
                {selectedRestaurant.title}
              </h2>

              {/* מרחק */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '24px',
                }}
              >
                <Icon icon="mdi:map-marker-distance" style={{ fontSize: '20px', color: '#0d9488' }} />
                <span
                  style={{
                    fontSize: '16px',
                    color: '#4b5563',
                    fontWeight: '500',
                  }}
                >
                  {text.fromUnit(selectedRestaurant.distance)}
                </span>
              </div>

              {/* תיאור */}
              <p
                style={{
                  fontSize: '18px',
                  color: '#4b5563',
                  lineHeight: '1.8',
                  marginBottom: '32px',
                }}
              >
                {selectedRestaurant.description}
              </p>

              {/* כפתור Waze */}
              <button
                onClick={() => handleWazeClick(selectedRestaurant.wazeQuery)}
                style={{
                  width: '100%',
                  padding: '16px 24px',
                  background: '#0d9488',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 12px rgba(13, 148, 136, 0.4)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#0b8378'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(13, 148, 136, 0.5)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#0d9488'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 148, 136, 0.4)'
                }}
              >
                <Icon icon="mdi:waze" style={{ fontSize: '24px' }} />
                <span>{text.navigate}</span>
              </button>
            </div>
          </div>
        </>
      )}

      <style jsx global>{`
        .restaurants-carousel::-webkit-scrollbar {
          display: none;
        }
        
        @media (min-width: 768px) {
          .restaurants-carousel > div {
            width: 350px !important;
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translate(-50%, -48%) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
        }

        @media (max-width: 768px) {
          .restaurants-modal {
            width: 95% !important;
            max-height: 85vh !important;
          }
        }
      `}</style>
    </section>
  )
}

export default RestaurantsCarousel

