export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const PHONE = '(max-width: 767px)'

// Where a section's top should land: just below the bar at the top.
function targetTop(target: HTMLElement) {
  const bar = document.querySelector<HTMLElement>('.topbar')?.offsetHeight ?? 0
  return Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - bar))
}

// Scrolls to an in-page section. Measured by hand instead of scrollIntoView, which phones
// handle unreliably right after the menu closes. Photos that load on the way can push the
// section down, so the position is checked again once the scrolling has stopped.
export function scrollToSection(id: string, instant = false) {
  const target = document.getElementById(id)
  if (!target) return
  const smooth = !instant && matchMedia(MOTION_OK).matches
  window.scrollTo({ top: targetTop(target), behavior: smooth ? 'smooth' : 'instant' })
  if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`)

  let last = -1
  let still = 0
  const started = performance.now()
  const settle = () => {
    const y = window.scrollY
    still = Math.abs(y - last) < 1 ? still + 1 : 0
    last = y
    if (still < 6 && performance.now() - started < 3000) {
      requestAnimationFrame(settle)
      return
    }
    const top = targetTop(target)
    if (Math.abs(top - window.scrollY) > 2) window.scrollTo({ top, behavior: 'instant' })
    target.focus({ preventScroll: true })
  }
  requestAnimationFrame(settle)
}
