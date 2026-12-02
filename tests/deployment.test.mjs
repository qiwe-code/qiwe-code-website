import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import test from 'node:test'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const generated = JSON.parse(
  await readFile(new URL('../.output/public/site-build.json', import.meta.url), 'utf8'),
)

test('scheduled deployment compares the published website commit, inputs, and deployment base', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'qiwe-website-marker-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  let status = 200
  let marker = { ...generated, editorCommit: 'an-unrelated-editor-change' }
  const server = createServer((req, res) => {
    assert.equal(req.url, '/staging/site-build.json')
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(marker))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const url = `http://127.0.0.1:${server.address().port}/staging`
  async function compare(name) {
    const output = join(directory, name)
    await exec(process.execPath, ['scripts/build-marker.mjs', url], {
      env: { ...process.env, GITHUB_OUTPUT: output },
    })
    return (await readFile(output, 'utf8')).trim()
  }
  assert.equal(await compare('current'), 'changed=false')
  for (const key of ['websiteCommit', 'editorDataSha256', 'basePath']) {
    marker = { ...generated, [key]: 'previous value' }
    assert.equal(await compare(key), 'changed=true')
  }
  status = 404
  assert.equal(await compare('missing'), 'changed=true')
  status = 503
  await assert.rejects(compare('offline'), /HTTP 503/)
})
