import en from './en.json'
import ru from './ru.json'
import es from './es.json'
import type { DocsContent } from '~/docs'
import { languageOf, localPath, siteURL, type Locale } from '~/locales'

export type Messages = Omit<typeof en, 'docs'> & { docs: DocsContent }
const catalogs: Record<Locale, Messages> = { ru, en, es }
export const repository = 'https://github.com/qiwe-code/qiwe-code'
export const releases = `${repository}/releases/latest`

// Nuxt remounts each page when its path changes. Never share request state across locales.
export function useSite() {
  const path = useRoute().path.replace(/\/?$/, '/')
  const locale = languageOf(path)
  const local = (target: string) => localPath(target, locale)
  const docsPath = (slug?: string, suffix = '') => local(`/docs/${slug ? `${slug}/` : ''}${suffix}`)
  return {
    locale,
    local,
    docsPath,
    messages: catalogs[locale],
    canonical: new URL(path, siteURL).href,
    roadmapPath: local('/roadmap/'),
    licensePath: local('/license/'),
    releaseNotesPath: (version?: string) => docsPath('release-notes', version ? version + '/' : ''),
  }
}
