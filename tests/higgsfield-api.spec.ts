import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { packagePath } from '../src/infra/paths.ts'

it('submits, resumes, and reads Higgsfield jobs through the narrow SDK bridge', () => {
  const directory = mkdtempSync(join(tmpdir(), 'higgsfield-api-'))
  const helper = packagePath('skills', 'dsh-superagent-higgsfield', 'scripts', 'higgsfield_api.py')
  const id = '12345678-1234-1234-1234-123456789012'
  try {
    writeFileSync(join(directory, 'higgsfield_client.py'), [
      'class Queued: pass',
      'class SyncClient:',
      '    def submit(self, model, arguments):',
      '        assert model == "image/example"',
      '        assert arguments == {"prompt": "private request text"}',
      `        return type("Controller", (), {"request_id": "${id}"})()`,
      '    def status(self, request_id):',
      '        assert request_id == "' + id + '"',
      '        return Queued()',
      '    def result(self, request_id):',
      '        assert request_id == "' + id + '"',
      '        return {"images": [{"url": "https://media.example/image.png"}]}',
    ].join('\n'))
    writeFileSync(join(directory, 'request.json'), JSON.stringify({ model: 'image/example', arguments: { prompt: 'private request text' } }))
    const run = (...args: string[]) => spawnSync('python3', [helper, ...args], {
      cwd: directory, encoding: 'utf8', env: { ...process.env, PYTHONPATH: directory },
    })
    const submitted = run('submit', '--request', 'request.json')
    expect(submitted.status).toBe(0)
    expect(submitted.stdout).toBe(`{"request_id": "${id}"}\n`)
    expect(submitted.stdout).not.toContain('private request text')
    expect(run('status', '--request-id', id).stdout).toBe(`{"request_id": "${id}", "status": "queued"}\n`)
    expect(run('result', '--request-id', id).stdout).toBe('{"images": [{"url": "https://media.example/image.png"}]}\n')
    expect(run('status', '--request-id', 'not-an-id').status).not.toBe(0)
  } finally { rmSync(directory, { recursive: true, force: true }) }
})
