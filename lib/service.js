import { original, limits } from '../public/letter.js'

export function reply(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}
function clean(text, publishing) {
  const result = {}
  for (const [key, max] of Object.entries(limits)) {
    const v = text?.[key]
    if (typeof v !== 'string' || v.length > max) return null
    result[key] = publishing ? v.trim() : v
  }
  if (
    publishing &&
    (!result.body || !result.greeting || !result.name || (!result.verse && result.reference))
  )
    return null
  return result
}
// Storage adapters implement read() and a conditional write to avoid lost edits.
export async function handle(request, store, authorized) {
  const editing = request.method === 'POST'
  if (!editing && request.method !== 'GET') return reply({ error: 'Unsupported method.' }, 405)
  if (editing) {
    if (!authorized) return reply({ error: 'Please sign in to edit this letter.' }, 401)
    if (
      !request.headers.get('content-type')?.startsWith('application/json') ||
      request.headers.get('X-Salem-Editor') !== '1'
    )
      return reply({ error: 'Invalid request.' }, 403)
    if (Number(request.headers.get('content-length')) > 26000)
      return reply({ error: 'Letter is too long.' }, 413)
  }
  try {
    const current = await store.read()
    const state = current?.state || {
      published: original,
      draft: null,
      changed: null,
      publishedAt: null,
      version: 0,
    }
    if (!editing) return reply({ published: state.published })
    const input = await request.json().catch(() => null)
    if (input?.action === 'read') return reply(state)
    if (!['draft', 'publish', 'discard'].includes(input?.action))
      return reply({ error: 'Invalid action.' }, 400)
    if (input.version !== state.version)
      return reply(
        { error: 'Someone saved a newer version. Copy your changes, then reload the editor.' },
        409,
      )
    const next = { ...state, version: state.version + 1, changed: new Date().toISOString() }
    if (input.action === 'discard') next.draft = null
    else {
      const letter = clean(input.letter, input.action === 'publish')
      if (!letter)
        return reply(
          { error: 'Check your greeting, message, signature and scripture fields.' },
          422,
        )
      if (input.action === 'publish') {
        next.published = letter
        next.publishedAt = next.changed
        next.draft = null
      } else next.draft = letter
    }
    if (!(await store.write(next, current?.etag)))
      return reply({ error: 'Another edit was saved. Copy your changes and reload.' }, 409)
    return reply(next)
  } catch {
    return reply({ error: 'Storage is unavailable. Keep this page open and try again.' }, 503)
  }
}
