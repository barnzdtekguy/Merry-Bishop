import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import api from '../api/letter.js'
import { original } from '../public/letter.js'

test('Vercel reader, editor password, private persistence and changed published version', async (t) => {
  // No live service or real credentials are used.
  const password = randomBytes(24).toString('hex')
  process.env.BISHOP_EDITOR_PASSWORD = password
  delete process.env.BLOB_READ_WRITE_TOKEN
  delete process.env.BLOB_STORE_ID
  delete process.env.VERCEL_OIDC_TOKEN
  const query = (action, pass, version, letter) =>
    api.fetch(
      new Request('https://example.org/api/letter', {
        method: action ? 'POST' : 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Salem-Editor': '1',
          ...(pass ? { authorization: 'Bearer ' + pass } : {}),
        },
        body: action ? JSON.stringify({ action, version, letter }) : undefined,
      }),
    )
  assert.equal((await query('read')).status, 503)
  assert.deepEqual(await (await query()).json(), { published: original })
  process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_testbucket_placeholder'
  let saved,
    revision = 0
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (init.method === 'GET') {
      if (!saved) return new Response(null, { status: 404 })
      return Response.json(saved, { headers: { etag: 'v' + revision } })
    }
    assert.equal(init.method, 'PUT')
    saved = await new Response(init.body).json()
    revision++
    return Response.json({
      url: 'https://example.org/salem/christmas-2026.json',
      pathname: 'salem/christmas-2026.json',
      etag: 'v' + revision,
    })
  })
  assert.equal((await query('read')).status, 401)
  assert.equal((await query('draft', 'wrong', 0, original)).status, 401)
  assert.equal((await query('read', password)).status, 200)
  const change = { ...original, greeting: 'My dear friends,' }
  assert.equal((await query('draft', password, 0, change)).status, 200)
  assert.deepEqual(await (await query()).json(), { published: original })
  assert.equal((await query('publish', password, 1, change)).status, 200)
  assert.deepEqual(await (await query()).json(), { published: change })
})
