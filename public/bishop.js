import { limits, drawLetter } from './letter.js'
const $ = (id) => document.getElementById(id)
let password = '',
  state,
  dirty = false,
  busy = false,
  pending = ''
const form = $('edit')
for (const [key, max] of Object.entries(limits)) $(key).maxLength = max
const values = () => Object.fromEntries(new FormData(form))
function notice(text, alert = false) {
  $('feedback').textContent = text
  $('feedback').classList.toggle('alert', alert)
}
function update() {
  const data = values()
  $('count').textContent = data.body.length + ' / ' + limits.body
  drawLetter($('sample'), data)
  const saved = state.draft || state.published
  dirty = Object.keys(limits).some((k) => data[k] !== saved[k])
  $('state').textContent = dirty
    ? 'Unsaved changes'
    : state.draft
      ? 'Private draft saved'
      : 'Published version'
  $('reset').disabled = !dirty && !state.draft
}
form.oninput = () => {
  update()
  notice(
    dirty
      ? 'Save your draft before leaving this page.'
      : 'Only published changes appear on the card.',
  )
}
form.onsubmit = (e) => e.preventDefault()
async function request(action) {
  const headers = { 'Content-Type': 'application/json', 'X-Salem-Editor': '1' }
  if (password) headers.Authorization = 'Bearer ' + password
  const response = await fetch('/api/letter', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      action,
      version: state?.version,
      letter: action === 'read' ? undefined : values(),
    }),
  })
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw Error('The editor needs a running letter service.')
  const result = await response.json()
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status })
  return result
}
function fill(data) {
  state = data
  for (const key of Object.keys(limits)) $(key).value = (state.draft || state.published)[key]
  update()
}
async function unlock() {
  $('login').hidden = $('retry').hidden = true
  try {
    fill(await request('read'))
    $('gate').hidden = true
    $('desk').hidden = false
    $('lock').hidden = !password
    notice(
      state.draft
        ? 'Only you can see this draft until you publish.'
        : 'Only published changes appear on the card.',
    )
  } catch (e) {
    if (e.status === 401) {
      $('prompt').textContent = password
        ? 'Check the editor password and try again.'
        : 'Sign in to write and publish your Christmas letter.'
      password = ''
      $('login').hidden = false
      $('password').focus()
    } else {
      $('prompt').textContent = e.message
      $('retry').hidden = false
    }
  }
}
$('retry').onclick = unlock
$('login').onsubmit = (e) => {
  e.preventDefault()
  password = $('password').value
  $('password').value = ''
  unlock()
}
$('lock').onclick = () => location.reload()
function view(preview) {
  $('desk').classList.toggle('showing', preview)
  $('read').setAttribute('aria-pressed', String(preview))
  $('write').setAttribute('aria-pressed', String(!preview))
  window.scrollTo(0, 0)
}
$('read').onclick = () => view(true)
$('write').onclick = () => view(false)
function ask(action, title, text, label) {
  pending = action
  $('confirm').querySelector('h2').textContent = title
  $('confirm').querySelector('p').textContent = text
  $('yes').textContent = label
  $('confirm').showModal()
}
$('publish').onclick = () => {
  for (const k of ['greeting', 'body', 'name']) {
    if (!$(k).value.trim()) {
      view(false)
      $(k).focus()
      notice('Complete the greeting, letter and signature before publishing.', true)
      return
    }
  }
  if ($('reference').value.trim() && !$('verse').value.trim()) {
    view(false)
    $('verse').focus()
    notice('Enter the Bible verse or remove the reference.', true)
    return
  }
  ask(
    'publish',
    'Publish this letter?',
    'Anyone opening the card will see this version. Your saved draft will be cleared.',
    'Publish letter',
  )
}
$('reset').onclick = () =>
  ask(
    'discard',
    'Restore published letter?',
    'This removes your saved draft and any unsaved edits. The letter on the card stays the same.',
    'Restore',
  )
$('cancel').onclick = () => $('confirm').close()
$('yes').onclick = () => {
  $('confirm').close()
  save(pending)
}
$('draft').onclick = () => save('draft')
async function save(action) {
  if (busy) return
  busy = true
  const now = values()
  for (const id of ['publish', 'draft', 'reset', 'lock']) $(id).disabled = true
  notice('Saving…')
  try {
    const next = await request(action)
    if (JSON.stringify(now) === JSON.stringify(values())) {
      fill(next)
      notice(
        {
          draft: 'Draft saved. Your public letter has not changed.',
          discard: 'Published letter restored.',
          publish: 'Published. Open the card to read the new letter.',
        }[action],
      )
    } else {
      state = next
      update()
      notice('The previous changes were saved. You still have new edits.')
    }
  } catch (e) {
    notice(e.message, true)
  } finally {
    busy = false
    for (const id of ['publish', 'draft', 'reset', 'lock']) $(id).disabled = false
    update()
  }
}
window.addEventListener('beforeunload', (e) => {
  if (dirty || busy) {
    e.preventDefault()
    e.returnValue = true
  }
})
unlock()
