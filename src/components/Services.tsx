import { SERVICES, SERVICES_TEXT } from '../content'
import { Photo } from './Photo'
import { useReveal } from './Sections'

// The start page shows the four services as a quiet list: name, one line, a small photo.
// Everything else (products, brands, questions) lives on each service's own page.
export function Services() {
  const scope = useReveal('.service-row')
  return (
    <section id="leistungen" ref={scope} tabIndex={-1} className="services" aria-labelledby="leistungen-title">
      <div className="services-head">
        <p className="label star-rule">Was ich für Sie mache</p>
        <h2 id="leistungen-title" className="services-title poster">
          Leistungen
        </h2>
        <p className="services-intro">{SERVICES_TEXT}</p>
      </div>
      <ol className="services-list">
        {SERVICES.map((c, i) => (
          <li key={c.slug}>
            <a className="service-row" href={`/${c.slug}`}>
              <span className="service-no label" aria-hidden="true">
                0{i + 1}
              </span>
              <span className="service-name poster">{c.word}</span>
              <span className="service-short">{c.short}</span>
              <span className="service-thumb" aria-hidden="true">
                <Photo name={c.photo} width={c.photoWidth} sizes="160px" alt="" />
              </span>
              <span className="service-arrow" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
