import { notes } from '../../.data/editor.json'

export type Category = 'added' | 'changed' | 'fixed' | 'maintenance'
export interface ReleaseItem {
  id: string
  category: Category
  platforms?: ('macos' | 'windows' | 'linux')[]
  text: Record<'en' | 'ru' | 'es', string>
  sources: string[]
}
export interface ReleaseNote {
  version: string
  status: 'released' | 'development' | 'prepared'
  publishedAt: string | null
  tags: string[]
  source: string | null
  items: ReleaseItem[]
}

// The release preflight validates these authored records before publication.
export const authoredNotes = notes as ReleaseNote[]

export function publicReleaseNotes(publications: Record<string, string>) {
  return authoredNotes
    .filter((release) => release.items.length > 0 && release.status !== 'development')
    .flatMap((release): ReleaseNote[] => {
      if (release.status !== 'prepared' || release.version === 'unreleased') return [release]
      const tags = [`v${release.version}`, `macos-v${release.version}`].filter(
        (tag) => publications[tag],
      )
      const publishedAt = tags.map((tag) => publications[tag]!).sort()[0]
      return publishedAt ? [{ ...release, status: 'released', publishedAt, tags }] : []
    })
    .sort((left, right) => {
      if (left.version === 'unreleased') return -1
      if (right.version === 'unreleased') return 1
      return right.version.localeCompare(left.version, 'en', { numeric: true })
    })
}

export function releaseItemLabel(item: ReleaseItem, locale: keyof ReleaseItem['text']) {
  // The original naming announcement predates the current brand.
  if (item.id === 'iwe-code-name' && item.text.en === 'The application is now named IWE Code.')
    return {
      ru: 'В этой версии приложение получило первое название.',
      en: 'This release introduced the application’s original product name.',
      es: 'Esta versión introdujo el primer nombre de la aplicación.',
    }[locale]
  return item.text[locale].replace(/\bIWE\b/g, 'QIWE')
}

export const categories: Category[] = ['added', 'changed', 'fixed', 'maintenance']
export const isReleaseVersion = (version: unknown, publications: Record<string, string>) =>
  version === undefined ||
  version === '' ||
  publicReleaseNotes(publications).some((release) => release.version === version)
