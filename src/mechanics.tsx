// "So funktioniert's" on the service pages: one hairline drawing per system, moved by a slider.
// Drawings share one 480 × 320 canvas; the window or door sits in the middle, labels left
// and right of it. Every value runs from 0 to 1 (the swing door from -1 to 1).
import type { ReactNode } from 'react'
import type { ServiceSlug } from './content'

type Pt = [number, number]
export type Control = {
  label: string
  min: number
  max: number
  // Where the slider starts when the drawing first moves, and where it comes to rest.
  start: number
  hint: number
  ends?: [string, string]
  text?: (v: number) => string
}
export type MechSystem = {
  name: string
  text: string
  caption: string
  controls: Control[]
  // The swing door closes again by itself once you let go.
  springBack?: boolean
  draw: (v: number[], id: string) => ReactNode
}
export type MechPage = { title: string; intro: string; systems: MechSystem[] }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const rad = (deg: number) => (deg * Math.PI) / 180
const pct = (v: number) => `${Math.round(v * 100)} %`

// A pointer from a part of the drawing to its name.
function Lbl({ at, to, text, side = 'r' }: { at: Pt; to: Pt; text: string; side?: 'l' | 'r' | 'b' }) {
  const [tx, ty] = to
  const pos =
    side === 'r'
      ? { x: tx + 6, y: ty, textAnchor: 'start' as const, dominantBaseline: 'middle' as const }
      : side === 'l'
        ? { x: tx - 6, y: ty, textAnchor: 'end' as const, dominantBaseline: 'middle' as const }
        : { x: tx, y: ty + 15, textAnchor: 'middle' as const }
  return (
    <g className="m-lbl">
      <line x1={at[0]} y1={at[1]} x2={tx} y2={ty} />
      <circle cx={at[0]} cy={at[1]} r={2.2} />
      <text {...pos}>{text}</text>
    </g>
  )
}

// Mesh for fly screens and dots for upholstery foam.
export function MechDefs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-mesh`} width="6" height="6" patternUnits="userSpaceOnUse">
        <path className="m-meshline" d="M6 0H0V6" />
      </pattern>
      <marker id={`${id}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path className="m-ink" d="M0 0.5L8 4L0 7.5z" />
      </marker>
      <pattern id={`${id}-dots`} width="7" height="7" patternUnits="userSpaceOnUse">
        <circle className="m-dot" cx="3.5" cy="3.5" r="0.9" />
      </pattern>
    </defs>
  )
}

// A window seen from outside: frame, glass, sill.
function Win() {
  return (
    <g>
      <rect x={130} y={30} width={220} height={250} />
      <rect className="m-glass" x={142} y={42} width={196} height={226} />
      <path className="m-faint" d="M162 94l34-34M162 122l62-62" />
      <path d="M116 280h248v8H116z" />
    </g>
  )
}

// A flat frame turned about its left edge: u runs across (0..1), w down (0..1).
function swing(x0: number, y0: number, width: number, height: number, deg: number, depth: number) {
  const c = Math.cos(rad(deg))
  const s = Math.sin(rad(deg))
  return (u: number, w: number): Pt => {
    const top = y0 - depth * s * u
    const bottom = y0 + height + depth * s * u
    return [x0 + width * c * u, lerp(top, bottom, w)]
  }
}
const poly = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ')
const quad = (f: (u: number, w: number) => Pt, u0: number, u1: number, w0: number, w1: number) =>
  poly([f(u0, w0), f(u1, w0), f(u1, w1), f(u0, w1)])

/* ---------- Insektenschutz ---------- */

const spannrahmen: MechSystem = {
  name: 'Spannrahmen',
  text: 'Für Fenster, die selten geöffnet werden.',
  caption:
    'Der Spannrahmen sitzt außen auf dem Fensterrahmen, das Fenster öffnen Sie wie gewohnt nach innen. Zum Reinigen nehmen Sie ihn einfach heraus.',
  controls: [{ label: 'Einsetzen', min: 0, max: 1, start: 0, hint: 1, ends: ['draußen', 'eingesetzt'], text: pct }],
  draw: ([t], id) => {
    const dx = (1 - t) * 120
    const dy = -(1 - t) * 18
    return (
      <>
        <Win />
        <Lbl at={[136, 236]} to={[108, 236]} text="Fenster" side="l" />
        <g transform={`translate(${dx} ${dy})`}>
          <rect className="m-acc" x={124} y={24} width={232} height={262} fill={`url(#${id}-mesh)`} />
          <rect className="m-acc" x={132} y={32} width={216} height={246} />
          <Lbl at={[240, 286]} to={[240, 298]} text="Spannrahmen" side="b" />
        </g>
      </>
    )
  },
}

const drehrahmen: MechSystem = {
  name: 'Drehrahmen',
  text: 'Für Dreh-Kipp-Fenster: öffnet wie ein zweiter Fensterflügel.',
  caption:
    'Für Fenster, die Sie oft öffnen: Der Drehrahmen schwenkt wie ein zweiter Fensterflügel zur Seite und hängt an eigenen Scharnieren.',
  controls: [{ label: 'Öffnen', min: 0, max: 1, start: 0, hint: 0.7, ends: ['zu', 'offen'], text: pct }],
  draw: ([t], id) => {
    const f = swing(124, 24, 232, 262, t * 74, 30)
    const [hx, hy] = f(0.97, 0.5)
    return (
      <>
        <Win />
        <polygon className="m-acc" points={quad(f, 0, 1, 0, 1)} fill={`url(#${id}-mesh)`} />
        <polygon className="m-acc" points={quad(f, 0.035, 0.965, 0.03, 0.97)} />
        <line className="m-thick" x1={hx} y1={hy - 12} x2={hx} y2={hy + 12} />
        <rect className="m-ink" x={120} y={58} width={6} height={16} />
        <rect className="m-ink" x={120} y={236} width={6} height={16} />
        <Lbl at={[120, 66]} to={[100, 66]} text="Scharnier" side="l" />
        <Lbl at={[hx, hy]} to={[402, 210]} text="Griff" side="r" />
      </>
    )
  },
}

const pendeltuer: MechSystem = {
  name: 'Pendeltür',
  text: 'Für Terrassen- und Balkontüren, schwingt in beide Richtungen.',
  caption:
    'Die Pendeltür schwingt nach innen und nach außen – mit vollen Händen einfach durchgehen. Lassen Sie den Regler los: Sie schließt von selbst, ein Magnet hält sie zu.',
  springBack: true,
  controls: [
    {
      label: 'Aufdrücken',
      min: -1,
      max: 1,
      start: 0,
      hint: 0.75,
      ends: ['nach innen', 'nach außen'],
      text: (v) => (Math.abs(v) < 0.04 ? 'geschlossen' : v > 0 ? 'nach außen offen' : 'nach innen offen'),
    },
  ],
  draw: ([v], id) => {
    const deg = Math.abs(v) * 66
    const dir = v >= 0 ? 1 : -1
    const f = swing(156, 22, 168, 264, deg, 26 * dir)
    return (
      <>
        <rect x={148} y={14} width={184} height={280} />
        <rect className="m-glass" x={156} y={22} width={168} height={264} />
        <path d="M96 294h288" />
        <path className="m-faint" d="M176 76l40-40M176 104l68-68" />
        <polygon className="m-acc" points={quad(f, 0, 1, 0, 1)} fill={`url(#${id}-mesh)`} />
        <polygon className="m-acc" points={quad(f, 0.04, 0.96, 0.025, 0.975)} />
        <line className="m-acc" x1={f(0, 0.5)[0]} y1={f(0, 0.5)[1]} x2={f(1, 0.5)[0]} y2={f(1, 0.5)[1]} />
        <rect className="m-ink" x={322} y={146} width={4} height={18} />
        <path className="m-dash" d="M206 304q34 12 68 0" markerStart={`url(#${id}-arrow)`} markerEnd={`url(#${id}-arrow)`} />
        <Lbl at={[324, 155]} to={[372, 155]} text="Magnet" side="r" />
        <Lbl at={[154, 60]} to={[124, 60]} text="Scharnier" side="l" />
      </>
    )
  },
}

const lichtschacht: MechSystem = {
  name: 'Lichtschachtabdeckung',
  text: 'Hält Laub, Insekten und Kleintiere aus dem Kellerschacht.',
  caption:
    'Die Abdeckung liegt auf dem Gitterrost des Lichtschachts: Laub, Insekten und Kleintiere bleiben draußen, Licht und Luft kommen weiter ins Kellerfenster.',
  controls: [{ label: 'Auflegen', min: 0, max: 1, start: 0, hint: 1, ends: ['angehoben', 'aufgelegt'], text: pct }],
  draw: ([t], id) => {
    const y = lerp(54, 110, t)
    const bars = Array.from({ length: 15 }, (_, i) => 126 + i * 12)
    const hatch = Array.from({ length: 22 }, (_, i) => 330 + i * 7)
    return (
      <>
        <path d="M40 118H120M316 118H460" />
        <g className="m-faint">
          {hatch.map((x) => (
            <path key={x} d={`M${x} 128l-8 8`} />
          ))}
        </g>
        <rect x={60} y={30} width={60} height={145} />
        <rect x={60} y={235} width={60} height={45} />
        <rect className="m-glass" x={96} y={175} width={10} height={60} />
        <path d="M120 118V270H300V118M300 118h16V286H120" />
        {bars.map((x) => (
          <rect key={x} className="m-ink" x={x} y={115} width={3} height={6} />
        ))}
        <path className="m-faint" d="M122 121H298" />
        <g>
          <rect className="m-acc" x={116} y={y - 5} width={188} height={5} fill={`url(#${id}-mesh)`} />
          <path className="m-leaf" d={`M150 ${y - 5}q10 -12 22 -2q-10 6 -22 2z`} />
          <path className="m-leaf" d={`M232 ${y - 5}q12 -10 20 0q-10 5 -20 0z`} />
        </g>
        <path className="m-dash" d="M262 52L114 202" markerEnd={`url(#${id}-arrow)`} />
        <Lbl at={[304, y - 3]} to={[346, y - 22]} text="Abdeckung" side="r" />
        <Lbl at={[298, 121]} to={[346, 146]} text="Gitterrost" side="r" />
        <Lbl at={[300, 220]} to={[346, 220]} text="Lichtschacht" side="r" />
        <Lbl at={[101, 228]} to={[90, 290]} text="Kellerfenster" side="b" />
      </>
    )
  },
}

/* ---------- Sonnenschutz ---------- */

const plissee: MechSystem = {
  name: 'Plissee',
  text: 'Gefalteter Stoff, frei verschiebbar – von oben, von unten oder in der Mitte.',
  caption:
    'Beide Schienen lassen sich frei verschieben: unten offen für den Ausblick, oben offen für Licht und trotzdem Sichtschutz – oder irgendwo dazwischen.',
  controls: [
    { label: 'Oben', min: 0, max: 1, start: 0, hint: 0, text: pct },
    { label: 'Unten', min: 0, max: 1, start: 0.04, hint: 0.62, text: pct },
  ],
  draw: ([top, bottom]) => {
    const lo = clamp(Math.min(top, bottom - 0.05))
    const hi = clamp(Math.max(bottom, lo + 0.05))
    const a = 45 + lo * 220
    const b = 45 + hi * 220
    const n = 18
    const step = (b - a - 6) / n
    const folds = Array.from({ length: n }, (_, i) => a + 3 + i * step)
    return (
      <>
        <Win />
        <path className="m-dash" d="M152 42V268M328 42V268" />
        <rect className="m-fabric" x={144} y={a + 3} width={192} height={Math.max(0, b - a - 6)} />
        {folds.map((y, i) => (
          <path key={i} className={i % 2 ? 'm-fold' : 'm-fold m-fold--light'} d={`M144 ${y}H336`} />
        ))}
        <rect className="m-rail" x={142} y={a - 3} width={196} height={6} />
        <rect className="m-rail" x={142} y={b - 3} width={196} height={6} />
        <Lbl at={[338, a]} to={[368, a]} text="Oberschiene" side="r" />
        <Lbl at={[338, b]} to={[368, b]} text="Unterschiene" side="r" />
        <Lbl at={[152, 250]} to={[110, 250]} text="Spannschnur" side="l" />
      </>
    )
  },
}

const rollo: MechSystem = {
  name: 'Rollo',
  text: 'Glatter Stoff zum Aufrollen, von lichtdurchlässig bis verdunkelnd.',
  caption: 'Der Stoff wickelt sich oben auf eine Welle. Mit der Kette ziehen Sie ihn stufenlos herunter – von lichtdurchlässig bis verdunkelnd.',
  controls: [{ label: 'Herablassen', min: 0, max: 1, start: 0, hint: 0.7, ends: ['oben', 'unten'], text: pct }],
  draw: ([t]) => {
    const y = 46 + t * 214
    return (
      <>
        <Win />
        <rect className="m-fabric" x={146} y={46} width={188} height={y - 46} />
        <rect className="m-rail" x={136} y={30} width={208} height={16} rx={8} />
        <rect className="m-rail" x={144} y={y} width={192} height={5} />
        <path className="m-dash" d="M352 40V196M358 40V196" />
        <circle className="m-ink" cx={355} cy={200} r={3} />
        <Lbl at={[140, 38]} to={[110, 38]} text="Welle" side="l" />
        <Lbl at={[336, y + 2]} to={[372, Math.min(y + 2, 260)]} text="Fallstab" side="r" />
        <Lbl at={[358, 120]} to={[380, 96]} text="Kette" side="r" />
      </>
    )
  },
}

const doppelrollo: MechSystem = {
  name: 'Doppelrollo',
  text: 'Zwei Stofflagen mit Streifen – stufenlos von hell bis blickdicht.',
  caption:
    'Herablassen und hochziehen wie ein Rollo. Dazu laufen zwei Stofflagen mit Streifen hintereinander: liegen die Streifen übereinander, fällt Licht durch, verschoben wird es blickdicht.',
  controls: [
    { label: 'Herablassen', min: 0, max: 1, start: 0, hint: 0.86, ends: ['oben', 'unten'], text: pct },
    {
      label: 'Verschieben',
      min: 0,
      max: 1,
      start: 0,
      hint: 0.7,
      ends: ['hell', 'blickdicht'],
      text: (v) => (v < 0.25 ? 'hell' : v > 0.8 ? 'blickdicht' : 'halb offen'),
    },
  ],
  draw: ([down, t], id) => {
    const period = 24
    const band = 12
    const y = 44 + down * 218
    const rows = Array.from({ length: 11 }, (_, i) => i - 1)
    const layer = (off: number, key: string) =>
      rows.map((k) => <rect key={key + k} className="m-stripe" x={146} y={44 + k * period + off} width={188} height={band} />)
    const mid = 44 + (y - 44) * 0.45
    return (
      <>
        <Win />
        <clipPath id={`${id}-clip`}>
          <rect x={146} y={44} width={188} height={y - 44} />
        </clipPath>
        <rect className="m-fabric m-fabric--sheer" x={146} y={44} width={188} height={y - 44} />
        <g clipPath={`url(#${id}-clip)`}>
          {layer(-t * 6, 'b')}
          {layer(t * 6, 'f')}
        </g>
        <rect className="m-rail" x={136} y={30} width={208} height={14} rx={7} />
        <rect className="m-rail" x={144} y={y} width={192} height={5} />
        <path className="m-dash" d="M352 40V196M358 40V196" />
        <circle className="m-ink" cx={355} cy={200} r={3} />
        <Lbl at={[140, 37]} to={[110, 37]} text="Welle" side="l" />
        {down > 0.2 && <Lbl at={[146, mid]} to={[110, mid]} text="Zwei Stofflagen" side="l" />}
        <Lbl at={[336, y + 2]} to={[372, Math.min(y + 2, 262)]} text="Fallstab" side="r" />
        <Lbl at={[358, 120]} to={[380, 96]} text="Kette" side="r" />
      </>
    )
  },
}

const jalousie: MechSystem = {
  name: 'Jalousie',
  text: 'Lamellen aus Aluminium oder Holz, das Licht lässt sich genau lenken.',
  caption:
    'Hochgezogen legen sich die Lamellen oben zu einem schmalen Paket zusammen. Heruntergelassen lenken Sie das Licht durch Wenden: waagerecht fällt es herein, schräg an die Decke, geschlossen bleibt es draußen.',
  controls: [
    { label: 'Herablassen', min: 0, max: 1, start: 0, hint: 1, ends: ['oben', 'unten'], text: pct },
    { label: 'Wenden', min: 0, max: 1, start: 0, hint: 0.55, ends: ['offen', 'geschlossen'], text: pct },
  ],
  draw: ([down, t], id) => {
    const gap = lerp(2.6, 12.6, down)
    // Stacked slats lie flat; they can only turn once there is room between them.
    const deg = t * 84 * clamp((gap - 2.6) / 6)
    const h = Math.max(1.4, 15 * Math.sin(rad(deg)))
    const ys = Array.from({ length: 17 }, (_, i) => 50 + i * gap)
    const rail = ys[16] + 8
    const dx = 8 * Math.cos(rad(deg))
    const dy = 8 * Math.sin(rad(deg))
    return (
      <>
        <Win />
        <path d={`M188 40V${rail}M292 40V${rail}`} className="m-faint" />
        {ys.map((y, i) => (
          <rect key={i} className="m-slat" x={146} y={y - h / 2} width={188} height={h} />
        ))}
        <rect className="m-rail" x={140} y={32} width={200} height={10} />
        <rect className="m-rail" x={144} y={rail} width={192} height={5} />
        <g>
          {ys
            .filter((_, i) => i % 3 === 1)
            .map((y, i) => (
              <path key={i} className="m-thick" d={`M${414 - dx} ${y - dy}L${414 + dx} ${y + dy}`} />
            ))}
          {[78, 154, 230].map((y) => {
            const blocked = y + 13 < rail
            const reach = blocked ? lerp(380, 414, t) : 372
            return (
              <path key={y} className="m-ray" d={`M466 ${y - 40}L${reach} ${y - 40 + (466 - reach) * 0.62}`} markerEnd={`url(#${id}-arrow)`} />
            )
          })}
        </g>
        <text className="m-small" x={414} y={312} textAnchor="middle">
          seitlich
        </text>
        <Lbl at={[146, ys[4]]} to={[110, Math.max(ys[4], 90)]} text="Lamellen" side="l" />
        {down > 0.3 && <Lbl at={[188, lerp(ys[0], rail, 0.8)]} to={[110, lerp(ys[0], rail, 0.8)]} text="Leiterkordel" side="l" />}
        <Lbl at={[460, 44]} to={[460, 22]} text="Licht" side="l" />
      </>
    )
  },
}

/* ---------- Gardinen ---------- */

// One curtain: gathered between x0 and x1, pleats as lines, a soft hem.
function Curtain({ x0, x1, depth }: { x0: number; x1: number; depth: number }) {
  const n = 7
  const w = (x1 - x0) / n
  const hem = Array.from({ length: n }, (_, i) => `q${w / 2} ${i % 2 ? -depth : depth} ${w} 0`).join('')
  const pleats = Array.from({ length: n - 1 }, (_, i) => x0 + (i + 1) * w)
  return (
    <g>
      <path className="m-fabric" d={`M${x0} 34V282${hem}V34Z`} />
      {pleats.map((x) => (
        <path key={x} className="m-fold" d={`M${x} 36V280`} />
      ))}
      {Array.from({ length: n + 1 }, (_, i) => (
        <circle key={i} className="m-ink" cx={x0 + i * w} cy={30} r={2.4} />
      ))}
    </g>
  )
}

const vorhang: MechSystem = {
  name: 'Vorhänge',
  text: 'Aus Dekorationsstoffen, blickdicht oder lichtdurchlässig.',
  caption:
    'Die Vorhänge laufen mit Gleitern in der Schiene. Aufgezogen legen sie sich in tiefe Falten, zugezogen fallen sie ruhig über das Fenster.',
  controls: [{ label: 'Zuziehen', min: 0, max: 1, start: 0, hint: 0.78, ends: ['offen', 'zu'], text: pct }],
  draw: ([t]) => {
    const w = lerp(34, 142, t)
    const depth = lerp(7, 3, t)
    return (
      <>
        <Win />
        <path d="M96 26H384M96 32H384" />
        <Curtain x0={98} x1={98 + w} depth={depth} />
        <Curtain x0={382 - w} x1={382} depth={depth} />
        <Lbl at={[384, 29]} to={[412, 52]} text="Schiene" side="r" />
        <Lbl at={[98, 30]} to={[74, 60]} text="Gleiter" side="l" />
      </>
    )
  },
}

const flaechenvorhang: MechSystem = {
  name: 'Flächenvorhänge',
  text: 'Glatte Stoffbahnen, die sich wie Paneele verschieben lassen.',
  caption:
    'Flächenvorhänge hängen glatt in einer mehrläufigen Schiene. Jede Bahn hat ihre eigene Spur – aufgeschoben liegen sie platzsparend hintereinander.',
  controls: [{ label: 'Zuschieben', min: 0, max: 1, start: 0, hint: 1, ends: ['offen', 'zu'], text: pct }],
  draw: ([t]) => {
    const tracks = [24, 29, 34, 39]
    const xs = [0, 1, 2, 3].map((i) => lerp(306 - i * 3, 102 + i * 70, t))
    return (
      <>
        <Win />
        {tracks.map((y) => (
          <path key={y} className="m-faint" d={`M96 ${y}H384`} />
        ))}
        <rect x={94} y={20} width={292} height={23} />
        {xs.map((x, i) => (
          <g key={i}>
            <line className="m-acc" x1={x + 6} y1={tracks[i]} x2={x + 6} y2={44} />
            <line className="m-acc" x1={x + 66} y1={tracks[i]} x2={x + 66} y2={44} />
            <rect className="m-fabric" x={x} y={44} width={72} height={236} />
            <rect className="m-rail" x={x} y={274} width={72} height={6} />
          </g>
        ))}
        <Lbl at={[94, 31]} to={[70, 66]} text="Schiene" side="l" />
        <Lbl at={[xs[0] + 36, 280]} to={[xs[0] + 36, 296]} text="Beschwerung" side="b" />
      </>
    )
  },
}

const raffrollo: MechSystem = {
  name: 'Raffrollo',
  text: 'Stoff, der sich beim Hochziehen in weiche Falten legt.',
  caption: 'Beim Hochziehen sammelt sich der Stoff von unten in weichen Falten. Ganz herabgelassen hängt er glatt wie ein Rollo.',
  controls: [{ label: 'Herablassen', min: 0, max: 1, start: 0, hint: 0.55, ends: ['oben', 'unten'], text: pct }],
  draw: ([t]) => {
    const flat = lerp(28, 222, t)
    const count = (1 - t) * 4
    const y0 = 40 + flat
    const folds = Array.from({ length: Math.ceil(count) }, (_, i) => {
      const part = Math.min(1, count - i)
      return { y: y0 + i * 14, d: 9 * part }
    })
    const last = folds.length ? folds[folds.length - 1] : { y: y0, d: 0 }
    return (
      <>
        <Win />
        <path
          className="m-fabric"
          d={`M148 40H332V${y0}${folds.length ? `V${last.y}Q240 ${last.y + last.d * 2} 148 ${last.y}` : 'H148'}Z`}
        />
        {folds.map((f, i) => (
          <path key={i} className="m-acc" d={`M148 ${f.y}Q240 ${f.y + f.d * 2} 332 ${f.y}`} />
        ))}
        <path className="m-dash" d={`M196 40V${y0}M284 40V${y0}`} />
        <rect className="m-rail" x={142} y={32} width={196} height={8} />
        <Lbl at={[284, 60]} to={[372, 60]} text="Zugschnur" side="r" />
        <Lbl at={[332, last.y + 4]} to={[372, last.y + 24]} text="Falten" side="r" />
      </>
    )
  },
}

/* ---------- Polsterei ---------- */

const aufbau: MechSystem = {
  name: 'Aufbau eines Polsters',
  text: 'Vom Gestell bis zum Bezug – ich erneuere, was nötig ist.',
  caption:
    'Unter dem Bezug steckt mehr, als man sieht. Beim Neubezug prüfe ich jede Schicht und erneuere, was nötig ist – Polsterung, Federn, Reparaturen am Gestell.',
  controls: [{ label: 'Auffächern', min: 0, max: 1, start: 0, hint: 1, ends: ['fertig', 'Schichten'], text: pct }],
  draw: ([t], id) => {
    const g = t * 26
    const labels: [string, number, number][] = [
      ['Bezug', 196 - g * 4, 92],
      ['Vlies', 204 - g * 3, 132],
      ['Polsterung', 222 - g * 2, 172],
      ['Federn', 242 - g, 212],
      ['Gestell', 260, 252],
    ]
    const springs = Array.from({ length: 16 }, (_, i) => `l8 ${i % 2 ? -8 : 8}`).join('')
    return (
      <>
        <rect className="m-wood" x={110} y={250} width={260} height={20} />
        <path className="m-faint" d="M120 257H200M230 263H360" />
        <path d="M118 270v30h12v-30M350 270v30h12v-30" />
        <path className="m-acc" d={`M116 ${246 - g}${springs}`} />
        <rect x={112} y={208 - g * 2} width={256} height={30} fill={`url(#${id}-dots)`} />
        <path className="m-acc" d={`M112 ${204 - g * 3}q32 -6 64 0t64 0t64 0t64 0`} />
        <path className="m-acc m-thick" d={`M104 ${230 - g * 4}V${200 - g * 4}q0 -6 8 -6H368q8 0 8 6V${230 - g * 4}`} />
        {labels.map(([text, y, ly]) => (
          <Lbl key={text} at={[372, y]} to={[396, ly]} text={text} side="r" />
        ))}
      </>
    )
  },
}

const knopfheftung: MechSystem = {
  name: 'Knopfheftung',
  text: 'Der Bezug wird mit Knöpfen in die Polsterung gezogen.',
  caption:
    'Bei der Knopfheftung zieht ein Faden jeden Knopf durch die Polsterung nach unten. So entstehen die typischen Mulden und Falten – wie beim Sofa auf dieser Seite.',
  controls: [{ label: 'Anziehen', min: 0, max: 1, start: 0, hint: 1, ends: ['glatt', 'geheftet'], text: pct }],
  draw: ([t], id) => {
    const buttons = [160, 240, 320]
    const d = t * 30
    const yAt = (x: number) => 170 + buttons.reduce((s, b) => s + d * Math.exp(-(((x - b) / 22) ** 2)), 0)
    const xs = Array.from({ length: 41 }, (_, i) => 80 + i * 8)
    const surface = xs.map((x) => `${x},${yAt(x).toFixed(1)}`).join(' L')
    return (
      <>
        <path d={`M80 250V${yAt(80)}L${surface}V250Z`} fill={`url(#${id}-dots)`} />
        <path className="m-acc m-thick" d={`M80 250V${yAt(80)}L${surface}V250`} />
        <rect className="m-wood" x={72} y={250} width={336} height={12} />
        {buttons.map((b) => (
          <g key={b}>
            <path className="m-dash" d={`M${b} ${yAt(b)}V250`} />
            <ellipse className="m-ink" cx={b} cy={yAt(b) - 3} rx={7} ry={3.5} />
            <path className="m-fold" style={{ opacity: t }} d={`M${b - 10} ${yAt(b) - 8}l-16 -10M${b + 10} ${yAt(b) - 8}l16 -10`} />
          </g>
        ))}
        <Lbl at={[160, yAt(160) - 5]} to={[130, 110]} text="Knopf" side="l" />
        <Lbl at={[240, 236]} to={[430, 230]} text="Faden" side="r" />
        <Lbl at={[372, yAt(372)]} to={[430, 150]} text="Bezug" side="r" />
      </>
    )
  },
}

export const MECHANICS: Record<ServiceSlug, MechPage> = {
  insektenschutz: {
    title: 'Welches Fliegengitter passt zu Ihrem Fenster?',
    intro:
      'Das hängt davon ab, wie oft Sie Fenster und Türen öffnen. Schieben Sie den Regler und sehen Sie, wie jedes System funktioniert – beim Termin bei Ihnen zu Hause berate ich Sie, was passt.',
    systems: [spannrahmen, drehrahmen, pendeltuer, lichtschacht],
  },
  sonnenschutz: {
    title: 'So lenken Sie Licht und Blicke',
    intro:
      'Jedes System regelt Licht und Sicht auf seine eigene Art. Probieren Sie es aus – Stoffe und Farben zeige ich Ihnen bei der Beratung bei Ihnen zu Hause.',
    systems: [plissee, rollo, doppelrollo, jalousie],
  },
  gardinen: {
    title: 'Wie Vorhänge laufen und fallen',
    intro: 'Ob in Falten, glatt wie Paneele oder gerafft – so bewegen sich die verschiedenen Arten. Den passenden Stoff suchen wir gemeinsam bei Ihnen aus.',
    systems: [vorhang, flaechenvorhang, raffrollo],
  },
  polsterei: {
    title: 'Was in einem Polster steckt',
    intro: 'Ein Polstermöbel besteht aus mehreren Schichten. Ich arbeite sie von innen nach außen auf – so hält es wieder viele Jahre.',
    systems: [aufbau, knopfheftung],
  },
}
