import { docsSlugs } from './docs'
import { discoveryPaths } from './discovery'
import { locales, localPath, type Locale } from './locales'
export function localizedRoutes(versions: string[], locale: Locale) {
  const paths = [
    '/',
    '/sitemap/',
    '/roadmap/',
    '/license/',
    '/docs/',
    '/docs/release-notes/',
    ...docsSlugs.map((slug) => '/docs/' + slug + '/'),
    ...versions.map((version) => '/docs/release-notes/' + version + '/'),
    ...discoveryPaths,
  ]
  return paths.map((path) => localPath(path, locale))
}
export function siteRoutes(versions: string[]) {
  return locales.flatMap((locale) => localizedRoutes(versions, locale))
}
