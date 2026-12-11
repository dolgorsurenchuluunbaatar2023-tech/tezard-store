'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

type Img = { src: string; alt: string; w: number; h: number }

/** Swipeable gallery with thumbnails, arrow keys, and a full-screen zoom view (pinch to zoom on phones). */
export function Gallery({ images, labels }: { images: Img[]; labels: { zoom: string; prev: string; next: string; close: string } }) {
  const track = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState<number | null>(null)

  const go = (n: number) => {
    const t = track.current
    if (!t) return
    const k = (n + images.length) % images.length
    t.scrollTo({ left: k * t.clientWidth, behavior: 'smooth' })
  }
  useEffect(() => {
    const t = track.current
    if (!t) return
    const onScroll = () => setI(Math.round(t.scrollLeft / Math.max(1, t.clientWidth)))
    t.addEventListener('scroll', onScroll, { passive: true })
    return () => t.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (zoom === null) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(null)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [zoom])

  if (images.length === 0) return null
  return (
    <div className="gallery">
      <div className="main">
        <div className="track" ref={track} tabIndex={0} aria-roledescription="carousel"
          onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1) }}>
          {images.map((im, k) => (
            <div className="slide" key={im.src + k}>
              <button onClick={() => setZoom(k)} aria-label={`${labels.zoom}: ${im.alt}`}>
                <Image src={im.src} alt={im.alt} width={im.w} height={im.h} priority={k === 0}
                  sizes="(min-width:900px) 600px, 100vw" />
              </button>
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="arrows">
            <button onClick={() => go(i - 1)} aria-label={labels.prev}>‹</button>
            <button onClick={() => go(i + 1)} aria-label={labels.next}>›</button>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((im, k) => (
            <button key={im.src + k} onClick={() => go(k)} aria-current={k === i} aria-label={im.alt}>
              <Image src={im.src} alt="" width={128} height={128} />
            </button>
          ))}
        </div>
      )}
      {zoom !== null && (
        <div className="zoom" role="dialog" aria-modal="true" aria-label={labels.zoom} onClick={() => setZoom(null)}>
          <div className="stage" onClick={(e) => e.stopPropagation()}>
            <Image src={images[zoom].src} alt={images[zoom].alt} width={images[zoom].w * 2} height={images[zoom].h * 2} sizes="200vw" quality={90} />
          </div>
          <button className="btn small blue x" onClick={() => setZoom(null)} autoFocus>{labels.close}</button>
        </div>
      )}
    </div>
  )
}
