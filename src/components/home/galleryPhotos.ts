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
}

// In display order. The first GALLERY_PREVIEW_COUNT are what visitors see before
// they ask for the rest, so they cover every room.
export const GALLERY_PREVIEW_COUNT = 12

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { image: kitchenDining, category: 'living', alt: 'המטבח ופינת האוכל' },
  { image: porchSeating, category: 'porch', alt: 'פינת הישיבה במרפסת' },
  { image: masterBed, category: 'master', alt: 'המיטה הזוגית ביחידת ההורים' },
  { image: livingSofa, category: 'living', alt: 'הסלון עם ספה פינתית' },
  { image: viewPalms, category: 'porch', alt: 'הנוף להרים ולדקלים מהמרפסת' },
  { image: extraRoom, category: 'extra', alt: 'החדר הנוסף עם שתי מיטות יחיד' },
  { image: livingTablePorch, category: 'living', alt: 'שולחן האוכל והיציאה למרפסת' },
  { image: masterWindowHermon, category: 'master', alt: 'הנוף להרים מחלון יחידת ההורים' },
  { image: bathroomSink, category: 'bathroom', alt: 'חדר הרחצה עם כיור וארון' },
  { image: kitchenCoffee, category: 'living', alt: 'פינת הקפה במטבח' },
  { image: viewMountains, category: 'porch', alt: 'ההרים כפי שנראים מהמרפסת' },
  { image: livingTv, category: 'living', alt: 'הטלוויזיה בסלון' },

  { image: livingSofaTable, category: 'living', alt: 'הספה ופינת האוכל' },
  { image: kitchenMugs, category: 'living', alt: 'ספלים צבעוניים במטבח' },
  { image: livingBooks, category: 'living', alt: 'סל ספרים לאורחים' },
  { image: livingWoodWall, category: 'living', alt: 'קיר העץ בסלון' },
  { image: livingWoodShelf, category: 'living', alt: 'מדף על קיר העץ' },
  { image: livingShelfDetail, category: 'living', alt: 'פסלונים ועציץ על המדף' },
  { image: livingHangingShelf, category: 'living', alt: 'מדף תלוי עם צמחים' },
  { image: livingPicture, category: 'living', alt: 'תמונת פרחים על הקיר' },
  { image: livingToBedroom, category: 'living', alt: 'הצצה מהסלון ליחידת ההורים' },
  { image: porchSeatingFront, category: 'porch', alt: 'פינת הישיבה במרפסת מלפנים' },
  { image: porchWide, category: 'porch', alt: 'המרפסת לכל רוחבה' },
  { image: viewWindow, category: 'porch', alt: 'הנוף להרים מהחלון' },
  { image: viewEvening, category: 'porch', alt: 'המרפסת והנוף לעת ערב' },
  { image: dafnaStream, category: 'porch', alt: 'הנחל והדשא בקרבת הדירה' },
  { image: masterBedSide, category: 'master', alt: 'המיטה הזוגית מהצד' },
  { image: masterWindow, category: 'master', alt: 'החלון ביחידת ההורים' },
  { image: bathroomShower, category: 'bathroom', alt: 'המקלחון' },
  { image: bathroomSoaps, category: 'bathroom', alt: 'סבון ושמפו במקלחת' },
  { image: bathroomSecond, category: 'bathroom', alt: 'חדר הרחצה השני' },
  { image: bathroomSecondShower, category: 'bathroom', alt: 'המקלחת בחדר הרחצה השני' },
]
