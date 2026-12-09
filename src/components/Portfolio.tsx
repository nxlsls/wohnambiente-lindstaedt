import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { WORKS } from '../portfolio'
import type { Work } from '../portfolio'
import { MOTION_OK } from '../lib/motion'
import { Photo } from './Photo'

const pad = (n: number) => String(n).padStart(2, '0')

function WorkCard({ work, index }: { work: Work; index: number }) {
  const [showBefore, setShowBefore] = useState(false)
  const { after, before } = work
  const inset = showBefore ? after : before
  return (
    <li className="work" style={{ '--ar': after.width / after.height } as CSSProperties}>
      <figure>
        <div className="work-photo">
          <Photo name={after.name} width={after.width} sizes="(min-width: 768px) 40vw, 84vw" alt={after.alt} />
          {before && (
            <Photo
              className={`work-photo-before${showBefore ? ' is-shown' : ''}`}
              name={before.name}
              width={before.width}
              sizes="(min-width: 768px) 40vw, 84vw"
              alt={showBefore ? before.alt : ''}
            />
          )}
          {before && inset && (
            <button
              type="button"
              className="work-switch"
              aria-pressed={showBefore}
              onClick={() => setShowBefore(!showBefore)}
              aria-label={showBefore ? `${work.title}: wieder das Ergebnis zeigen` : `${work.title}: ${before.label === 'Vorher' ? 'Zustand vorher' : 'Foto aus der Arbeit'} zeigen`}
            >
              <img src={`/photos/${inset.name}-sm.webp`} alt="" width={Math.round(inset.width / 2)} height={Math.round(inset.height / 2)} loading="lazy" decoding="async" />
              <span className="work-switch-label label">{showBefore ? 'Nachher' : before.label}</span>
            </button>
          )}
          {showBefore && before && <span className="work-state label">{before.label}</span>}
        </div>
        <figcaption className="work-caption">
          <span className="work-no label" aria-hidden="true">
            {pad(index + 1)}
          </span>
          <span className="work-title poster">{work.title}</span>
          <span className="work-text">{work.text}</span>
        </figcaption>
      </figure>
    </li>
  )
}

type Props = {
  title?: string
  intro?: string
  /** On the start page the section links on to the upholstery page. */
  linkToPage?: boolean
}

// Finished upholstery work as a strip of photos to swipe through (scroll snap, no library).
// Where there is a "before" photo, a small picture in the corner switches between before and after.
export function Portfolio({ title = 'Aus meiner Werkstatt', intro, linkToPage }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const update = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const items = [...track.querySelectorAll<HTMLElement>('.work')]
    const left = track.scrollLeft
    let idx = 0
    items.forEach((el, i) => {
      if (el.offsetLeft - items[0].offsetLeft <= left + 8) idx = i
    })
    const end = left + track.clientWidth >= track.scrollWidth - 8
    setCurrent(end ? items.length - 1 : idx)
    setAtStart(left <= 8)
    setAtEnd(end)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    update()
    track.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      track.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  const go = (dir: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    const items = [...track.querySelectorAll<HTMLElement>('.work')]
    const target = items[Math.max(0, Math.min(items.length - 1, current + dir))]
    track.scrollTo({ left: target.offsetLeft - items[0].offsetLeft, behavior: matchMedia(MOTION_OK).matches ? 'smooth' : 'auto' })
  }

  return (
    <section id="arbeiten" tabIndex={-1} className="works" aria-labelledby="arbeiten-title">
      <div className="works-head">
        <div>
          <p className="label star-rule">Vorher und nachher</p>
          <h2 id="arbeiten-title" className="section-title poster">
            {title}
          </h2>
        </div>
        <div className="works-intro">
          <p>
            {intro ??
              'Sofas, Sessel und Stühle, die ich neu gepolstert und bezogen habe. Tippen Sie auf das kleine Bild, um den Zustand vorher zu sehen.'}
          </p>
          {linkToPage && (
            <a className="text-link label" href="/polsterei">
              Mehr zur Polsterei <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>

      <div ref={trackRef} className="works-track" tabIndex={0} role="region" aria-label="Arbeiten – zur Seite wischen oder mit den Pfeiltasten blättern">
        <ul className="works-list">
          {WORKS.map((work, i) => (
            <WorkCard key={work.title} work={work} index={i} />
          ))}
        </ul>
      </div>

      <div className="works-controls">
        <p className="works-count label" aria-live="polite">
          {pad(current + 1)} <span aria-hidden="true">/</span>
          <span className="sr-only"> von </span> {pad(WORKS.length)}
        </p>
        <div className="works-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${(current + 1) / WORKS.length})` }} />
        </div>
        <div className="works-buttons">
          <button type="button" className="works-btn" onClick={() => go(-1)} disabled={atStart} aria-label="Vorherige Arbeit">
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" className="works-btn" onClick={() => go(1)} disabled={atEnd} aria-label="Nächste Arbeit">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  )
}
