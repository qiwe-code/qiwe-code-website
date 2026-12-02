import assert from 'node:assert/strict'
import test from 'node:test'
import { installerFor } from '../app/installer.ts'

const suffix = 'windows-x64-setup.exe'
function file(name, size = 42) {
  return { name, size, browser_download_url: `https://example.org/releases/${name}` }
}

test('installer lookup accepts both brands and preserves the published URL', () => {
  const historical = file(`iwe-code-1.6.8-${suffix}`)
  const current = file(`qiwe-code-1.6.9-${suffix}`)
  const files = [historical, current]
  assert.equal(installerFor(files, '1.6.8', suffix), historical)
  assert.equal(installerFor(files, '1.6.9', suffix), current)
  assert.equal(installerFor(files, '1.6.9', 'windows-x86-setup.exe'), undefined)
})

test('installer lookup prefers a complete current file and rejects empty or unrelated assets', () => {
  const olderName = file(`iwe-code-1.6.9-${suffix}`)
  const newerName = file(`qiwe-code-1.6.9-${suffix}`)
  const empty = { ...newerName, size: 0 }
  const unrelated = file(`other-1.6.9-${suffix}`)
  assert.equal(installerFor([olderName, newerName], '1.6.9', suffix), newerName)
  assert.equal(installerFor([empty, olderName], '1.6.9', suffix), olderName)
  assert.equal(installerFor([empty, unrelated], '1.6.9', suffix), undefined)
})
