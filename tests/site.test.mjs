import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const websiteDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputDirectory = join(websiteDirectory, '.output', 'public')
const baseURL = `${(process.env.NUXT_APP_BASE_URL || '/').replace(/\/$/, '')}/`
const siteURL = 'https://qiwe-code.ru/'
const localOrigin = 'https://website.invalid'
const locales = [
  { language: 'ru', route: '' },
  { language: 'en', route: 'en/' },
  { language: 'es', route: 'es/' },
]

function decode(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (_, entity) => {
    if (entity.startsWith('#x')) return String.fromCodePoint(Number.parseInt(entity.slice(2), 16))
    if (entity.startsWith('#')) return String.fromCodePoint(Number.parseInt(entity.slice(1), 10))
    return { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' }[entity.toLowerCase()]
  })
}

function attributes(source) {
  return Object.fromEntries(
    [...source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s=<>`]+)))?/g)].map(
      ([, name, doubleQuoted, singleQuoted, unquoted]) => [
        name.toLowerCase(),
        decode(doubleQuoted ?? singleQuoted ?? unquoted ?? ''),
      ],
    ),
  )
}

function elements(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'gi'))].map((match) =>
    attributes(match[1]),
  )
}

function readPage(route) {
  const path = join(outputDirectory, route, 'index.html')
  assert.ok(existsSync(path), `Missing generated page: ${path}. Run npm run generate first.`)
  return readFileSync(path, 'utf8')
}

function readCatalog(language) {
  return JSON.parse(readFileSync(join(websiteDirectory, 'app', 'i18n', `${language}.json`), 'utf8'))
}

function catalogLeaves(value, prefix = '') {
  if (typeof value === 'string') {
    assert.ok(value.trim(), `Empty translation: ${prefix}`)
    return [prefix]
  }
  assert.ok(value && typeof value === 'object', `Unsupported translation value: ${prefix}`)
  const entries = Object.entries(value)
  assert.ok(entries.length, `Empty translation group: ${prefix}`)
  return entries.flatMap(([key, child]) => catalogLeaves(child, `${prefix}.${key}`))
}

function staticTarget(url) {
  assert.ok(
    url.pathname.startsWith(baseURL) || url.pathname === baseURL.slice(0, -1),
    `Local URL escapes deployment base ${baseURL}: ${url.pathname}`,
  )
  const relativePath = decodeURIComponent(url.pathname.slice(baseURL.length))
  let target = resolve(outputDirectory, relativePath)
  assert.ok(
    target === outputDirectory || target.startsWith(`${outputDirectory}${sep}`),
    `Local URL escapes generated files: ${url.pathname}`,
  )
  assert.ok(existsSync(target), `Broken local URL: ${url.pathname}`)
  if (statSync(target).isDirectory()) target = join(target, 'index.html')
  assert.ok(existsSync(target), `Missing generated route: ${url.pathname}`)
  return target
}

test('all public pages show the current brand in navigation and titles', () => {
  const pages = readdirSync(outputDirectory, { recursive: true }).filter(
    (file) => file === 'index.html' || file.endsWith(`${sep}index.html`),
  )
  assert.ok(pages.length > 0)
  for (const page of pages) {
    const html = readFileSync(join(outputDirectory, page), 'utf8')
    assert.match(html.match(/<title>(.*?)<\/title>/is)?.[1] ?? '', /\bQIWE Code\b/, page)
    for (const landmark of ['header', 'footer']) {
      const element = html.match(new RegExp(`<${landmark}\\b[^>]*>([\\s\\S]*?)</${landmark}>`, 'i'))
      const text = decode((element?.[1] ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
      assert.match(text, /\bQIWE Code\b/, page)
    }
    const body = html
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<pre\b[^>]*class="license-text"[^>]*>[\s\S]*?<\/pre>/gi, '')
      .replace(/<[^>]+>/g, ' ')
    let visibleText = decode(body)
    if (page.endsWith('index.html')) {
      const notice = readCatalog(elements(html, 'html')[0].lang).download.previousName
      const oldInstaller = elements(html, 'a').some((link) =>
        /\/iwe-code-[^/]+\.(?:dmg|exe|deb|AppImage|tar\.gz)$/.test(link.href ?? ''),
      )
      assert.equal(visibleText.includes(notice), oldInstaller, page)
      visibleText = visibleText.replace(notice, '')
    }
    assert.doesNotMatch(visibleText, /\bIWE\b/, page)
  }
})

test('catalogs cover the same fields and Russian uses unprefixed paths', () => {
  const keys = catalogLeaves(readCatalog('en')).sort()
  for (const { language, route } of locales) {
    assert.deepEqual(catalogLeaves(readCatalog(language)).sort(), keys)
    assert.equal(elements(readPage(route), 'html')[0].lang, language)
  }
  assert.ok(!existsSync(join(outputDirectory, 'ru')))
})

function checkAlternates(links) {
  const path = new URL(links.find((link) => link.rel === 'canonical').href).pathname
    .replace(/^\/(en|es)\//, '/')
    .slice(1)
  const alternatives = links.filter((link) => link.rel === 'alternate')
  assert.equal(alternatives.length, 4)
  for (const { language, route } of [...locales, { language: 'x-default', route: '' }]) {
    assert.equal(
      alternatives.find((link) => link.hreflang === language)?.href,
      new URL(route + path, siteURL).href,
    )
  }
}

test('the sitemap lists generated pages at their canonical URLs', () => {
  const sitemap = readFileSync(join(outputDirectory, 'sitemap.xml'), 'utf8')
  const robots = readFileSync(join(outputDirectory, 'robots.txt'), 'utf8')
  assert.deepEqual(
    robots.split(/\r?\n/).filter((line) => line.startsWith('Sitemap:')),
    [`Sitemap: ${new URL('sitemap.xml', siteURL).href}`],
  )

  const urls = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  assert.match(sitemap, /<sitemapindex /)
  assert.deepEqual(
    urls(sitemap),
    locales.map(({ language }) => siteURL + 'sitemap-' + language + '.xml'),
  )
  const locations = locales.flatMap(({ language, route }) => {
    const file = readFileSync(join(outputDirectory, 'sitemap-' + language + '.xml'), 'utf8')
    assert.match(file, /<urlset /)
    const entries = urls(file)
    const html = readPage(route + 'sitemap/')
    const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1]
    const paths = elements(main, 'a').map((link) => link.href)
    assert.equal(elements(html, 'html')[0].lang, language)
    for (const entry of entries) {
      const path = new URL(entry).pathname.slice(1)
      assert.equal(elements(readPage(path), 'html')[0].lang, language, entry)
      if (path !== route + 'sitemap/') assert.ok(paths.includes(baseURL + path), entry)
    }
    assert.equal(paths.length, entries.length - 1)
    return entries
  })
  assert.ok(locations.includes(siteURL), 'The sitemap must list the home page')
  const generated = readdirSync(outputDirectory, { recursive: true })
    .filter((f) => f.endsWith('index.html'))
    .map((f) => new URL(f.split(sep).join('/').slice(0, -10), siteURL).href)
  assert.deepEqual(locations.sort(), generated.sort())
  for (const location of locations) {
    const url = new URL(location)
    assert.equal(url.origin, new URL(siteURL).origin)
    const html = readPage(url.pathname.slice(1))
    const canonical = elements(html, 'link').find((link) => link.rel === 'canonical')
    assert.equal(canonical?.href, location)
    checkAlternates(elements(html, 'link'))
    assert.equal(elements(html, 'h1').length, 1, location)
    assert.ok(elements(html, 'meta').find((m) => m.name === 'description')?.content, location)
    const here = new URL(baseURL + url.pathname.slice(1), localOrigin)
    for (const link of elements(html, 'a')) {
      const target = new URL(link.href, here)
      if (target.origin === localOrigin) staticTarget(target)
    }
  }
})

test('published bitmap images use WebP throughout the website', () => {
  assert.ok(existsSync(outputDirectory), 'Run npm run generate before checking published images')
  const files = readdirSync(outputDirectory, { recursive: true })
  assert.ok(
    files.some((file) => String(file).endsWith('.webp')),
    'The website needs its WebP images',
  )
  assert.deepEqual(
    files.filter((file) => /\.(png|jpe?g|gif|bmp|avif|tiff?|ico)$/i.test(String(file))),
    [],
  )
  for (const { route } of locales) {
    const html = readPage(route)
    const pixel =
      '<noscript><div><img src="https://mc.yandex.ru/watch/115090319" style="position:absolute; left:-9999px;" alt=""></div></noscript>'
    assert.ok(html.includes(pixel), 'The fallback counter must be inside noscript')
    for (const image of elements(html.replace(pixel, ''), 'img')) {
      assert.match(new URL(image.src, localOrigin).pathname, /\.webp$/i)
    }
  }
})

for (const { language, route } of locales) {
  test(`${language} page has localized content and complete search metadata`, () => {
    const html = readPage(route)
    const catalog = readCatalog(language)
    assert.equal(elements(html, 'html')[0]?.lang, language)
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]
    assert.equal(decode(title ?? ''), catalog.meta.title)
    const description = elements(html, 'meta').find((entry) => entry.name === 'description')
    assert.equal(description?.content, catalog.meta.description)
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? ''
    const verificationTags = elements(head, 'meta').filter(
      (entry) => entry.name === 'yandex-verification',
    )
    assert.deepEqual(
      verificationTags.map((entry) => entry.content),
      ['22fdae63d84ef874', '7fcfb470fc1c4541'],
    )
    assert.equal(elements(html, 'h1').length, 1, 'Each page needs one main heading')

    const visibleText = decode(
      html
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]*>/g, ' '),
    ).replace(/\s+/g, ' ')
    for (const key of ['features', 'workflow', 'download']) {
      assert.ok(visibleText.includes(catalog.nav[key]), `Missing localized navigation: ${key}`)
    }

    const links = elements(html, 'link')
    const canonical = links.filter((entry) => entry.rel === 'canonical')
    assert.equal(canonical.length, 1, 'Each page needs one canonical URL')
    assert.equal(canonical[0].href, new URL(route, siteURL).href)
    checkAlternates(links)
    const developer = elements(html, 'a').find((entry) =>
      /^https:\/\/vamez\.ru\/?$/.test(entry.href ?? ''),
    )
    assert.ok(developer, 'The developer credit must link to https://vamez.ru')
  })

  test(`${language} page resolves local assets, routes, and fragment links under ${baseURL}`, () => {
    const html = readPage(route)
    const pageURL = new URL(`${baseURL}${route}`, localOrigin)
    let localAssets = 0
    for (const match of html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)) {
      const tag = match[1].toLowerCase()
      const entry = attributes(match[2])
      const references = [entry.src, entry.href].filter(Boolean)
      if (entry.srcset) {
        references.push(
          ...entry.srcset.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]),
        )
      }
      for (const reference of references) {
        const url = new URL(reference, pageURL)
        if (url.origin !== localOrigin) continue
        const target = staticTarget(url)
        if (tag !== 'a') localAssets += 1
        if (url.hash && url.hash !== '#') {
          const targetHTML = readFileSync(target, 'utf8')
          const ids = [...targetHTML.matchAll(/<[a-z][\w-]*\b([^>]*)>/gi)].map(
            (element) => attributes(element[1]).id,
          )
          assert.ok(
            ids.includes(decodeURIComponent(url.hash.slice(1))),
            `Broken fragment link: ${reference}`,
          )
        }
      }
    }
    assert.ok(localAssets > 0, 'The generated page must reference its local assets')
  })
}

const editor = JSON.parse(readFileSync(join(websiteDirectory, '.data', 'editor.json'), 'utf8'))
const releaseNotes = editor.notes.filter((release) => release.items.length > 0)

// Unpublished tags and historical development versions have no public pages.
const unpublishedVersions = [
  '1.0.5',
  '1.1.0',
  '1.2.0',
  '1.3.0',
  ...releaseNotes
    .filter((record) => record.status === 'development')
    .map((record) => record.version),
]

for (const { language, route } of locales) {
  const releaseIndex = `${route}docs/release-notes/`
  test(`${language} release history links only public notes`, () => {
    const html = readPage(releaseIndex)
    const catalog = readCatalog(language)
    assert.equal(elements(html, 'html')[0]?.lang, language)
    assert.equal(elements(html, 'h1').length, 1)
    assert.ok(decode(html).includes(catalog.releaseNotes.title))
    const links = elements(html, 'a')
    const paths = links.map((link) => link.href)
    for (const version of ['1.0.8', '1.4.0']) {
      assert.ok(paths.includes(`${baseURL}${releaseIndex}${version}/`))
    }
    for (const version of unpublishedVersions) {
      assert.ok(!paths.includes(`${baseURL}${releaseIndex}${version}/`))
      assert.ok(!existsSync(join(outputDirectory, releaseIndex, version, 'index.html')))
    }
    for (const release of releaseNotes.filter((record) => record.status === 'released')) {
      const path = `${baseURL}${releaseIndex}${release.version}/`
      assert.ok(paths.includes(path), `Missing release link: ${path}`)
      staticTarget(new URL(path, localOrigin))
    }
  })

  test(`${language} version pages preserve translations, publication status, and navigation`, () => {
    const catalog = readCatalog(language)
    const versions = elements(readPage(releaseIndex), 'article')
      .map((entry) => entry['data-version'])
      .filter(Boolean)
    for (const version of versions) {
      const release = releaseNotes.find((record) => record.version === version)
      assert.ok(release, `Missing authored notes: ${version}`)
      const path = `${releaseIndex}${version}/`
      const html = readPage(path)
      const publishedFromPrepared = release.status === 'prepared' && version !== 'unreleased'
      const status = publishedFromPrepared ? 'released' : release.status
      const content = decode(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ''))
      assert.equal(elements(html, 'html')[0]?.lang, language)
      assert.equal(elements(html, 'h1').length, 1)
      assert.ok(content.includes(catalog.releaseNotes.status[status]))
      for (const item of release.items) {
        const original = item.text[language]
        const expected =
          item.id === 'iwe-code-name' && item.text.en === 'The application is now named IWE Code.'
            ? {
                ru: 'В этой версии приложение получило первое название.',
                en: 'This release introduced the application’s original product name.',
                es: 'Esta versión introdujo el primer nombre de la aplicación.',
              }[language]
            : original.replace(/\bIWE\b/g, 'QIWE')
        assert.ok(content.includes(expected), `Missing ${language} note: ${item.id}`)
      }
      const dates = elements(html, 'time')
      if (publishedFromPrepared) {
        assert.equal(dates.length, 1)
        assert.ok(Number.isFinite(Date.parse(dates[0].datetime)))
      } else {
        assert.deepEqual(
          dates.map((date) => date.datetime),
          release.publishedAt ? [release.publishedAt] : [],
        )
      }
      const metadata = elements(html, 'link')
      assert.equal(
        metadata.find((link) => link.rel === 'canonical')?.href,
        new URL(path, siteURL).href,
      )
      const links = elements(html, 'a')
      checkAlternates(metadata)
      const tags = links.filter((link) => link.href?.includes('/releases/tag/'))
      const publishedTags = tags.map((link) =>
        decodeURIComponent(link.href.split('/releases/tag/')[1]),
      )
      if (publishedFromPrepared) {
        assert.ok(publishedTags.length > 0)
        assert.ok(publishedTags.every((tag) => [`v${version}`, `macos-v${version}`].includes(tag)))
      } else {
        assert.deepEqual(publishedTags, release.tags)
      }
      for (const link of links) {
        const url = new URL(link.href, new URL(`${baseURL}${path}`, localOrigin))
        if (url.origin === localOrigin) staticTarget(url)
      }
    }
  })
}

for (const { language, route } of locales) {
  test(`${language} license page preserves the project license and localized navigation`, () => {
    const html = readPage(`${route}license/`)
    const catalog = readCatalog(language)
    const original = editor.license
    assert.equal(
      decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
      catalog.license.metaTitle,
    )
    const displayed = html.match(/<pre\b[^>]*>([\s\S]*?)<\/pre>/i)?.[1]
    assert.equal(decode(displayed ?? '').trim(), original.trim())
    assert.equal(elements(html, 'html')[0]?.lang, language)
    assert.equal(elements(html, 'pre')[0]?.lang, 'en')
    assert.equal(elements(html, 'h1').length, 1)
    const links = elements(html, 'link')
    assert.equal(
      links.find((link) => link.rel === 'canonical')?.href,
      new URL(`${route}license/`, siteURL).href,
    )
    checkAlternates(links)
    assert.ok(
      elements(readPage(route), 'a').some((link) => link.href === `${baseURL}${route}license/`),
    )
  })
}

for (const { language, route } of locales) {
  test(`${language} module guide documents the package format and protocol`, () => {
    const html = readPage(`${route}docs/module-development/`)
    const catalog = readCatalog(language)
    assert.equal(elements(html, 'html')[0]?.lang, language)
    assert.equal(elements(html, 'h1').length, 1)
    const guide = catalog.docs.pages['module-development']
    assert.ok(decode(html).includes(guide.title))
    const visibleText = decode(
      html
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]*>/g, ' '),
    ).replace(/\s+/g, ' ')
    for (const section of guide.sections) {
      assert.ok(visibleText.includes(section.heading), `Missing module section: ${section.heading}`)
    }
    const terms = guide.sections.flatMap((section) =>
      section.table ? section.table.rows.map((row) => row.term) : [],
    )
    for (const term of terms) {
      assert.ok(visibleText.includes(term), `Missing module fact: ${term}`)
    }
    const code = decode(html.match(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)?.join(' ') ?? '')
    assert.ok(code.includes('"id": "hello-module"'), 'The guide must show a manifest example')
    assert.ok(code.includes('"type":"initialize"'), 'The guide must show protocol examples')
    assert.ok(code.includes('hello-module.qiwe-module'), 'Guide covers packages')
    const links = elements(html, 'link')
    assert.equal(
      links.find((link) => link.rel === 'canonical')?.href,
      new URL(`${route}docs/module-development/`, siteURL).href,
    )
    checkAlternates(links)
    for (const anchor of elements(html, 'a')) {
      const url = new URL(
        anchor.href,
        new URL(`${baseURL}${route}docs/module-development/`, localOrigin),
      )
      if (url.origin === localOrigin) staticTarget(url)
    }
  })
}

for (const { language, route } of locales) {
  test(`${language} documentation section renders the sidebar and every page`, () => {
    const catalog = readCatalog(language)
    const slugs = ['overview', ...Object.keys(catalog.docs.pages), 'release-notes']
    const paths = slugs.map((slug) =>
      slug === 'overview' ? `${route}docs/` : `${route}docs/${slug}/`,
    )
    for (const path of paths) {
      const html = readPage(path)
      assert.equal(elements(html, 'html')[0]?.lang, language)
      assert.equal(elements(html, 'h1').length, 1, `Missing main heading: ${path}`)
      const links = elements(html, 'link')
      assert.equal(
        links.find((link) => link.rel === 'canonical')?.href,
        new URL(path, siteURL).href,
      )
    }
    const sitemap = readFileSync(join(outputDirectory, `sitemap-${language}.xml`), 'utf8')
    for (const [slug, guide] of Object.entries(catalog.docs.pages)) {
      const path = `${route}docs/${slug}/`
      const html = readPage(path)
      const visible = decode(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ''))
      assert.ok(visible.includes(guide.title), `Missing guide title: ${path}`)
      for (const { heading } of guide.sections) {
        assert.ok(visible.includes(heading), `Missing guide section: ${path} ${heading}`)
      }
      assert.ok(sitemap.includes(`<loc>${new URL(path, siteURL).href}</loc>`))
    }
    const overviewAnchors = elements(readPage(`${route}docs/`), 'a')
    for (const path of paths) {
      assert.ok(
        overviewAnchors.some((link) => link.href === `${baseURL}${path}`),
        `The docs overview misses the link: ${path}`,
      )
    }
    for (const path of paths) {
      const html = readPage(path)
      const sidebar = elements(html, 'a').filter((link) =>
        link.href?.startsWith(`${baseURL}${route}docs/`),
      )
      for (const link of sidebar) {
        staticTarget(new URL(link.href, new URL(`${baseURL}${path}`, localOrigin)))
      }
    }
  })
}

for (const { language, route } of locales) {
  test(language + ' discovery pages include examples, references and correct installers', () => {
    const catalog = readCatalog(language)
    const seen = []
    for (const section of Object.keys(catalog.sections)) {
      const index = readPage(route + section)
      const prefix = baseURL + route + section + '/'
      const paths = new Set(
        elements(index, 'a')
          .map((a) => a.href)
          .filter((href) => href.startsWith(prefix) && href !== prefix),
      )
      for (const path of paths) {
        const key = path.split('/').filter(Boolean).at(-1)
        const entry = catalog.articles[key]
        assert.ok(entry, path)
        seen.push(key)
        const html = readPage(path.slice(baseURL.length))
        const main = decode(html.match(/<main[^>]*>([\s\S]+?)<\/main>/)[1])
        for (const field of Object.values(entry))
          assert.ok(main.includes(field), path + ' ' + field)
        const hrefs = elements(main, 'a').map((a) => a.href)
        assert.ok(
          hrefs.some((href) => href.startsWith(baseURL + route + 'docs/')),
          path,
        )
        if (section === 'download') {
          const platforms = elements(main, 'article')
            .map((a) => a['data-platform'])
            .filter(Boolean)
          assert.deepEqual(platforms, [key])
          const packages = hrefs.filter((href) => href.includes('releases/download/'))
          assert.ok(
            packages.length >= 2 && packages.every((href) => href.includes('-' + key + '-')),
            path,
          )
        }
        if (section === 'compare')
          assert.ok(
            hrefs.some((href) => href.startsWith('https://')),
            path,
          )
      }
    }
    assert.deepEqual(seen.sort(), Object.keys(catalog.articles).sort())
  })
}

test('each homepage describes the downloadable editor in JSON-LD', () => {
  for (const { language, route } of locales) {
    const html = readPage(route)
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)]
    assert.equal(blocks.length, 1)
    const data = JSON.parse(blocks[0][1])
    assert.equal(data['@context'], 'https://schema.org')
    assert.equal(data['@type'], 'SoftwareApplication')
    assert.equal(data.name, 'QIWE Code')
    assert.equal(data.description, readCatalog(language).meta.description)
    assert.equal(data.url, siteURL + route)
    assert.equal(data.downloadUrl, data.url + '#download')
    assert.equal(data.license, data.url + 'license/')
    assert.deepEqual(data.operatingSystem, ['macOS', 'Windows', 'Linux'])
    assert.equal(data.offers.price, 0)
    assert.match(data.softwareVersion, /^\d+\.\d+\.\d+$/)
    assert.ok(html.includes('v' + data.softwareVersion + '<'))
    assert.ok(elements(html, 'a').some((a) => a.href === baseURL + route + 'sitemap/'))
  }
})
