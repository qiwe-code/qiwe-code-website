import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

const repository = 'qiwe-code/qiwe-code'
const api = `https://api.github.com/repos/${repository}`
const ledger = 'docs/release-notes/releases.json'
const directory = new URL('../.data/', import.meta.url)
const snapshot = new URL('editor.json', directory)
const stableTag = /^(?:(?:macos|windows|linux)-)?v\d+\.\d+\.\d+$/

async function github(path, accept = 'application/vnd.github+json') {
  const response = await fetch(`${api}/${path}`, {
    headers: {
      Accept: accept,
      ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(30_000),
  })
  if (response.status === 404 && path === 'releases/latest') return null
  if (!response.ok) throw new Error(`GitHub ${path}: HTTP ${response.status}`)
  return response
}

export function publishedReleases(history, latest) {
  const releases = new Map()
  for (const release of latest ? [...history, latest] : history) {
    if (
      !stableTag.test(release.tag_name) ||
      release.draft ||
      release.prerelease ||
      !release.published_at
    )
      continue
    const assets = releases.get(release.tag_name)?.assets || new Map()
    for (const { name, browser_download_url, size } of release.assets) {
      if (size > 0 || !assets.has(name)) assets.set(name, { name, browser_download_url, size })
    }
    releases.set(release.tag_name, {
      tag_name: release.tag_name,
      published_at: release.published_at,
      html_url: release.html_url,
      assets,
    })
  }
  if (!releases.size) throw new Error('No published stable GitHub release found')
  return Array.from(releases.values(), (release) => ({
    ...release,
    assets: [...release.assets.values()].sort((left, right) =>
      left.name.localeCompare(right.name, 'en'),
    ),
  })).sort((left, right) => left.tag_name.localeCompare(right.tag_name, 'en'))
}

async function stableReleases() {
  const [latestResponse, firstPage] = await Promise.all([
    github('releases/latest'),
    github('releases?per_page=100&page=1'),
  ])
  const history = await firstPage.json()
  let response = firstPage
  for (let page = 2; response.headers.get('link')?.includes('rel="next"'); page++) {
    response = await github(`releases?per_page=100&page=${page}`)
    history.push(...(await response.json()))
  }
  return publishedReleases(history, latestResponse && (await latestResponse.json()))
}

async function sync() {
  const local = process.env.QIWE_EDITOR_DIR || process.env.IWE_EDITOR_DIR
  const revision = local
    ? execFileSync('git', ['-C', local, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
    : (await (await github('commits/main')).json()).sha
  if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error('Expected an editor commit SHA')
  const read = async (path) =>
    local
      ? readFileSync(join(local, path), 'utf8')
      : (await github(`contents/${path}?ref=${revision}`, 'application/vnd.github.raw+json')).text()
  const [text, license, releases] = await Promise.all([
    read(ledger),
    read('LICENSE'),
    stableReleases(),
  ])
  const notes = JSON.parse(text)
  if (!Array.isArray(notes) || !notes.length || !license.trim())
    throw new Error('Missing editor content')
  const data = { notes, license, releases }
  const digest = createHash('sha256').update(JSON.stringify(data)).digest('hex')
  mkdirSync(directory, { recursive: true })
  const pending = new URL(`editor-${process.pid}.tmp`, directory)
  writeFileSync(pending, JSON.stringify({ revision, digest, ...data }))
  renameSync(pending, snapshot)
  console.log(`Prepared ${repository}@${revision} and ${releases.length} stable releases`)
}

if (import.meta.main && (!process.argv.includes('--if-missing') || !existsSync(snapshot)))
  await sync()
