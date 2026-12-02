import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'

const { revision, digest } = JSON.parse(
  readFileSync(new URL('../.data/editor.json', import.meta.url), 'utf8'),
)
const marker = {
  websiteCommit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  editorCommit: revision,
  editorDataSha256: digest,
  basePath: process.env.NUXT_APP_BASE_URL || '/',
}
writeFileSync(new URL('../public/site-build.json', import.meta.url), JSON.stringify(marker) + '\n')

if (process.argv[2]) {
  const url = new URL('site-build.json', process.argv[2].replace(/\/?$/, '/'))
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20_000) })
  if (!response.ok && response.status !== 404)
    throw new Error(`Published marker: HTTP ${response.status}`)
  const published = response.ok ? await response.json() : {}
  const changed =
    marker.websiteCommit !== published.websiteCommit ||
    marker.editorDataSha256 !== published.editorDataSha256 ||
    marker.basePath !== published.basePath
  console.log(changed ? 'Published inputs have changed' : 'Published inputs are current')
  if (process.env.GITHUB_OUTPUT)
    writeFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`, { flag: 'a' })
}
