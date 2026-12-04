import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { AnchetaArt } from './Artwork'

// Galería del detalle: se desliza con el dedo (scroll-snap), con flechas o con las miniaturas.
export default function Gallery({ images, name, soldOut }) {
  const track = useRef(null)
  const [index, setIndex] = useState(0)

  // La foto visible sale de qué slide está en pantalla, así el swipe nativo también la actualiza.
  useEffect(() => {
    const el = track.current
    if (!el || images.length < 2) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setIndex(Number(e.target.dataset.index))
      },
      { root: el, threshold: 0.6 },
    )
    el.querySelectorAll('[data-index]').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [images.length])

  function go(i) {
    const el = track.current
    if (!el) return
    const next = (i + images.length) % images.length
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
  }

  if (images.length === 0) {
    return (
      <div className="bb-gallery">
        <div className="bb-gallery-stage">
          <AnchetaArt name={name} className="bb-art-lg" />
        </div>
      </div>
    )
  }

  return (
    <div className={soldOut ? 'bb-gallery is-soldout' : 'bb-gallery'}>
      <div className="bb-gallery-stage">
        <div className="bb-gallery-track" ref={track} tabIndex={-1}>
          {images.map((img, i) => (
            <figure key={img.id} className="bb-gallery-slide" data-index={i}>
              <img
                src={img.url}
                alt={images.length > 1 ? `${name}, foto ${i + 1} de ${images.length}` : name}
                decoding="async"
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            </figure>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className="bb-gallery-nav prev" onClick={() => go(index - 1)} aria-label="Foto anterior">
              <Icon name="chevron-left" />
            </button>
            <button type="button" className="bb-gallery-nav next" onClick={() => go(index + 1)} aria-label="Foto siguiente">
              <Icon name="chevron-right" />
            </button>
            <div className="bb-gallery-dots" aria-hidden="true">
              {images.map((img, i) => (
                <span key={img.id} className={i === index ? 'on' : undefined} />
              ))}
            </div>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="bb-gallery-thumbs">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              className="bb-thumb"
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === index}
              onClick={() => go(i)}
            >
              <img src={img.url} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
