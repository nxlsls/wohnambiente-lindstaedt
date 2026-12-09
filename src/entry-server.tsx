import { renderToString } from 'react-dom/server'
import App from './App'
import { REDIRECTS, ROUTES } from './pages-data'
import { headHtml, llmsTxt, pageUrl, sitemapImages } from './seo'

export { REDIRECTS, ROUTES, headHtml, llmsTxt, pageUrl, sitemapImages }

export function render(path: string) {
  return renderToString(<App path={path} />)
}
