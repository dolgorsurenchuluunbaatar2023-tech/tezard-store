import { InfoPage, infoMeta } from '@/components/InfoPage'

export const generateMetadata = () => infoMeta('contact')
export default function Page() {
  return <InfoPage k="contact" />
}
