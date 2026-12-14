import { docsSlugs } from './docs'
import { discoveryPaths } from './discovery'
import { locales, localPath } from './locales'
export function siteRoutes(versions: string[]) {
  const paths = [
    '/',
    '/roadmap/',
    '/license/',
    '/docs/',
    '/docs/release-notes/',
    ...docsSlugs.map((slug) => '/docs/' + slug + '/'),
    ...versions.map((version) => '/docs/release-notes/' + version + '/'),
    ...discoveryPaths,
  ]
  return locales.flatMap((locale) => paths.map((path) => localPath(path, locale)))
}
