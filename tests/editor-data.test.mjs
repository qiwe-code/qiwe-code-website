import assert from 'node:assert/strict'
import test from 'node:test'
import { publishedReleases } from '../scripts/editor-data.mjs'

function asset(name, size = 42) {
  return { name, size, browser_download_url: `https://example.org/download/${name}` }
}

function release(tagName, assets) {
  return {
    tag_name: tagName,
    html_url: `https://example.org/releases/tag/${tagName}`,
    published_at: '2026-12-02T00:00:00Z',
    assets,
  }
}

test('a new latest release appears even when GitHub still lists the previous history', () => {
  const platform = release('macos-v1.6.7', [asset('previous.dmg')])
  const previous = release('v1.6.8', [asset('previous.exe')])
  const latest = release('v1.6.9', [asset('current.exe')])
  const result = publishedReleases([platform, previous, { ...latest, prerelease: true }], latest)
  assert.deepEqual(result, [platform, previous, latest])
})

test('the same tag keeps all uploaded files without duplicating assets', () => {
  const listed = release('v1.6.9', [asset('linux.deb'), asset('windows.exe')])
  const latest = release('v1.6.9', [asset('macos.dmg'), asset('windows.exe', 0)])
  assert.deepEqual(publishedReleases([listed], latest), [
    { ...latest, assets: [asset('linux.deb'), asset('macos.dmg'), asset('windows.exe')] },
  ])
})

test('platform history remains available when the repository has no designated latest release', () => {
  const platform = release('linux-v1.6.7', [asset('linux.deb')])
  assert.deepEqual(publishedReleases([platform], null), [platform])
})
