-- Tezard.OS sample data: 3 products, 1 free sample, a "3 for 2" bundle, a discount code, contact + bank settings.
-- Run after 0001_schema.sql (SQL Editor › New query › paste › Run). Safe to run once.
-- Images point to /seed/*.webp placeholders shipped in the site; replace them with your real photos in Admin.

insert into public.categories (id, slug, name_mn, name_en, position) values
  ('11111111-0000-0000-0000-000000000001', 'craft-kits', 'Гар урлалын багц', 'Craft kits', 1),
  ('11111111-0000-0000-0000-000000000002', 'coloring-books', 'Будгийн ном', 'Coloring books', 2),
  ('11111111-0000-0000-0000-000000000003', 'printables', 'Хэвлэх материал', 'Printables', 3);

insert into public.themes (id, slug, name_mn, name_en) values
  ('22222222-0000-0000-0000-000000000001', 'animals', 'Амьтад', 'Animals'),
  ('22222222-0000-0000-0000-000000000002', 'ocean', 'Далай', 'Ocean'),
  ('22222222-0000-0000-0000-000000000003', 'mongolian-tales', 'Монгол үлгэр', 'Mongolian tales');

insert into public.products (id, slug, title_mn, title_en, summary_mn, summary_en, description_mn, description_en,
  included_mn, included_en, price_mnt, compare_at_mnt, category_id, age_min, age_max, page_count, is_bestseller,
  status, published_at, seo_title_mn, seo_title_en, seo_desc_mn, seo_desc_en) values
('33333333-0000-0000-0000-000000000001', 'nuuts-uut-goviin-naizuud-1',
 'Нууц уут: Говийн найзууд #1', 'Secret Bag: Gobi Friends #1',
 'Цаасан сквиши хийх 6 амьтан, нууц уутанд савлах хэвлэмэл багц.',
 'A printable kit to make 6 paper squishy animals and pack them in surprise bags.',
 'Тэмээ, ямаа, тарвага зэрэг говийн 6 найзыг хайчилж, будаж, дүүргээд нууц уутанд хийнэ. Нэг удаа худалдаж аваад гэртээ хэдэн ч удаа хэвлэж болно.',
 'Cut, colour and stuff six Gobi friends (camel, goat, marmot and more), then hide them in surprise bags. Buy once and print as many times as you like at home.',
 array['6 амьтны загвар (өнгөт + будах хувилбар)','12 нууц уутны нүүр','Алхам алхмаар заавар','Хэвлэх зөвлөмж'],
 array['6 animal templates (colour + colour-in versions)','12 surprise bag covers','Step-by-step instructions','Printing tips'],
 9900, 12900, '11111111-0000-0000-0000-000000000001', 5, 10, 12, true, 'published', now() - interval '20 days',
 'Нууц уут: Говийн найзууд #1 — хэвлэх цаасан сквиши багц', 'Secret Bag: Gobi Friends #1 — printable paper squishy kit',
 'Хүүхдэд зориулсан 6 говийн амьтны цаасан сквиши, нууц уутны хэвлэмэл багц. A4, 12 хуудас. Шууд татаж авна.',
 'Printable paper squishy kit with 6 Gobi animals and surprise bags for kids. A4, 12 pages. Instant download.'),
('33333333-0000-0000-0000-000000000002', 'nuuts-uut-dalain-amitad',
 'Нууц уут: Далайн амьтад', 'Secret Bag: Ocean Friends',
 'Халим, наймаалж, мэлхий загас: 5 далайн найзтай нууц уутны багц.',
 'Whale, octopus, pufferfish: a surprise bag kit with 5 ocean friends.',
 'Далайн 5 найзыг цаасаар хийж, нууц уутанд савлана. Сургуулийн өмнөх болон бага ангийн хүүхдэд тохиромжтой.',
 'Make five ocean friends from paper and pack them in surprise bags. Great for preschool and early primary.',
 array['5 амьтны загвар','10 нууц уутны нүүр','Заавар','Хэвлэх зөвлөмж'],
 array['5 animal templates','10 surprise bag covers','Instructions','Printing tips'],
 9900, null, '11111111-0000-0000-0000-000000000001', 4, 9, 10, false, 'published', now() - interval '3 days',
 null, null, null, null),
('33333333-0000-0000-0000-000000000003', 'ongot-nom-mongol-ulger',
 'Будгийн ном: Монгол үлгэр', 'Coloring Book: Mongolian Tales',
 'Монгол ардын үлгэрийн 24 зурагтай будгийн ном.',
 '24 colouring pages from Mongolian folk tales.',
 'Хүүхдийн дуртай монгол үлгэрийн баатруудыг будаж, богино өгүүллэгийг уншина. Багш нар ангидаа хэвлэж ашиглаж болно (хувийн болон нэг ангийн хэрэглээ).',
 'Colour beloved heroes from Mongolian folk tales and read a short story with each. Teachers may print for one classroom.',
 array['24 будах хуудас','Үлгэр бүрийн богино өгүүлэмж','Нүүр хуудас'],
 array['24 colouring pages','A short story for each tale','Cover page'],
 6900, null, '11111111-0000-0000-0000-000000000002', 3, 8, 24, true, 'published', now() - interval '10 days',
 null, null, null, null),
('33333333-0000-0000-0000-000000000004', 'unegui-deej-temee',
 'Үнэгүй дээж: Тэмээ', 'Free sample: Camel',
 'Нэг тэмээний цаасан сквиши загвар. Имэйлээ үлдээгээд үнэгүй аваарай.',
 'One camel paper squishy template. Free when you leave your email.',
 'Манай нууц уутны багцыг туршаад үзээрэй.', 'Try one of our secret bag kits for free.',
 array['1 амьтны загвар','Заавар'], array['1 animal template','Instructions'],
 0, null, '11111111-0000-0000-0000-000000000003', 4, 10, 2, false, 'published', now() - interval '30 days',
 null, null, null, null);

update public.products set is_free_sample = true where id = '33333333-0000-0000-0000-000000000004';

insert into public.product_themes (product_id, theme_id) values
  ('33333333-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001'),
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001'),
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000002'),
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000003'),
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000001');

insert into public.product_images (product_id, path, kind, alt_mn, alt_en, width, height, position) values
  ('33333333-0000-0000-0000-000000000001', '/seed/gobi-1.webp', 'gallery', 'Говийн найзууд багцын нүүр', 'Gobi Friends kit cover', 1200, 1200, 0),
  ('33333333-0000-0000-0000-000000000001', '/seed/gobi-2.webp', 'gallery', 'Хийж дууссан цаасан сквишинууд', 'Finished paper squishies', 1200, 1200, 1),
  ('33333333-0000-0000-0000-000000000001', '/seed/inside-1.webp', 'inside', 'Тэмээний загвар хуудас', 'Camel template page', 900, 1273, 0),
  ('33333333-0000-0000-0000-000000000001', '/seed/inside-2.webp', 'inside', 'Нууц уутны нүүр', 'Bag cover page', 900, 1273, 1),
  ('33333333-0000-0000-0000-000000000001', '/seed/inside-3.webp', 'inside', 'Заавар', 'Instructions page', 900, 1273, 2),
  ('33333333-0000-0000-0000-000000000002', '/seed/ocean-1.webp', 'gallery', 'Далайн амьтад багцын нүүр', 'Ocean Friends kit cover', 1200, 1200, 0),
  ('33333333-0000-0000-0000-000000000002', '/seed/inside-2.webp', 'inside', 'Загвар хуудас', 'Template page', 900, 1273, 0),
  ('33333333-0000-0000-0000-000000000003', '/seed/tales-1.webp', 'gallery', 'Монгол үлгэр будгийн номын нүүр', 'Mongolian Tales colouring book cover', 1200, 1200, 0),
  ('33333333-0000-0000-0000-000000000003', '/seed/inside-1.webp', 'inside', 'Будах хуудас', 'Colouring page', 900, 1273, 0),
  ('33333333-0000-0000-0000-000000000004', '/seed/sample-1.webp', 'gallery', 'Үнэгүй тэмээний загвар', 'Free camel template', 1200, 1200, 0);

-- Product PDFs live in the private 'product-files' bucket. `npm run seed:files` uploads demo PDFs to these paths.
insert into public.product_files (product_id, storage_path, file_name, size_bytes) values
  ('33333333-0000-0000-0000-000000000001', 'seed/goviin-naizuud-1.pdf', 'Tezard-Goviin-naizuud-1.pdf', null),
  ('33333333-0000-0000-0000-000000000002', 'seed/dalain-amitad.pdf', 'Tezard-Dalain-amitad.pdf', null),
  ('33333333-0000-0000-0000-000000000003', 'seed/mongol-ulger.pdf', 'Tezard-Mongol-ulger.pdf', null),
  ('33333333-0000-0000-0000-000000000004', 'seed/unegui-deej-temee.pdf', 'Tezard-Unegui-deej.pdf', null);

insert into public.bundles (id, slug, title_mn, title_en, description_mn, description_en, rule, buy_qty, pay_qty) values
  ('44444444-0000-0000-0000-000000000001', '3-iig-2-iin-uneer', '3-ыг 2-ын үнээр', '3 for the price of 2',
   'Дурын 3 багц сонговол хамгийн хямд нь үнэгүй.', 'Pick any 3 kits and the cheapest one is free.',
   'buy_x_pay_y', 3, 2);
insert into public.bundle_items (bundle_id, product_id) values
  ('44444444-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001'),
  ('44444444-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000002'),
  ('44444444-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003');

insert into public.discount_codes (code, kind, value, min_subtotal_mnt) values ('TEZARD10', 'percent', 10, 0);

insert into public.reviews (product_id, name, rating, body, status) values
  ('33333333-0000-0000-0000-000000000001', 'Жишээ сэтгэгдэл', 5, 'Энэ бол жишээ сэтгэгдэл. Жинхэнэ худалдан авагчдын сэтгэгдэл ирэхэд устгаарай.', 'approved');

insert into public.store_settings (key, value) values
  ('public.contact', '{"phone":"+976 9911 2233","email":"hello@example.mn","messenger_url":"https://m.me/your-page","facebook_url":"https://facebook.com/your-page","instagram_url":"https://instagram.com/your-page","tiktok_url":"https://tiktok.com/@your-page","hours_mn":"Даваа–Баасан 10:00–19:00","hours_en":"Mon–Fri 10:00–19:00"}'),
  ('public.bank', '{"bank_name":"Хаан банк","account_name":"Tezard OS","account_number":"5000 1234 56","iban":"MN00 0005 0050 0012 3456"}');
