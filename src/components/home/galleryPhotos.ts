import type { StaticImageData } from 'next/image'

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
import porchSeating from '@/assets/photos/gallery/porch-seating.jpg'
import porchSeatingFront from '@/assets/photos/gallery/porch-seating-front.jpg'
import porchWide from '@/assets/photos/gallery/porch-wide.jpg'
import viewEvening from '@/assets/photos/gallery/view-evening.jpg'
import viewMountains from '@/assets/photos/gallery/view-mountains.jpg'
import viewPalms from '@/assets/photos/gallery/view-palms.jpg'
import viewWindow from '@/assets/photos/gallery/view-window.jpg'

export const GALLERY_CATEGORIES = [
  { id: 'living', name: 'סלון ומטבח' },
  { id: 'porch', name: 'המרפסת והנוף' },
  { id: 'master', name: 'יחידת הורים' },
  { id: 'extra', name: 'חדר נוסף' },
  { id: 'bathroom', name: 'חדרי רחצה' },
] as const

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]['id']

export interface GalleryPhoto {
  image: StaticImageData
  category: GalleryCategory
  /** Shown to screen readers and search engines */
  alt: string
  /** Shown under the photo in the lightbox. */
  caption: string
}

// In display order. The first GALLERY_PREVIEW_COUNT are what visitors see before
// they ask for the rest, so they cover every room.
export const GALLERY_PREVIEW_COUNT = 12

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { image: kitchenDining, category: 'living', alt: 'המטבח ופינת האוכל', caption: 'מטבח מאובזר ופינת אוכל לארבעה, פתוחים אל הסלון' },
  { image: porchSeating, category: 'porch', alt: 'פינת הישיבה במרפסת', caption: 'פינת הישיבה במרפסת, מקום טוב לקפה של הבוקר' },
  { image: masterBed, category: 'master', alt: 'המיטה הזוגית ביחידת ההורים', caption: 'חדר ההורים עם מיטה זוגית ושידת מגירות' },
  { image: livingSofa, category: 'living', alt: 'הסלון עם ספה פינתית', caption: 'הסלון עם ספה פינתית שנפתחת למיטה' },
  { image: viewPalms, category: 'porch', alt: 'הנוף להרים ולדקלים מהמרפסת', caption: 'הדקלים וההרים, כמו שרואים מהמרפסת' },
  { image: extraRoom, category: 'extra', alt: 'החדר הנוסף עם שתי מיטות יחיד', caption: 'החדר הנוסף עם שתי מיטות יחיד, נוח לילדים. ישנה אפשרות למזרן נוסף בחדר' },
  { image: livingTablePorch, category: 'living', alt: 'שולחן האוכל והיציאה למרפסת', caption: 'משולחן האוכל יוצאים ישר למרפסת' },
  { image: masterWindowHermon, category: 'master', alt: 'הנוף להרים מחלון יחידת ההורים', caption: 'הנוף לחרמון מחלון חדר ההורים' },
  { image: bathroomSink, category: 'bathroom', alt: 'חדר הרחצה עם כיור וארון', caption: 'חדר הרחצה, עם מושב ומדרגה לילדים' },
  { image: kitchenCoffee, category: 'living', alt: 'פינת הקפה במטבח', caption: 'פינת הקפה: מכונת אספרסו, קומקום וטוסטר' },
  { image: viewMountains, category: 'porch', alt: 'ההרים כפי שנראים מהמרפסת', caption: 'ההרים מהמרפסת ביום חורף' },
  { image: livingTv, category: 'living', alt: 'הטלוויזיה בסלון', caption: 'הסלון עם טלוויזיה גדולה ומשחקי קופסה' },

  { image: livingSofaTable, category: 'living', alt: 'הספה ופינת האוכל', caption: 'הספה ופינת האוכל באותו חלל' },
  { image: kitchenMugs, category: 'living', alt: 'ספלים צבעוניים במטבח', caption: 'ספלים צבעוניים לקפה של הבוקר' },
  { image: livingBooks, category: 'living', alt: 'סל ספרים לאורחים', caption: 'ספרים לקריאה בזמן החופשה' },
  { image: livingWoodWall, category: 'living', alt: 'קיר העץ בסלון', caption: 'קיר העץ בכניסה לסלון' },
  { image: livingWoodShelf, category: 'living', alt: 'מדף על קיר העץ', caption: 'מדף קטן על קיר העץ' },
  { image: livingShelfDetail, category: 'living', alt: 'פסלונים ועציץ על המדף', caption: 'הפרטים הקטנים שעל המדף' },
  { image: livingHangingShelf, category: 'living', alt: 'מדף תלוי עם צמחים', caption: 'מדף תלוי עם צמחים' },
  { image: livingPicture, category: 'living', alt: 'תמונת פרחים על הקיר', caption: 'פרחי בר על הקיר בסלון' },
  { image: livingToBedroom, category: 'living', alt: 'הצצה מהסלון ליחידת ההורים', caption: 'הצצה מהסלון אל חדר ההורים' },
  { image: porchSeatingFront, category: 'porch', alt: 'פינת הישיבה במרפסת מלפנים', caption: 'המרפסת בשעת אור רך, עם רצפה מצוירת' },
  { image: porchWide, category: 'porch', alt: 'המרפסת לכל רוחבה', caption: 'המרפסת הרחבה והשכונה השקטה שסביבה' },
  { image: viewWindow, category: 'porch', alt: 'הנוף להרים מהחלון', caption: 'הנוף להרים מהחלון' },
  { image: viewEvening, category: 'porch', alt: 'המרפסת והנוף לעת ערב', caption: 'המרפסת לעת ערב, מתוך הסלון' },
  { image: dafnaStream, category: 'porch', alt: 'הנחל והדשא בקרבת הדירה', caption: 'דשא ונחל בקיבוץ דפנה' },
  { image: masterBedSide, category: 'master', alt: 'המיטה הזוגית מהצד', caption: 'מגבות נקיות ומיטה מוצעת מחכות לכם' },
  { image: masterWindow, category: 'master', alt: 'החלון ביחידת ההורים', caption: 'החלון בחדר ההורים, עם וילון ומתלה לבגדים' },
  { image: bathroomShower, category: 'bathroom', alt: 'המקלחון', caption: 'מקלחון עם ראש גשם ורצפה מצוירת' },
  { image: bathroomSoaps, category: 'bathroom', alt: 'סבון ושמפו במקלחת', caption: 'שמפו וסבון גוף מחכים במקלחת' },
  { image: bathroomSecond, category: 'bathroom', alt: 'חדר הרחצה השני', caption: 'חדר הרחצה השני' },
  { image: bathroomSecondShower, category: 'bathroom', alt: 'המקלחת בחדר הרחצה השני', caption: 'המקלחת בחדר הרחצה השני' },
]
