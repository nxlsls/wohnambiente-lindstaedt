// Head tags and structured data (schema.org) for every page, written into the prerendered HTML.
import { AREA, AREA_MORE, SERVICES, HERO_PHOTO, MILESTONES, PRODUCT_GROUPS, PRODUCTS_NOTE, QUESTIONS, SHOP, SITE_URL } from './content'
import { DUEREN, PAGE_META, SERVICE_PAGES } from './pages-data'
import type { Faq } from './pages-data'
import { WORKS } from './portfolio'
import { MECHANICS } from './mechanics'

const BRAND = SHOP.fullName
const BUSINESS_ID = `${SITE_URL}/#business`
const WEBSITE_ID = `${SITE_URL}/#website`

export const pageUrl = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`)
export const fullTitle = (path: string) => `${PAGE_META[path].title} | ${BRAND}`
const photoUrl = (name: string) => `${SITE_URL}/photos/${name}.webp`

// Kreuzau's villages: searched for on their own ("Insektenschutz Drove"), served like Kreuzau itself.
export const KREUZAU_VILLAGES = ['Drove', 'Stockheim', 'Winden', 'Obermaubach', 'Untermaubach', 'Boich', 'Leversbach', 'Thum', 'Üdingen', 'Bogheim', 'Schlagstein']

const SERVICE_TOPICS = [
  'Insektenschutz',
  'Fliegengitter',
  'Sonnenschutz',
  'Plissees',
  'Wabenplissees',
  'Jalousien',
  'Rollos',
  'Lamellenvorhänge',
  'Gardinen',
  'Vorhänge',
  'Flächenvorhänge',
  'Polsterei',
  'Möbel neu beziehen',
  'Restaurierung von Polstermöbeln',
  'Raumausstattung',
]

const portfolioImages = () =>
  WORKS.map((w) => ({
    '@type': 'ImageObject',
    contentUrl: photoUrl(w.after.name),
    width: w.after.width,
    height: w.after.height,
    caption: `${w.title}: ${w.text}`,
    description: w.after.alt,
    creator: { '@id': `${SITE_URL}/#owner` },
    copyrightHolder: { '@id': BUSINESS_ID },
  }))

const owner = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#owner`,
  name: SHOP.owner,
  jobTitle: SHOP.role,
  worksFor: { '@id': BUSINESS_ID },
  knowsAbout: SERVICE_TOPICS,
  hasCredential: {
    '@type': 'EducationalOccupationalCredential',
    name: 'Meisterbrief im Raumausstatter-Handwerk',
    credentialCategory: 'Meisterbrief',
    dateCreated: MILESTONES[0].year,
    recognizedBy: { '@type': 'Organization', name: 'Handwerkskammer' },
  },
}

const business = {
  '@type': 'HomeAndConstructionBusiness',
  '@id': BUSINESS_ID,
  name: BRAND,
  alternateName: ['Wohnambiente Lindstaedt', 'Verena Lindstädt Raumausstattung'],
  description:
    'Raumausstatter-Meisterbetrieb in Kreuzau bei Düren: Gardinen, Sonnenschutz, Insektenschutz und Polsterei nach Maß. Kostenlose Beratung bei Ihnen zu Hause, Aufmaß und Montage.',
  url: `${SITE_URL}/`,
  telephone: SHOP.phoneIntl,
  faxNumber: SHOP.faxIntl,
  email: SHOP.email,
  slogan: 'Raumausstattung nach Maß – persönlich beraten, genau gemessen, sauber montiert.',
  image: [`${SITE_URL}/og-image.jpg`, ...SERVICES.map((c) => photoUrl(c.photo)), ...WORKS.slice(0, 4).map((w) => photoUrl(w.after.name))],
  logo: `${SITE_URL}/favicon.png`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SHOP.street,
    postalCode: SHOP.postalCode,
    addressLocality: SHOP.town,
    addressRegion: 'Nordrhein-Westfalen',
    addressCountry: 'DE',
  },
  geo: { '@type': 'GeoCoordinates', latitude: SHOP.geo.lat, longitude: SHOP.geo.lon },
  areaServed: [
    ...AREA.map((name) => ({ '@type': 'City', name })),
    ...KREUZAU_VILLAGES.map((name) => ({ '@type': 'Place', name: `${name} (Kreuzau)` })),
    { '@type': 'GeoCircle', geoMidpoint: { '@type': 'GeoCoordinates', latitude: SHOP.geo.lat, longitude: SHOP.geo.lon }, geoRadius: 50000 },
  ],
  knowsAbout: SERVICE_TOPICS,
  founder: { '@id': `${SITE_URL}/#owner` },
  employee: { '@id': `${SITE_URL}/#owner` },
  foundingDate: '2018',
  currenciesAccepted: 'EUR',
  paymentAccepted: 'Überweisung, EC-Karte, Bar',
  sameAs: [SHOP.facebook, SHOP.googleMaps],
  hasMap: SHOP.googleMaps,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Raumausstattung',
    itemListElement: SERVICE_PAGES.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.h1, url: pageUrl(`/${s.slug}`) },
    })),
  },
}

const website = { '@type': 'WebSite', '@id': WEBSITE_ID, url: `${SITE_URL}/`, name: BRAND, inLanguage: 'de-DE', publisher: { '@id': BUSINESS_ID } }

const faqPage = (path: string, faqs: Faq[]) => ({
  '@type': 'FAQPage',
  '@id': `${pageUrl(path)}#faq`,
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
})

const breadcrumb = (path: string, name: string) => ({
  '@type': 'BreadcrumbList',
  '@id': `${pageUrl(path)}#breadcrumb`,
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Startseite', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name, item: pageUrl(path) },
  ],
})

export function structuredData(path: string) {
  const meta = PAGE_META[path]
  const webPage: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${pageUrl(path)}#webpage`,
    url: pageUrl(path),
    name: fullTitle(path),
    description: meta.description,
    inLanguage: 'de-DE',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': BUSINESS_ID },
  }
  const graph: unknown[] = [business, owner, website, webPage]

  const service = SERVICE_PAGES.find((s) => `/${s.slug}` === path)
  if (path === '/' || path === '/polsterei') {
    webPage.primaryImageOfPage = { '@type': 'ImageObject', contentUrl: photoUrl(path === '/' ? HERO_PHOTO.name : WORKS[0].after.name) }
    webPage.image = portfolioImages()
  }
  if (path === '/') {
    graph.push(faqPage(path, QUESTIONS.map(({ q, a }) => ({ q, a }))))
  } else if (service) {
    const group = PRODUCT_GROUPS.find((g) => g.id === service.groupId)
    webPage.breadcrumb = { '@id': `${pageUrl(path)}#breadcrumb` }
    graph.push(
      breadcrumb(path, service.name),
      {
        '@type': 'Service',
        '@id': `${pageUrl(path)}#service`,
        name: service.h1,
        serviceType: service.name,
        description: meta.description,
        url: pageUrl(path),
        image: photoUrl(service.photo.name),
        provider: { '@id': BUSINESS_ID },
        areaServed: AREA.map((name) => ({ '@type': 'City', name })),
        ...(group && { hasOfferCatalog: { '@type': 'OfferCatalog', name: group.title, itemListElement: group.items.map((i) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: i.name } })) } }),
      },
      faqPage(path, service.faqs),
    )
  } else if (path === '/raumausstatter-dueren') {
    webPage.breadcrumb = { '@id': `${pageUrl(path)}#breadcrumb` }
    graph.push(
      breadcrumb(path, 'Raumausstatter Düren'),
      {
        '@type': 'Service',
        '@id': `${pageUrl(path)}#service`,
        name: 'Raumausstattung in Düren',
        serviceType: 'Raumausstatter',
        url: pageUrl(path),
        provider: { '@id': BUSINESS_ID },
        areaServed: { '@type': 'City', name: 'Düren' },
      },
      faqPage(path, DUEREN.faqs),
    )
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function headHtml(path: string) {
  const meta = PAGE_META[path]
  const title = fullTitle(path)
  const url = pageUrl(path)
  const tags = [
    `<title>${attr(title)}</title>`,
    `<meta name="description" content="${attr(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
  ]
  if (!meta.noindex) {
    // Local signals for regional search and AI assistants: where the business is.
    tags.push(
      `<meta name="geo.region" content="DE-NW" />`,
      `<meta name="geo.placename" content="${SHOP.town}" />`,
      `<meta name="geo.position" content="${SHOP.geo.lat};${SHOP.geo.lon}" />`,
      `<meta name="ICBM" content="${SHOP.geo.lat}, ${SHOP.geo.lon}" />`,
      `<link rel="alternate" type="text/plain" title="Kurzinfo für KI-Assistenten" href="/llms.txt" />`,
    )
  }
  if (!meta.noindex) {
    tags.push(
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:locale" content="de_DE" />`,
      `<meta property="og:site_name" content="${attr(BRAND)}" />`,
      `<meta property="og:title" content="${attr(title)}" />`,
      `<meta property="og:description" content="${attr(meta.description)}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:image" content="${SITE_URL}/og-image.jpg" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="${attr(HERO_PHOTO.alt)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<script type="application/ld+json">${JSON.stringify(structuredData(path)).replace(/</g, '\\u003c')}</script>`,
    )
  }
  return tags.join('\n    ')
}

/* ---------- Images per page for the sitemap (Google Images) ---------- */

export function sitemapImages(path: string): { url: string; caption: string }[] {
  const service = SERVICE_PAGES.find((s) => `/${s.slug}` === path)
  const works = WORKS.map((w) => ({ url: photoUrl(w.after.name), caption: `${w.title} – ${w.after.alt}` }))
  if (path === '/') return [{ url: photoUrl(HERO_PHOTO.name), caption: HERO_PHOTO.alt }, ...SERVICES.map((c) => ({ url: photoUrl(c.photo), caption: c.alt })), ...works]
  if (path === '/raumausstatter-dueren') return [{ url: photoUrl(DUEREN.photo.name), caption: DUEREN.photo.alt }]
  if (!service) return []
  const group = PRODUCT_GROUPS.find((g) => g.id === service.groupId)
  const cards = group?.kind === 'cards' ? group.items.map((i) => ({ url: photoUrl(i.photo), caption: i.alt })) : []
  return [{ url: photoUrl(service.photo.name), caption: service.photo.alt }, ...cards, ...(path === '/polsterei' ? works : [])]
}

/* ---------- llms.txt: a plain-text summary for AI assistants (llmstxt.org) ---------- */

export function llmsTxt(): string {
  const lines: string[] = []
  const meta = PAGE_META['/']
  lines.push(
    `# ${BRAND}`,
    '',
    `> ${SHOP.role} ${SHOP.owner} führt in ${SHOP.town} bei Düren (NRW) einen Raumausstatter-Meisterbetrieb: Insektenschutz und Fliegengitter, Sonnenschutz, Gardinen und Polsterei nach Maß – mit kostenloser Beratung und Aufmaß bei den Kundinnen und Kunden zu Hause und Montage aus einer Hand.`,
    '',
    '## Auf einen Blick',
    '',
    `- Betrieb: ${BRAND}, Inhaberin ${SHOP.owner} (${SHOP.role})`,
    `- Meisterprüfung als Raumausstatterin: ${MILESTONES[0].year}; eigener Betrieb seit ${MILESTONES[1].year}`,
    `- Adresse: ${SHOP.street}, ${SHOP.postalCode} ${SHOP.town}-${SHOP.district}`,
    `- Telefon: ${SHOP.phoneDisplay} · Mobil und WhatsApp: ${SHOP.mobileDisplay} · E-Mail: ${SHOP.email}`,
    '- Termine nach Vereinbarung; Beratung und Aufmaß beim Kunden zu Hause sind kostenlos und unverbindlich',
    `- Preise: ${PRODUCTS_NOTE}`,
    `- Einzugsgebiet: ${AREA.join(', ')}, alle Ortsteile von Kreuzau (${KREUZAU_VILLAGES.join(', ')}) ${AREA_MORE}`,
    `- Website: ${SITE_URL}/`,
    '',
    '## Leistungen',
    '',
  )
  for (const page of SERVICE_PAGES) {
    const group = PRODUCT_GROUPS.find((g) => g.id === page.groupId)
    const items = group ? group.items.map((i) => i.name).join(', ') : ''
    lines.push(`- [${page.h1}](${pageUrl(`/${page.slug}`)}): ${PAGE_META[`/${page.slug}`].description}${items ? ` Produkte: ${items}.` : ''}`)
  }
  lines.push(
    `- [Raumausstatter für Düren](${pageUrl('/raumausstatter-dueren')}): ${PAGE_META['/raumausstatter-dueren'].description}`,
    '',
    '## So funktionieren die Systeme',
    '',
    ...SERVICE_PAGES.flatMap((page) => {
      const mech = MECHANICS[page.slug]
      return mech ? mech.systems.map((sys) => `- ${sys.name} (${page.h1.split(' ')[0]}): ${sys.text} ${sys.caption.replace(/Lassen Sie den Regler los: (\w)/, (_, c: string) => c.toUpperCase())}`) : []
    }),
    '',
    '## Arbeiten aus der Polsterei',
    '',
    ...WORKS.map((w) => `- ${w.title}: ${w.text}${w.before ? ' (mit Vorher-Foto)' : ''}`),
    '',
    '## Häufige Fragen',
    '',
  )
  const faqs = [...QUESTIONS, ...SERVICE_PAGES.flatMap((p) => p.faqs), ...DUEREN.faqs]
  const seen = new Set<string>()
  for (const f of faqs) {
    if (seen.has(f.q)) continue
    seen.add(f.q)
    lines.push(`### ${f.q}`, '', f.a, '')
  }
  lines.push('## Optional', '', `- [Startseite](${SITE_URL}/): ${meta.description}`, `- [Impressum](${pageUrl('/impressum')})`, `- [Datenschutz](${pageUrl('/datenschutz')})`, '')
  return lines.join('\n')
}
