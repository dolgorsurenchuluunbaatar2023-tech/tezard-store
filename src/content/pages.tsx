/**
 * Help and legal pages, in Mongolian and English.
 * Edit the text here. Have a lawyer review the legal pages before launch: these are sensible starting drafts.
 */
import type { ContactSettings } from '@/lib/types'

export type InfoKey = 'faq' | 'how-to-print' | 'contact' | 'refund-policy' | 'terms' | 'privacy'
type Page = { title: string; description: string; body: (c: ContactSettings) => React.ReactNode }

export const faq = {
  mn: [
    ['Хэрхэн хэвлэх вэ?', 'PDF-ээ нээгээд хэвлэх цонхонд “100%” эсвэл “Actual size” сонгоно. A4 цаас ашиглана. “Fit to page” сонговол хэмжээ жижгэрнэ.'],
    ['Хувилах газар хэвлүүлж болох уу?', 'Тийм. Утсан дээрх PDF-ээ хувилах газарт Messenger эсвэл флашаар өгөөд “100% хэмжээгээр, A4” гэж хэлээрэй.'],
    ['Төлбөр төлсний дараа файл хэзээ ирэх вэ?', 'QPay-ээр төлмөгц шууд татах хуудас нээгдэж, линк имэйлээр очно. Дансаар шилжүүлсэн бол бид шалгаад баталгаажуулмагц очно.'],
    ['Линкийн хугацаа дуусвал яах вэ?', '“Миний татаж авсан” хэсэгт худалдаж авсан имэйлээрээ нэвтэрч, хүссэн үедээ дахин татна.'],
    ['Буцаалт хийдэг үү?', 'Дижитал бараа тул татаж авсны дараа буцаалт хийх боломжгүй. Харин файл ажиллахгүй, буруу файл ирсэн бол 7 хоногийн дотор бичвэл бүрэн буцаан олгоно.'],
    ['Ангидаа хэвлэж болох уу?', 'Нэг багш өөрийн нэг ангид хэвлэж хэрэглэж болно. Файлыг дамжуулах, зарах, олон нийтэд нийтлэхийг хориглоно.'],
  ],
  en: [
    ['How do I print?', 'Open the PDF and in the print window choose “100%” or “Actual size”. Use A4 paper. “Fit to page” makes things smaller.'],
    ['Can I print at a copy shop?', 'Yes. Send the PDF from your phone by Messenger or USB and ask for “100% size, A4”.'],
    ['When do I get my files?', 'Right after QPay payment the download page opens and the link is emailed. Bank transfers are sent once we confirm them.'],
    ['What if my link expires?', 'Sign in to My Downloads with the email you bought with and download again any time.'],
    ['Do you give refunds?', 'Digital files can’t be returned once downloaded. If a file is broken or wrong, message us within 7 days for a full refund.'],
    ['Can I print for my class?', 'A teacher may print for their own single classroom. Sharing, reselling or posting the files is not allowed.'],
  ],
} as const

const P = ({ children }: { children: React.ReactNode }) => <p>{children}</p>

export const pages: Record<'mn' | 'en', Record<InfoKey, Page>> = {
  mn: {
    faq: { title: 'Түгээмэл асуулт', description: 'Хэвлэх, төлбөр, татах, буцаалтын талаарх түгээмэл асуултууд.', body: () => null },
    'how-to-print': {
      title: 'Хэрхэн хэвлэх вэ',
      description: 'Tezard.OS PDF-ийг гэртээ эсвэл хувилах газар зөв хэмжээгээр хэвлэх заавар.',
      body: () => (<>
        <h2>Гэртээ хэвлэх</h2>
        <ol><li>Татсан PDF-ээ нээнэ.</li><li>Хэвлэх (Print) цонхыг нээнэ.</li><li>Хэмжээ: <b>100%</b> эсвэл <b>Actual size</b> сонгоно. “Fit to page” бүү сонгоорой.</li><li>Цаас: <b>A4</b>. Сквишид 120–160 гр/м² цаас илүү тохиромжтой.</li><li>Өнгөт хуудсыг өнгөтөөр, будах хуудсыг хар цагаанаар хэвлэж болно.</li></ol>
        <h2>Хувилах газар</h2>
        <P>PDF-ээ утаснаасаа Messenger эсвэл флашаар өгөөд “A4, 100% хэмжээгээр” гэж хэлнэ.</P>
        <h2>Утаснаас шууд</h2>
        <P>iPhone: PDF-ээ нээгээд Share → Print. Android: ⋮ → Print. Хэмжээг “Actual size” болгоно.</P>
      </>),
    },
    contact: {
      title: 'Холбоо барих', description: 'Tezard.OS-той холбогдох утас, имэйл, Messenger.',
      body: (c) => (<>
        <P>Асуулт байвал хамгийн хурдан нь Messenger: <a href={c.messenger_url}>{c.messenger_url}</a></P>
        <P>Утас: <a href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a><br />Имэйл: <a href={`mailto:${c.email}`}>{c.email}</a><br />Цагийн хуваарь: {c.hours_mn}</P>
      </>),
    },
    'refund-policy': {
      title: 'Буцаалтын бодлого', description: 'Дижитал бүтээгдэхүүний буцаалтын нөхцөл.',
      body: (c) => (<>
        <P>Манай бүтээгдэхүүн татаж авдаг дижитал файл тул татаж авсны дараа буцаах боломжгүй.</P>
        <h2>Бүрэн буцаан олгох тохиолдол</h2>
        <ul><li>Файл нээгдэхгүй, гэмтэлтэй байх</li><li>Худалдаж авсан бүтээгдэхүүнээс өөр файл ирэх</li><li>Нэг бүтээгдэхүүнийг санамсаргүй давхар төлсөн байх</li></ul>
        <P>Ийм тохиолдолд худалдан авснаас хойш 7 хоногийн дотор захиалгын дугаараа бичээд <a href={`mailto:${c.email}`}>{c.email}</a> эсвэл Messenger-ээр хандана уу. Бид 3 ажлын өдрийн дотор шийдвэрлэнэ.</P>
      </>),
    },
    terms: {
      title: 'Үйлчилгээний нөхцөл', description: 'Tezard.OS вэбсайт болон хувийн хэрэглээний лицензийн нөхцөл.',
      body: () => (<>
        <h2>Хувийн хэрэглээний лиценз</h2>
        <P>Худалдан авалт бүр танд файлыг өөрийн гэр бүл эсвэл нэг ангидаа хязгааргүй хэвлэж хэрэглэх эрх олгоно.</P>
        <h2>Зөвшөөрөхгүй</h2>
        <ul><li>Файлыг бусдад дамжуулах, интернэтэд нийтлэх</li><li>Хэвлэсэн эсвэл дижитал хувилбарыг худалдах</li><li>Загварыг өөрчилж өөрийн бүтээгдэхүүн болгон зарах</li></ul>
        <h2>Зохиогчийн эрх</h2>
        <P>Бүх зураг, загвар Tezard.OS-ийн өмч бөгөөд зохиогчийн эрхээр хамгаалагдсан.</P>
        <h2>Төлбөр</h2>
        <P>Үнэ төгрөгөөр (₮) илэрхийлэгдэнэ. Төлбөрийг QPay эсвэл дансаар хүлээн авна.</P>
      </>),
    },
    privacy: {
      title: 'Нууцлалын бодлого', description: 'Tezard.OS таны мэдээллийг хэрхэн ашигладаг тухай.',
      body: (c) => (<>
        <h2>Бид юу цуглуулдаг вэ</h2>
        <ul><li>Имэйл, утасны дугаар: захиалга, татах линк илгээх, тусламж үзүүлэхэд</li><li>Захиалгын түүх: “Миний татаж авсан” хэсэгт</li><li>Нэргүй статистик (Umami) болон Facebook Pixel: зар сурталчилгааны үр дүнг хэмжихэд</li></ul>
        <h2>Бид юу хийдэггүй вэ</h2>
        <P>Таны мэдээллийг худалдахгүй. Картын мэдээлэл манай сервер дээр огт хадгалагддаггүй (төлбөрийг банк, QPay хийнэ).</P>
        <h2>Таны эрх</h2>
        <P>Мэдээллээ устгуулах, мэдээллийн захидлаас гарах бол <a href={`mailto:${c.email}`}>{c.email}</a> руу бичнэ үү.</P>
      </>),
    },
  },
  en: {
    faq: { title: 'Frequently asked questions', description: 'Common questions about printing, payment, downloads and refunds.', body: () => null },
    'how-to-print': {
      title: 'How to print', description: 'How to print Tezard.OS PDFs at the right size at home or at a copy shop.',
      body: () => (<>
        <h2>At home</h2>
        <ol><li>Open the downloaded PDF.</li><li>Open the Print window.</li><li>Scale: choose <b>100%</b> or <b>Actual size</b>. Don’t choose “Fit to page”.</li><li>Paper: <b>A4</b>. 120–160 gsm card makes sturdier squishies.</li><li>Colour pages in colour, colour-in pages in black and white.</li></ol>
        <h2>At a copy shop</h2>
        <P>Send the PDF from your phone by Messenger or USB and ask for “A4, 100% size”.</P>
        <h2>Straight from your phone</h2>
        <P>iPhone: open the PDF, Share → Print. Android: ⋮ → Print. Set the size to “Actual size”.</P>
      </>),
    },
    contact: {
      title: 'Contact', description: 'Phone, email and Messenger for Tezard.OS.',
      body: (c) => (<>
        <P>The fastest way to reach us is Messenger: <a href={c.messenger_url}>{c.messenger_url}</a></P>
        <P>Phone: <a href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a><br />Email: <a href={`mailto:${c.email}`}>{c.email}</a><br />Hours: {c.hours_en}</P>
      </>),
    },
    'refund-policy': {
      title: 'Refund policy', description: 'Refund terms for digital products.',
      body: (c) => (<>
        <P>Our products are downloadable files, so they can’t be returned once downloaded.</P>
        <h2>We refund in full when</h2>
        <ul><li>A file won’t open or is damaged</li><li>You received a different file from the one you bought</li><li>You accidentally paid twice for the same product</li></ul>
        <P>Message us within 7 days of purchase with your order number at <a href={`mailto:${c.email}`}>{c.email}</a> or on Messenger. We resolve it within 3 business days.</P>
      </>),
    },
    terms: {
      title: 'Terms of use', description: 'Terms for the Tezard.OS website and the personal-use license.',
      body: () => (<>
        <h2>Personal-use license</h2>
        <P>Each purchase lets you print the files as often as you like for your own family or one classroom.</P>
        <h2>Not allowed</h2>
        <ul><li>Sharing the files or posting them online</li><li>Selling printed or digital copies</li><li>Changing the designs and selling them as your own</li></ul>
        <h2>Copyright</h2>
        <P>All artwork and templates belong to Tezard.OS and are protected by copyright.</P>
        <h2>Payment</h2>
        <P>Prices are in Mongolian tögrög (₮). We accept QPay and bank transfer.</P>
      </>),
    },
    privacy: {
      title: 'Privacy policy', description: 'How Tezard.OS uses your information.',
      body: (c) => (<>
        <h2>What we collect</h2>
        <ul><li>Email and phone: to send orders and download links and to help you</li><li>Order history: for My Downloads</li><li>Anonymous statistics (Umami) and Facebook Pixel: to measure our ads</li></ul>
        <h2>What we don’t do</h2>
        <P>We never sell your data. Card details never touch our servers (banks and QPay handle payment).</P>
        <h2>Your rights</h2>
        <P>To delete your data or unsubscribe from emails, write to <a href={`mailto:${c.email}`}>{c.email}</a>.</P>
      </>),
    },
  },
}
