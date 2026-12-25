import type { StaticImageData } from 'next/image'
import type { Locale } from '@/lib/i18n'

import bathroomSecond from '@/assets/photos/gallery/bathroom-second.jpg'
import bathroomSecondShower from '@/assets/photos/gallery/bathroom-second-shower.jpg'
import bathroomShower from '@/assets/photos/gallery/bathroom-shower.jpg'
import bathroomSink from '@/assets/photos/gallery/bathroom-sink.jpg'
import bathroomSoaps from '@/assets/photos/gallery/bathroom-soaps.jpg'
import dafnaStream from '@/assets/photos/gallery/dafna-stream.jpg'
import extraRoom from '@/assets/photos/gallery/extra-room.jpg'
import kitchenCoffee from '@/assets/photos/gallery/kitchen-coffee.jpg'
import kitchenDining from '@/assets/photos/gallery/kitchen-dining.jpg'
import kitchenMugs from '@/assets/photos/gallery/kitchen-mugs.jpg'
import livingBooks from '@/assets/photos/gallery/living-books.jpg'
import livingHangingShelf from '@/assets/photos/gallery/living-hanging-shelf.jpg'
import livingPicture from '@/assets/photos/gallery/living-picture.jpg'
import livingShelfDetail from '@/assets/photos/gallery/living-shelf-detail.jpg'
import livingSofa from '@/assets/photos/gallery/living-sofa.jpg'
import livingSofaTable from '@/assets/photos/gallery/living-sofa-table.jpg'
import livingTablePorch from '@/assets/photos/gallery/living-table-porch.jpg'
import livingToBedroom from '@/assets/photos/gallery/living-to-bedroom.jpg'
import livingTv from '@/assets/photos/gallery/living-tv.jpg'
import livingWoodShelf from '@/assets/photos/gallery/living-wood-shelf.jpg'
import livingWoodWall from '@/assets/photos/gallery/living-wood-wall.jpg'
import masterBed from '@/assets/photos/gallery/master-bed.jpg'
import masterBedSide from '@/assets/photos/gallery/master-bed-side.jpg'
import masterWindow from '@/assets/photos/gallery/master-window.jpg'
import masterWindowHermon from '@/assets/photos/gallery/master-window-hermon.jpg'
import porchDining from '@/assets/photos/gallery/porch-dining.jpg'
import porchSeating from '@/assets/photos/gallery/porch-seating.jpg'
import porchSeatingFront from '@/assets/photos/gallery/porch-seating-front.jpg'
import porchWide from '@/assets/photos/gallery/porch-wide.jpg'
import viewEvening from '@/assets/photos/gallery/view-evening.jpg'
import viewMountains from '@/assets/photos/gallery/view-mountains.jpg'
import viewPalms from '@/assets/photos/gallery/view-palms.jpg'
import viewWindow from '@/assets/photos/gallery/view-window.jpg'

export const GALLERY_CATEGORIES = [
  { id: 'living', name: { he: 'סלון ומטבח', en: 'Living room and kitchen' } },
  { id: 'porch', name: { he: 'המרפסת והנוף', en: 'Balcony and view' } },
  { id: 'master', name: { he: 'יחידת הורים', en: 'Main bedroom' } },
  { id: 'extra', name: { he: 'חדר נוסף', en: 'Second bedroom' } },
  { id: 'bathroom', name: { he: 'חדרי רחצה', en: 'Bathrooms' } },
] as const

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]['id']

export interface GalleryPhoto {
  image: StaticImageData
  category: GalleryCategory
  /** Shown to screen readers and search engines */
  alt: string
  /** Shown under the photo in the lightbox. */
  caption: string
  en: { alt: string; caption: string }
}

// In display order. The first GALLERY_PREVIEW_COUNT are what visitors see before
// they ask for the rest, so they cover every room.
export const GALLERY_PREVIEW_COUNT = 12

/** The alt text and caption of a photo in the language of the page. */
export const photoText = (photo: GalleryPhoto, locale: Locale) => (locale === 'he' ? photo : photo.en)

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { image: kitchenDining, category: 'living', alt: 'המטבח ופינת האוכל', caption: 'מטבח מאובזר ופינת אוכל לארבעה, פתוחים אל הסלון', en: { alt: 'The kitchen and dining area', caption: 'A fully equipped kitchen and a dining table for four, open to the living room' } },
  { image: porchSeating, category: 'porch', alt: 'פינת הישיבה במרפסת', caption: 'פינת הישיבה במרפסת, מקום טוב לקפה של הבוקר', en: { alt: 'The seating area on the balcony', caption: 'The seating area on the balcony, a good spot for morning coffee' } },
  { image: porchDining, category: 'porch', alt: 'שולחן האוכל במרפסת מול ההרים', caption: 'פינת האוכל במרפסת, מול ההרים', en: { alt: 'The outdoor dining table facing the mountains', caption: 'The outdoor dining table on the balcony, facing the mountains' } },
  { image: masterBed, category: 'master', alt: 'המיטה הזוגית ביחידת ההורים', caption: 'חדר ההורים עם מיטה זוגית ושידת מגירות', en: { alt: 'The double bed in the main bedroom', caption: 'The main bedroom, with a double bed and a chest of drawers' } },
  { image: livingSofa, category: 'living', alt: 'הסלון עם ספה פינתית', caption: 'הסלון עם ספה פינתית שנפתחת למיטה', en: { alt: 'The living room with a corner sofa', caption: 'The living room, with a corner sofa that opens into a bed' } },
  { image: viewPalms, category: 'porch', alt: 'הנוף להרים ולדקלים מהמרפסת', caption: 'הדקלים וההרים, כמו שרואים מהמרפסת', en: { alt: 'Mountains and palm trees from the balcony', caption: 'The palm trees and the mountains, as you see them from the balcony' } },
  { image: extraRoom, category: 'extra', alt: 'החדר הנוסף עם שתי מיטות יחיד', caption: 'החדר הנוסף עם שתי מיטות יחיד, נוח לילדים. ישנה אפשרות למזרן נוסף בחדר', en: { alt: 'The second bedroom with two single beds', caption: 'The second bedroom, with two single beds. Handy for children, with room for an extra mattress' } },
  { image: livingTablePorch, category: 'living', alt: 'שולחן האוכל והיציאה למרפסת', caption: 'משולחן האוכל יוצאים ישר למרפסת', en: { alt: 'The dining table and the way out to the balcony', caption: 'From the dining table you step straight out to the balcony' } },
  { image: masterWindowHermon, category: 'master', alt: 'הנוף להרים מחלון יחידת ההורים', caption: 'הנוף לחרמון מחלון חדר ההורים', en: { alt: 'Mountain view from the main bedroom window', caption: 'Mount Hermon from the main bedroom window' } },
  { image: bathroomSink, category: 'bathroom', alt: 'חדר הרחצה עם כיור וארון', caption: 'חדר הרחצה, עם מושב ומדרגה לילדים', en: { alt: 'The bathroom with a sink and cabinet', caption: 'The bathroom, with a child toilet seat and a step stool' } },
  { image: kitchenCoffee, category: 'living', alt: 'פינת הקפה במטבח', caption: 'פינת הקפה: מכונת אספרסו, קומקום וטוסטר', en: { alt: 'The coffee corner in the kitchen', caption: 'The coffee corner: espresso machine, kettle and toaster' } },
  { image: viewMountains, category: 'porch', alt: 'ההרים כפי שנראים מהמרפסת', caption: 'ההרים מהמרפסת ביום חורף', en: { alt: 'The mountains seen from the balcony', caption: 'The mountains from the balcony on a winter day' } },
  { image: livingTv, category: 'living', alt: 'הטלוויזיה בסלון', caption: 'הסלון עם טלוויזיה גדולה ומשחקי קופסה', en: { alt: 'The TV in the living room', caption: 'The living room, with a large TV and board games' } },

  { image: livingSofaTable, category: 'living', alt: 'הספה ופינת האוכל', caption: 'הספה ופינת האוכל באותו חלל', en: { alt: 'The sofa and the dining area', caption: 'The sofa and the dining area share one open space' } },
  { image: kitchenMugs, category: 'living', alt: 'ספלים צבעוניים במטבח', caption: 'ספלים צבעוניים לקפה של הבוקר', en: { alt: 'Colorful mugs in the kitchen', caption: 'Colorful mugs for your morning coffee' } },
  { image: livingBooks, category: 'living', alt: 'סל ספרים לאורחים', caption: 'ספרים לקריאה בזמן החופשה', en: { alt: 'A basket of books for guests', caption: 'Books to read during your stay' } },
  { image: livingWoodWall, category: 'living', alt: 'קיר העץ בסלון', caption: 'קיר העץ בכניסה לסלון', en: { alt: 'The wooden wall in the living room', caption: 'The wooden wall at the entrance to the living room' } },
  { image: livingWoodShelf, category: 'living', alt: 'מדף על קיר העץ', caption: 'מדף קטן על קיר העץ', en: { alt: 'A shelf on the wooden wall', caption: 'A small shelf on the wooden wall' } },
  { image: livingShelfDetail, category: 'living', alt: 'פסלונים ועציץ על המדף', caption: 'הפרטים הקטנים שעל המדף', en: { alt: 'Figurines and a plant on the shelf', caption: 'The little details on the shelf' } },
  { image: livingHangingShelf, category: 'living', alt: 'מדף תלוי עם צמחים', caption: 'מדף תלוי עם צמחים', en: { alt: 'A hanging shelf with plants', caption: 'A hanging shelf with plants' } },
  { image: livingPicture, category: 'living', alt: 'תמונת פרחים על הקיר', caption: 'פרחי בר על הקיר בסלון', en: { alt: 'A flower picture on the wall', caption: 'Wildflowers on the living room wall' } },
  { image: livingToBedroom, category: 'living', alt: 'הצצה מהסלון ליחידת ההורים', caption: 'הצצה מהסלון אל חדר ההורים', en: { alt: 'The main bedroom seen from the living room', caption: 'A glimpse of the main bedroom from the living room' } },
  { image: porchSeatingFront, category: 'porch', alt: 'פינת הישיבה במרפסת מלפנים', caption: 'המרפסת בשעת אור רך, עם רצפה מצוירת', en: { alt: 'The balcony seating area from the front', caption: 'The balcony in soft light, with its patterned floor' } },
  { image: porchWide, category: 'porch', alt: 'המרפסת לכל רוחבה', caption: 'המרפסת הרחבה והשכונה השקטה שסביבה', en: { alt: 'The full width of the balcony', caption: 'The wide balcony and the quiet neighborhood around it' } },
  { image: viewWindow, category: 'porch', alt: 'הנוף להרים מהחלון', caption: 'הנוף להרים מהחלון', en: { alt: 'Mountain view from the window', caption: 'The mountains from the window' } },
  { image: viewEvening, category: 'porch', alt: 'המרפסת והנוף לעת ערב', caption: 'המרפסת לעת ערב, מתוך הסלון', en: { alt: 'The balcony and the view in the evening', caption: 'The balcony in the evening, from inside the living room' } },
  { image: dafnaStream, category: 'porch', alt: 'הנחל והדשא בקרבת הדירה', caption: 'דשא ונחל בקיבוץ דפנה', en: { alt: 'The stream and lawn near the apartment', caption: 'Lawn and stream in Kibbutz Dafna' } },
  { image: masterBedSide, category: 'master', alt: 'המיטה הזוגית מהצד', caption: 'מגבות נקיות ומיטה מוצעת מחכות לכם', en: { alt: 'The double bed from the side', caption: 'Fresh towels and a made bed are waiting for you' } },
  { image: masterWindow, category: 'master', alt: 'החלון ביחידת ההורים', caption: 'החלון בחדר ההורים, עם וילון ומתלה לבגדים', en: { alt: 'The window in the main bedroom', caption: 'The main bedroom window, with a curtain and a clothes rack' } },
  { image: bathroomShower, category: 'bathroom', alt: 'המקלחון', caption: 'מקלחון עם ראש גשם ורצפה מצוירת', en: { alt: 'The shower', caption: 'A walk-in shower with a rain shower head and a patterned floor' } },
  { image: bathroomSoaps, category: 'bathroom', alt: 'סבון ושמפו במקלחת', caption: 'שמפו וסבון גוף מחכים במקלחת', en: { alt: 'Soap and shampoo in the shower', caption: 'Shampoo and body wash are waiting in the shower' } },
  { image: bathroomSecond, category: 'bathroom', alt: 'חדר הרחצה השני', caption: 'חדר הרחצה השני', en: { alt: 'The second bathroom', caption: 'The second bathroom' } },
  { image: bathroomSecondShower, category: 'bathroom', alt: 'המקלחת בחדר הרחצה השני', caption: 'המקלחת בחדר הרחצה השני', en: { alt: 'The shower in the second bathroom', caption: 'The shower in the second bathroom' } },
]
