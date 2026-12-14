import { locales, siteURL, type Locale } from '../../app/locales'
import { localizedRoutes } from '../../app/site-routes'
import { publicReleaseNotes } from '../../app/release-notes'

export function sitemapHandler(locale?: Locale) {
  return defineEventHandler((event) => {
    setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
    const root = locale ? 'urlset' : 'sitemapindex'
    const tag = locale ? 'url' : 'sitemap'
    const paths = locale
      ? localizedRoutes(
          publicReleaseNotes(useRuntimeConfig(event).public.releasePublications).map(
            (note) => note.version,
          ),
          locale,
        )
      : locales.map((code) => '/sitemap-' + code + '.xml')
    const entries = paths.map(
      (path) => `<${tag}><loc>${new URL(path, siteURL).href}</loc></${tag}>`,
    )
    return `<?xml version="1.0" encoding="UTF-8"?>
<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</${root}>`
  })
}
