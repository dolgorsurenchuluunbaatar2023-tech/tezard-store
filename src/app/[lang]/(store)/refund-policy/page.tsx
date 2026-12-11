import { InfoPage, infoMeta } from '@/components/InfoPage'

export const generateMetadata = () => infoMeta('refund-policy')
export default function Page() {
  return <InfoPage k="refund-policy" />
}
