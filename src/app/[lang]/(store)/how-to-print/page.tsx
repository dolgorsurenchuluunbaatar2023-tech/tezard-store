import { InfoPage, infoMeta } from '@/components/InfoPage'

export const generateMetadata = () => infoMeta('how-to-print')
export default function Page() {
  return <InfoPage k="how-to-print" />
}
