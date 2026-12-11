/**
 * Built-in demo catalog, used ONLY when Supabase isn't configured yet,
 * so the site can be previewed before setup. Mirrors supabase/seed.sql.
 */
import type { Bundle, Category, ContactSettings, BankSettings, ProductFull, Review, Theme } from './types'

const cat: Category[] = [
  { id: 'c1', slug: 'craft-kits', name_mn: 'Гар урлалын багц', name_en: 'Craft kits', position: 1 },
  { id: 'c2', slug: 'coloring-books', name_mn: 'Будгийн ном', name_en: 'Coloring books', position: 2 },
  { id: 'c3', slug: 'printables', name_mn: 'Хэвлэх материал', name_en: 'Printables', position: 3 },
]
const th: Theme[] = [
  { id: 't1', slug: 'animals', name_mn: 'Амьтад', name_en: 'Animals' },
  { id: 't2', slug: 'ocean', name_mn: 'Далай', name_en: 'Ocean' },
  { id: 't3', slug: 'mongolian-tales', name_mn: 'Монгол үлгэр', name_en: 'Mongolian tales' },
]

const img = (pid: string, path: string, kind: 'gallery' | 'inside', pos: number, alt_mn: string, alt_en: string) => ({
  id: `${pid}-${pos}-${kind}`, product_id: pid, path, kind, alt_mn, alt_en,
  width: kind === 'inside' ? 900 : 1200, height: kind === 'inside' ? 1273 : 1200, position: pos,
})

const base = {
  paper_size: 'A4', status: 'published' as const, is_free_sample: false,
  seo_title_mn: null, seo_title_en: null, seo_desc_mn: null, seo_desc_en: null, updated_at: '2026-12-01T00:00:00Z',
}

export const demoProducts: ProductFull[] = [
  {
    ...base, id: 'p1', slug: 'nuuts-uut-goviin-naizuud-1',
    title_mn: 'Нууц уут: Говийн найзууд #1', title_en: 'Secret Bag: Gobi Friends #1',
    summary_mn: 'Цаасан сквиши хийх 6 амьтан, нууц уутанд савлах хэвлэмэл багц.',
    summary_en: 'A printable kit to make 6 paper squishy animals and pack them in surprise bags.',
    description_mn: 'Тэмээ, ямаа, тарвага зэрэг говийн 6 найзыг хайчилж, будаж, дүүргээд нууц уутанд хийнэ. Нэг удаа худалдаж аваад гэртээ хэдэн ч удаа хэвлэж болно.',
    description_en: 'Cut, colour and stuff six Gobi friends (camel, goat, marmot and more), then hide them in surprise bags. Buy once and print as many times as you like at home.',
    included_mn: ['6 амьтны загвар (өнгөт + будах хувилбар)', '12 нууц уутны нүүр', 'Алхам алхмаар заавар', 'Хэвлэх зөвлөмж'],
    included_en: ['6 animal templates (colour + colour-in versions)', '12 surprise bag covers', 'Step-by-step instructions', 'Printing tips'],
    price_mnt: 9900, compare_at_mnt: 12900, category_id: 'c1', age_min: 5, age_max: 10, page_count: 12, is_bestseller: true,
    published_at: '2026-11-21T00:00:00Z', category: cat[0], themes: [th[0]],
    images: [
      img('p1', '/seed/gobi-1.webp', 'gallery', 0, 'Говийн найзууд багцын нүүр', 'Gobi Friends kit cover'),
      img('p1', '/seed/gobi-2.webp', 'gallery', 1, 'Хийж дууссан цаасан сквишинууд', 'Finished paper squishies'),
      img('p1', '/seed/inside-1.webp', 'inside', 0, 'Тэмээний загвар хуудас', 'Camel template page'),
      img('p1', '/seed/inside-2.webp', 'inside', 1, 'Нууц уутны нүүр', 'Bag cover page'),
      img('p1', '/seed/inside-3.webp', 'inside', 2, 'Заавар', 'Instructions page'),
    ],
  },
  {
    ...base, id: 'p2', slug: 'nuuts-uut-dalain-amitad',
    title_mn: 'Нууц уут: Далайн амьтад', title_en: 'Secret Bag: Ocean Friends',
    summary_mn: 'Халим, наймаалж, мэлхий загас: 5 далайн найзтай нууц уутны багц.',
    summary_en: 'Whale, octopus, pufferfish: a surprise bag kit with 5 ocean friends.',
    description_mn: 'Далайн 5 найзыг цаасаар хийж, нууц уутанд савлана. Сургуулийн өмнөх болон бага ангийн хүүхдэд тохиромжтой.',
    description_en: 'Make five ocean friends from paper and pack them in surprise bags. Great for preschool and early primary.',
    included_mn: ['5 амьтны загвар', '10 нууц уутны нүүр', 'Заавар', 'Хэвлэх зөвлөмж'],
    included_en: ['5 animal templates', '10 surprise bag covers', 'Instructions', 'Printing tips'],
    price_mnt: 9900, compare_at_mnt: null, category_id: 'c1', age_min: 4, age_max: 9, page_count: 10, is_bestseller: false,
    published_at: '2026-12-08T00:00:00Z', category: cat[0], themes: [th[0], th[1]],
    images: [
      img('p2', '/seed/ocean-1.webp', 'gallery', 0, 'Далайн амьтад багцын нүүр', 'Ocean Friends kit cover'),
      img('p2', '/seed/inside-2.webp', 'inside', 0, 'Загвар хуудас', 'Template page'),
    ],
  },
  {
    ...base, id: 'p3', slug: 'ongot-nom-mongol-ulger',
    title_mn: 'Будгийн ном: Монгол үлгэр', title_en: 'Coloring Book: Mongolian Tales',
    summary_mn: 'Монгол ардын үлгэрийн 24 зурагтай будгийн ном.', summary_en: '24 colouring pages from Mongolian folk tales.',
    description_mn: 'Хүүхдийн дуртай монгол үлгэрийн баатруудыг будаж, богино өгүүллэгийг уншина. Багш нар ангидаа хэвлэж ашиглаж болно (хувийн болон нэг ангийн хэрэглээ).',
    description_en: 'Colour beloved heroes from Mongolian folk tales and read a short story with each. Teachers may print for one classroom.',
    included_mn: ['24 будах хуудас', 'Үлгэр бүрийн богино өгүүлэмж', 'Нүүр хуудас'],
    included_en: ['24 colouring pages', 'A short story for each tale', 'Cover page'],
    price_mnt: 6900, compare_at_mnt: null, category_id: 'c2', age_min: 3, age_max: 8, page_count: 24, is_bestseller: true,
    published_at: '2026-12-01T00:00:00Z', category: cat[1], themes: [th[2]],
    images: [
      img('p3', '/seed/tales-1.webp', 'gallery', 0, 'Монгол үлгэр будгийн номын нүүр', 'Mongolian Tales colouring book cover'),
      img('p3', '/seed/inside-1.webp', 'inside', 0, 'Будах хуудас', 'Colouring page'),
    ],
  },
  {
    ...base, id: 'p4', slug: 'unegui-deej-temee', is_free_sample: true,
    title_mn: 'Үнэгүй дээж: Тэмээ', title_en: 'Free sample: Camel',
    summary_mn: 'Нэг тэмээний цаасан сквиши загвар. Имэйлээ үлдээгээд үнэгүй аваарай.',
    summary_en: 'One camel paper squishy template. Free when you leave your email.',
    description_mn: 'Манай нууц уутны багцыг туршаад үзээрэй.', description_en: 'Try one of our secret bag kits for free.',
    included_mn: ['1 амьтны загвар', 'Заавар'], included_en: ['1 animal template', 'Instructions'],
    price_mnt: 0, compare_at_mnt: null, category_id: 'c3', age_min: 4, age_max: 10, page_count: 2, is_bestseller: false,
    published_at: '2026-11-11T00:00:00Z', category: cat[2], themes: [th[0]],
    images: [img('p4', '/seed/sample-1.webp', 'gallery', 0, 'Үнэгүй тэмээний загвар', 'Free camel template')],
  },
]

export const demoCategories = cat
export const demoThemes = th
export const demoBundles: Bundle[] = [{
  id: 'b1', slug: '3-iig-2-iin-uneer', title_mn: '3-ыг 2-ын үнээр', title_en: '3 for the price of 2',
  description_mn: 'Дурын 3 багц сонговол хамгийн хямд нь үнэгүй.', description_en: 'Pick any 3 kits and the cheapest one is free.',
  rule: 'buy_x_pay_y', buy_qty: 3, pay_qty: 2, price_mnt: null, active: true, product_ids: ['p1', 'p2', 'p3'],
}]
export const demoReviews: Review[] = []
export const demoContact: ContactSettings = {
  phone: '+976 9911 2233', email: 'hello@tezard.mn', messenger_url: 'https://m.me/', facebook_url: 'https://facebook.com/',
  instagram_url: 'https://instagram.com/', tiktok_url: 'https://tiktok.com/', hours_mn: 'Даваа–Баасан 10:00–19:00', hours_en: 'Mon–Fri 10:00–19:00',
}
export const demoBank: BankSettings = { bank_name: 'Хаан банк', account_name: 'Tezard OS', account_number: '5000 1234 56', iban: 'MN00 0005 0050 0012 3456' }
