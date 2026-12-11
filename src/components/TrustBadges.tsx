import type { Dict } from '@/lib/i18n/mn'
import { BoltIcon, ChatIcon, PrinterIcon, ShieldIcon } from './Icons'

export function TrustBadges({ t }: { t: Dict }) {
  const items = [
    [BoltIcon, t.trust.instant, t.trust.instantSub],
    [ShieldIcon, t.trust.secure, t.trust.secureSub],
    [PrinterIcon, t.trust.print, t.trust.printSub],
    [ChatIcon, t.trust.support, t.trust.supportSub],
  ] as const
  return (
    <div className="trust">
      {items.map(([Icon, title, sub]) => (
        <div key={title}><Icon /><p style={{ margin: 0 }}><b>{title}</b><span>{sub}</span></p></div>
      ))}
    </div>
  )
}
