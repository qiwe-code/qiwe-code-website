import { siteURL } from '../../app/locales'
import { siteRoutes } from '../../app/site-routes'
import { publicReleaseNotes } from '../../app/release-notes'

export default defineEventHandler((event) => {
  const versions = publicReleaseNotes(useRuntimeConfig(event).public.releasePublications).map(
    (note) => note.version,
  )
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  const entries = siteRoutes(versions).map(
    (path) => `<url><loc>${new URL(path, siteURL).href}</loc></url>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`
})
