import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { ServiceSlug } from '../content'
import { MECHANICS, MechDefs } from '../mechanics'
import type { MechPage } from '../mechanics'
import { MOTION_OK } from '../lib/motion'

const easeOut = (p: number) => 1 - (1 - p) ** 3

// "So funktioniert's": pick a system, move the slider, the drawing follows the finger.
// The first time the drawing comes into view it moves once by itself, so it is clear that
// it can be moved. With reduced motion it simply shows the resting position.
export function Mechanics({ slug }: { slug: ServiceSlug }) {
  const page = MECHANICS[slug]
  return page ? <MechanicsView page={page} /> : null
}

function MechanicsView({ page }: { page: MechPage }) {
  const [active, setActive] = useState(0)
  const system = page.systems[active]
  const [values, setValues] = useState(() => system.controls.map((c) => c.hint))
  const valuesRef = useRef(values)
  valuesRef.current = values
  const frame = useRef(0)
  const figure = useRef<HTMLElement>(null)
  const id = `m${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  const stop = () => cancelAnimationFrame(frame.current)

  const tween = useCallback((from: number[], to: number[], ms: number, delay = 0, done?: () => void) => {
    cancelAnimationFrame(frame.current)
    const t0 = performance.now() + delay
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / ms))
      const e = easeOut(p)
      setValues(from.map((f, i) => f + (to[i] - f) * e))
      if (p < 1) frame.current = requestAnimationFrame(tick)
      else done?.()
    }
    frame.current = requestAnimationFrame(tick)
  }, [])

  // Show the movement of system i: from its start to its resting position.
  const demo = useCallback(
    (i: number, delay: number) => {
      const s = page.systems[i]
      const from = s.controls.map((c) => c.start)
      const to = s.controls.map((c) => c.hint)
      const back = s.springBack ? () => tween(to, from, 700, 500) : undefined
      tween(from, to, 1000, delay, back)
    },
    [page, tween],
  )

  useEffect(() => {
    const el = figure.current
    if (!el || !matchMedia(MOTION_OK).matches) return
    const first = page.systems[0]
    setValues(first.controls.map((c) => c.start))
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        demo(0, 150)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [page, demo])

  const select = (i: number) => {
    if (i === active) return
    stop()
    setActive(i)
    const s = page.systems[i]
    if (matchMedia(MOTION_OK).matches) {
      setValues(s.controls.map((c) => c.start))
      demo(i, 120)
    } else {
      setValues(s.controls.map((c) => c.hint))
    }
  }

  const onInput = (ci: number, v: number) => {
    stop()
    setValues((old) => old.map((x, j) => (j === ci ? v : x)))
  }

  // Let go of the swing door and it closes again.
  const release = () => {
    if (!system.springBack) return
    const rest = system.controls.map((c) => c.start)
    if (matchMedia(MOTION_OK).matches) tween(valuesRef.current, rest, 700, 150)
    else setValues(rest)
  }

  return (
    <section className="mech" aria-labelledby="mech-title">
      <div className="mech-text">
        <p className="label star-rule">So funktioniert’s</p>
        <h2 id="mech-title" className="mech-title poster">
          {page.title}
        </h2>
        <p className="mech-intro">{page.intro}</p>
        {page.systems.length > 1 && (
          <p className="mech-pick" aria-hidden="true">
            {page.systems.length} Systeme – wählen Sie eins aus
          </p>
        )}
        {page.systems.length > 1 && (
          <ul className="mech-list" aria-label="Systeme">
            {page.systems.map((s, i) => (
              <li key={s.name}>
                <button type="button" className="mech-tab" aria-pressed={i === active} onClick={() => select(i)}>
                  <span className="mech-tab-no" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <span className="mech-tab-name">{s.name}</span>
                  <span className="mech-tab-dot" aria-hidden="true" />
                  <span className="mech-tab-more">
                    <span className="mech-tab-text">{s.text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <figure ref={figure} className="mech-figure">
        <div className="mech-stage" key={active}>
          <svg className="mech-svg" viewBox="0 0 480 320" role="img" aria-label={`${system.name}: ${system.caption}`}>
            <MechDefs id={id} />
            {system.draw(values, id)}
          </svg>
        </div>
        <div className="mech-controls">
          {system.controls.map((c, ci) => {
            const v = values[ci] ?? c.hint
            const fill = ((v - c.min) / (c.max - c.min)) * 100
            return (
              <div key={`${active}-${c.label}`} className="mech-control">
                <label className="mech-control-label label" htmlFor={`${id}-r${ci}`}>
                  {c.label}
                </label>
                <input
                  id={`${id}-r${ci}`}
                  className="mech-range"
                  type="range"
                  min={c.min}
                  max={c.max}
                  step={(c.max - c.min) / 100}
                  value={v}
                  style={{ '--fill': `${fill}%` } as CSSProperties}
                  aria-valuetext={c.text?.(v)}
                  onChange={(e) => onInput(ci, Number(e.target.value))}
                  onPointerDown={stop}
                  onPointerUp={release}
                  onKeyUp={release}
                  onBlur={release}
                />
                {c.ends && (
                  <span className="mech-ends" aria-hidden="true">
                    <span>{c.ends[0]}</span>
                    <span>{c.ends[1]}</span>
                  </span>
                )}
              </div>
            )
          })}
        </div>
        <figcaption className="mech-caption">{system.caption}</figcaption>
      </figure>
    </section>
  )
}
