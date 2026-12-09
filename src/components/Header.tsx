import { useCallback, useEffect, useRef } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { NAV, SHOP } from '../content'
import type { NavItem } from '../content'
import { scrollToSection } from '../lib/motion'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  path: string
}

// A slim light bar at the top (brand, the main links, the phone number) and a full-screen menu
// in navy that fades in below it. No frame around the page: the content runs edge to edge.
export function Header({ open, onOpenChange, path }: Props) {
  const navRef = useRef<HTMLElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const home = path === '/'

  const setMenu = useCallback(
    (next: boolean, restoreFocus = false) => {
      onOpenChange(next)
      document.documentElement.style.overflow = next ? 'hidden' : ''
      if (next) requestAnimationFrame(() => navRef.current?.querySelector<HTMLElement>('.menu-link')?.focus())
      else if (restoreFocus) btnRef.current?.focus()
    },
    [onOpenChange],
  )

  // While open: Escape closes, Tab cycles through the button and the links in the menu.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setMenu(false, true)
        return
      }
      if (e.key !== 'Tab' || !navRef.current || !btnRef.current) return
      const items = [btnRef.current, ...navRef.current.querySelectorAll<HTMLElement>('a')]
      const i = items.indexOf(document.activeElement as HTMLElement)
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1
      e.preventDefault()
      items[next].focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, setMenu])

  const hrefOf = (item: NavItem) => item.href ?? (home ? `#${item.section}` : `/#${item.section}`)

  const onNav = (e: MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    const wasOpen = open
    if (open) setMenu(false)
    if (!home || !item.section) return
    e.preventDefault()
    const id = item.section
    // Let the closed menu render first (page scrollable again, main no longer inert),
    // otherwise phones often ignore the scroll.
    if (wasOpen) requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection(id)))
    else scrollToSection(id)
  }

  const link = (item: NavItem, className: string) => (
    <a
      key={item.label}
      className={className}
      href={hrefOf(item)}
      aria-current={item.href === path ? 'page' : undefined}
      onClick={(e) => onNav(e, item)}
    >
      {item.label}
    </a>
  )

  return (
    <>
      <header className={`topbar${open ? ' topbar--open' : ''}`}>
        <a className="brand" href={home ? '#top' : '/'} onClick={() => open && setMenu(false)} aria-label={`${SHOP.fullName} – zur Startseite`}>
          <img className="brand-mark brand-mark--light" src="/brand/mark-light.png" alt="" width={86} height={32} />
          <img className="brand-mark brand-mark--dark" src="/brand/mark.png" alt="" width={86} height={32} />
          <span className="brand-name">
            <span>Wohnambiente</span> <span className="brand-sub">Lindstädt</span>
          </span>
        </a>
        <nav className="topbar-nav" aria-label="Schnellnavigation">
          {NAV.filter((item) => item.top).map((item) => link(item, 'label'))}
        </nav>
        <div className="topbar-end">
          <a className="topbar-phone label" href={SHOP.phoneHref} aria-label={`Anrufen: ${SHOP.phoneDisplay}`}>
            <svg className="topbar-phone-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"
              />
            </svg>
            <span className="topbar-phone-number">{SHOP.phoneDisplay}</span>
          </a>
          <button
            ref={btnRef}
            type="button"
            className="menu-btn label"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
            onClick={() => setMenu(!open, open)}
          >
            <span className="menu-btn-text">{open ? 'Schließen' : 'Menü'}</span>
            <span className="menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <nav id="menu" ref={navRef} className={`menu${open ? ' menu--open' : ''}`} aria-label="Hauptmenü" inert={!open}>
        <ol className="menu-list">
          {NAV.map((item, i) => (
            <li key={item.label} style={{ '--d': open ? `${80 + i * 40}ms` : '0ms' } as CSSProperties}>
              {link(item, 'menu-link poster')}
            </li>
          ))}
        </ol>
        <div className="menu-side">
          <p className="label menu-side-title">Kostenlose Beratung</p>
          <a className="menu-cta" href={SHOP.phoneHref}>
            {SHOP.phoneDisplay}
          </a>
          <a className="menu-cta" href={SHOP.whatsapp} target="_blank" rel="noopener">
            WhatsApp schreiben
          </a>
          <a className="menu-cta" href={`mailto:${SHOP.email}`}>
            {SHOP.email}
          </a>
          <p className="menu-legal">
            <a className="label" href="/raumausstatter-dueren">
              Raumausstatter Düren
            </a>
            <a className="label" href={SHOP.impressum}>
              Impressum
            </a>
            <a className="label" href={SHOP.datenschutz}>
              Datenschutz
            </a>
          </p>
        </div>
      </nav>
    </>
  )
}
