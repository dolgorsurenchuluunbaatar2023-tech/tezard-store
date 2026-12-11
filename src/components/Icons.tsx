import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

export const CartIcon = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" /><circle cx="10" cy="20.5" r="1.3" /><circle cx="17" cy="20.5" r="1.3" /></svg>)
export const UserIcon = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>)
export const MenuIcon = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>)
export const CloseIcon = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>)
export const BoltIcon = (p: P) => (<svg viewBox="0 0 32 32" {...base} {...p}><rect x="4" y="4" width="24" height="24" rx="8" fill="#fff4d6" stroke="none" /><path d="M17 7l-7 11h6l-1 7 7-11h-6z" fill="currentColor" /></svg>)
export const ShieldIcon = (p: P) => (<svg viewBox="0 0 32 32" {...base} {...p}><rect x="4" y="4" width="24" height="24" rx="8" fill="#e7eefc" stroke="none" /><path d="M16 8l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9v-5z" /><path d="M12.5 16l2.5 2.5 4.5-4.5" /></svg>)
export const PrinterIcon = (p: P) => (<svg viewBox="0 0 32 32" {...base} {...p}><rect x="4" y="4" width="24" height="24" rx="8" fill="#fde7e5" stroke="none" /><path d="M11 13V8h10v5M11 21H9a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><rect x="11" y="18" width="10" height="6" rx="1" /></svg>)
export const ChatIcon = (p: P) => (<svg viewBox="0 0 32 32" {...base} {...p}><rect x="4" y="4" width="24" height="24" rx="8" fill="#dcf2e6" stroke="none" /><path d="M9 20.5V11a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-8z" /></svg>)
export const MessengerIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden="true" {...p}><path fill="currentColor" d="M12 2C6.4 2 2 6.1 2 11.5c0 3 1.4 5.6 3.7 7.3V22l3.4-1.9c.9.3 1.9.4 2.9.4 5.6 0 10-4.1 10-9.5S17.6 2 12 2zm1 12.8l-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 4.9-2.7-5.4 5.8z" /></svg>)
export const Logo = (p: P) => (
  <svg viewBox="0 0 40 40" aria-hidden="true" {...p}>
    <rect width="40" height="40" rx="11" fill="#123f97" />
    <path d="M9 24q0-11 11-11t11 11v3q0 4-4 4H13q-4 0-4-4z" fill="#e0a722" />
    <circle cx="16" cy="23" r="1.8" fill="#1b2240" /><circle cx="24" cy="23" r="1.8" fill="#1b2240" />
    <path d="M18 26.5q2 1.6 4 0" stroke="#1b2240" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </svg>
)
