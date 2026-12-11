'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { cart, useCart, type CartItem } from '@/lib/cart-store'
import { track } from '@/lib/track'

type Labels = { add: string; inCart: string; buyNow: string; cartHref: string }

/** Add-to-cart + Buy now. Also renders the sticky mobile buy bar once the main button scrolls away. */
export function AddToCart({ item, labels, priceText, title }: { item: CartItem; labels: Labels; priceText: string; title: string }) {
  const items = useCart()
  const router = useRouter()
  const inCart = items.some((i) => i.id === item.id)
  const ref = useRef<HTMLDivElement>(null)
  const [showSticky, setShowSticky] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const add = () => {
    if (!inCart) {
      cart.add(item)
      track('AddToCart', { value: item.price, ids: [item.id] })
    }
  }
  const buyNow = () => { add(); router.push(labels.cartHref) }

  return (
    <>
      <div className="buybox" ref={ref}>
        <button className="btn" onClick={buyNow}>{labels.buyNow}</button>
        <button className="btn ghost" onClick={inCart ? () => router.push(labels.cartHref) : add} aria-live="polite">
          {inCart ? `✓ ${labels.inCart}` : labels.add}
        </button>
      </div>
      <div className={`sticky-buy${showSticky ? ' show' : ''}`} aria-hidden={!showSticky}>
        <span className="t">{title}</span>
        <span className="price" style={{ fontSize: 17 }}>{priceText}</span>
        <button className="btn small" onClick={buyNow} tabIndex={showSticky ? 0 : -1}>{labels.buyNow}</button>
      </div>
    </>
  )
}
