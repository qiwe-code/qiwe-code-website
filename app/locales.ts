export const locales = ['ru', 'en', 'es'] as const
export type Locale = (typeof locales)[number]
export const siteURL = 'https://qiwe-code.ru/'
export const languageNames = { ru: 'Русский', en: 'English', es: 'Español' }
export function languageOf(path: string): Locale {
  const segment = path.split('/')[1]
  return segment === 'en' || segment === 'es' ? segment : 'ru'
}
export function localPath(path: string, language: Locale) {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  const relative = path.replace(/^\/(en|es|ru)(?=\/|$)/, '') || '/'
  return language === 'ru' ? relative : '/' + language + relative
}
