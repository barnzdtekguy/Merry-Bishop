import { get, put, BlobPreconditionFailedError } from '@vercel/blob'
import { timingSafeEqual, createHash } from 'node:crypto'
import { handle, reply } from '../lib/service.js'
const path = 'salem/christmas-2026.json'
const store = {
  async read() {
    const object = await get(path, { access: 'private', useCache: false })
    if (!object) return null
    if (object.statusCode !== 200) throw Error('Storage read failed')
    return { state: await new Response(object.stream).json(), etag: object.blob.etag }
  },
  async write(state, etag) {
    try {
      await put(path, JSON.stringify(state), {
        access: 'private',
        contentType: 'application/json',
        addRandomSuffix: false,
        ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
      })
      return true
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return false
      throw error
    }
  },
}
const digest = (value) => createHash('sha256').update(value).digest()
// This additional per-instance throttle supplements the password, not a global quota.
const attempts = new Map()
export default {
  async fetch(request) {
    let authorized = false
    const configured = !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN)
    if (request.method === 'POST') {
      const password = process.env.BISHOP_EDITOR_PASSWORD
      if (!password || password.trim().length < 20 || !configured)
        return reply(
          {
            error:
              'Editor setup is incomplete. Connect private Vercel Blob storage and set BISHOP_EDITOR_PASSWORD, then redeploy.',
          },
          503,
        )
      const auth = request.headers.get('authorization') || ''
      if (auth.startsWith('Bearer ')) {
        const ip = request.headers.get('x-real-ip') || 'shared'
        const now = Date.now()
        const last = attempts.get(ip)
        const slot = last?.until > now ? last : { count: 0, until: now + 60000 }
        if (slot.count >= 8)
          return reply({ error: 'Too many attempts. Try again in a minute.' }, 429)
        authorized = timingSafeEqual(digest(auth.slice(7)), digest(password))
        if (authorized) attempts.delete(ip)
        else {
          slot.count++
          if (attempts.size > 2048) attempts.clear()
          attempts.set(ip, slot)
        }
      }
    }
    return handle(request, configured ? store : { read: async () => null }, authorized)
  },
}
