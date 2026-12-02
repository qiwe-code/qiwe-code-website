import { releases as records } from './.data/editor.json'
import { docsSlugs } from './app/docs'
import { installerFor } from './app/installer'
import { publicReleaseNotes } from './app/release-notes'

interface GitHubRelease {
  tag_name: string
  published_at: string | null
  html_url: string
  assets: { name: string; browser_download_url: string; size: number }[]
}

const stableTag = /^(?:(macos|windows|linux)-)?v([0-9]+\.[0-9]+\.[0-9]+)$/
const publications: Record<string, string> = {}
const releases: { record: GitHubRelease; version: string; family?: string }[] = []
for (const record of records) {
  const match = stableTag.exec(record.tag_name)
  if (match && record.published_at) {
    publications[record.tag_name] = record.published_at
    releases.push({ record, version: match[2]!, family: match[1] })
  }
}
releases.sort((left, right) => right.version.localeCompare(left.version, 'en', { numeric: true }))
const latest = releases[0]
if (!latest) throw new Error('No published stable GitHub release found')

const required = {
  macos: ['macos-arm64.dmg', 'macos-x64.dmg'],
  windows: ['windows-x64-setup.exe', 'windows-x86-setup.exe'],
  linux: ['linux-x64.tar.gz', 'linux-x86.tar.gz'],
}
const downloads: Record<string, string> = {}
const versions: Record<string, string> = {}
for (const [family, suffixes] of Object.entries(required)) {
  const optional =
    family === 'linux' ? ['linux-x64.deb', 'linux-x86.deb', 'linux-x64.AppImage'] : []
  for (const { record, version, family: channel } of releases) {
    if (channel && channel !== family) continue
    const files = Object.fromEntries(
      [...suffixes, ...optional].flatMap((suffix) => {
        const asset = installerFor(record.assets, version, suffix)
        return asset ? [[suffix, asset.browser_download_url]] : []
      }),
    )
    if (!suffixes.every((suffix) => files[suffix])) continue
    Object.assign(downloads, files)
    versions[family] = version
    break
  }
}
const releaseNotes = publicReleaseNotes(publications)
const version = latest.version

export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      releasePublications: publications,
      downloadRelease: {
        version,
        url: latest.record.html_url,
        hasNotes: releaseNotes.some((record) => record.version === version),
        downloads,
        versions,
      },
    },
  },
  compatibilityDate: '2026-11-09',
  devtools: { enabled: false },
  modules: ['@nuxt/eslint'],
  css: ['~/assets/main.css'],
  app: {
    head: {
      link: [
        {
          rel: 'icon',
          type: 'image/webp',
          sizes: '32x32',
          href: `${(process.env.NUXT_APP_BASE_URL || '/').replace(/\/?$/, '/')}icon.webp?v=2`,
        },
      ],
      meta: [
        { name: 'theme-color', content: '#1263eb' },
        { key: 'yandex-owner-1', name: 'yandex-verification', content: '22fdae63d84ef874' },
        { key: 'yandex-owner-2', name: 'yandex-verification', content: '7fcfb470fc1c4541' },
      ],
    },
  },
  nitro: {
    prerender: {
      routes: [
        '/',
        '/docs/',
        ...docsSlugs.map((slug) => `/docs/${slug}/`),
        '/docs/release-notes/',
        ...releaseNotes.map((release) => `/docs/release-notes/${release.version}/`),
        '/license/',
        '/roadmap/',
      ],
      failOnError: true,
    },
  },
  typescript: { strict: true },
})
