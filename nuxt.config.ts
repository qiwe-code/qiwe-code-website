import { releases as records } from './.data/editor.json'
import { locales } from './app/locales'
import { siteRoutes } from './app/site-routes'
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
  css: ['~/assets/main.css', '~/assets/landing.css', '~/assets/docs.css'],
  app: {
    head: {
      script: [
        {
          innerHTML: `
            if (location.hostname === 'qiwe-code.ru') {
              (function(m,e,t,r,i,k,a){
                m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                m[i].l=1*new Date();
                for (var j=0; j<document.scripts.length; j++) {
                  if (document.scripts[j].src === r) return;
                }
                k=e.createElement(t);
                a=e.getElementsByTagName(t)[0];
                k.async=1;
                k.src=r;
                a.parentNode.insertBefore(k,a);
              })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=115090319', 'ym');

              ym(115090319, 'init', {
                ssr: true, webvisor: true, clickmap: true, ecommerce: 'dataLayer',
                referrer: document.referrer, url: location.href,
                accurateTrackBounce: true, trackLinks: true
              });
            }
          `,
        },
      ],
      noscript: [
        {
          tagPosition: 'bodyOpen',
          innerHTML:
            '<div><img src="https://mc.yandex.ru/watch/115090319" style="position:absolute; left:-9999px;" alt=""></div>',
        },
      ],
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
  hooks: {
    'pages:extend'(pages) {
      // Aliases share route identity. Distinct records allow a language-only navigation.
      const originals = [...pages]
      for (const language of locales) {
        if (language === 'ru') continue
        for (const page of originals) {
          pages.push({
            ...page,
            name: language + '-' + page.name,
            path: '/' + language + page.path,
          })
        }
      }
    },
  },
  nitro: {
    prerender: {
      routes: [
        '/sitemap.xml',
        ...locales.map((code) => '/sitemap-' + code + '.xml'),
        ...siteRoutes(releaseNotes.map((note) => note.version)),
      ],
      failOnError: true,
    },
  },
  typescript: { strict: true },
})
