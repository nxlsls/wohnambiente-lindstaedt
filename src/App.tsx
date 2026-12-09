import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Header } from './components/Header'
import { Home } from './pages/Home'
import { ServicePage } from './pages/ServicePage'
import { Dueren } from './pages/Dueren'
import { Datenschutz, Impressum } from './pages/Legal'
import { NotFound } from './pages/NotFound'
import { SERVICE_PAGES } from './pages-data'
import { fullTitle } from './seo'
import { scrollToSection } from './lib/motion'

gsap.registerPlugin(ScrollTrigger)

function Page({ path }: { path: string }) {
  if (path === '/') return <Home />
  const service = SERVICE_PAGES.find((s) => `/${s.slug}` === path)
  if (service) return <ServicePage page={service} />
  if (path === '/raumausstatter-dueren') return <Dueren />
  if (path === '/impressum') return <Impressum />
  if (path === '/datenschutz') return <Datenschutz />
  return <NotFound />
}

export default function App({ path }: { path: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    // The built pages carry their title in the HTML; in development it is set here.
    document.title = fullTitle(path)
    // Opened with a link like /#kontakt (from a sub page or the menu there): go to the
    // section, and again once fonts and photos above it have their final size.
    const id = decodeURIComponent(location.hash.slice(1))
    // Once the visitor scrolls on their own, leave the page where they put it.
    let touched = false
    const touch = () => (touched = true)
    const inputs = ['wheel', 'touchstart', 'keydown'] as const
    inputs.forEach((t) => window.addEventListener(t, touch, { once: true, passive: true }))
    const toHash = () => !touched && id && document.getElementById(id) && scrollToSection(id, true)
    toHash()
    // Measure trigger positions again once the real fonts and photos are in.
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh()
      toHash()
    })
    const onLoad = () => {
      ScrollTrigger.refresh()
      toHash()
    }
    window.addEventListener('load', onLoad)
    return () => {
      window.removeEventListener('load', onLoad)
      inputs.forEach((t) => window.removeEventListener(t, touch))
    }
  }, [path])

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          mainRef.current?.focus()
        }}
      >
        Zum Inhalt springen
      </a>
      <Header open={menuOpen} onOpenChange={setMenuOpen} path={path} />
      <main id="main" ref={mainRef} tabIndex={-1} inert={menuOpen}>
        <Page path={path} />
      </main>
    </>
  )
}
