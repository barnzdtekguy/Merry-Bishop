import test from 'node:test'
import assert from 'node:assert/strict'
import { handle } from '../lib/service.js'
import { original } from '../public/letter.js'
const url = 'https://example.org/api/letter'
const post = (action, version, letter) =>
  new Request(url, {
    method: 'POST',
    headers: { 'X-Salem-Editor': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, version, letter }),
  })
const demo = { ...original, greeting: 'Dear Salem family,', body: 'Peace be with you.' }
const memory = () => {
  let record
  return {
    read: async () => record,
    write: async (state, etag) => {
      if (record?.etag !== etag) return false
      record = { state, etag: String(state.version) }
      return true
    },
  }
}
test('A saved draft survives reopening and stays off the reader page until published', async () => {
  const store = memory()
  const read = async () => (await handle(new Request(url), store, false)).json()
  assert.deepEqual(await read(), { published: original })
  assert.equal((await handle(post('draft', 0, demo), store, true)).status, 200)
  assert.deepEqual(await read(), { published: original })
  assert.deepEqual((await (await handle(post('read'), store, true)).json()).draft, demo)
  assert.equal((await handle(post('publish', 1, demo), store, true)).status, 200)
  assert.deepEqual(await read(), { published: demo })
  assert.equal((await store.read()).state.draft, null)
})
test('An old tab cannot overwrite a newer letter, and restoring discards only a draft', async () => {
  const store = memory()
  await handle(post('draft', 0, demo), store, true)
  assert.equal((await handle(post('publish', 0, demo), store, true)).status, 409)
  await handle(post('discard', 1), store, true)
  const { state } = await store.read()
  assert.deepEqual(state.published, original)
  assert.equal(state.draft, null)
})
test('Private actions require authorisation', async () => {
  for (const action of ['read', 'draft', 'publish', 'discard'])
    assert.equal((await handle(post(action, 0, demo), memory(), false)).status, 401)
})
test('A partial letter can be drafted but needs a message for publication', async () => {
  const store = memory()
  const empty = { ...demo, body: '' }
  assert.equal((await handle(post('draft', 0, empty), store, true)).status, 200)
  assert.equal((await handle(post('publish', 1, empty), store, true)).status, 422)
  assert.equal(
    (await handle(post('publish', 1, { ...demo, body: 'a'.repeat(2001) }), store, true)).status,
    422,
  )
})
