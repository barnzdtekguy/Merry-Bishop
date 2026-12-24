import { original, drawLetter } from './letter.js'
const $ = (id) => document.getElementById(id)
const music = $('music'),
  audio = $('carol')
let wantsMusic = true
function status() {
  const label = audio.paused ? 'Play music' : 'Pause music'
  music.title = label
  music.setAttribute('aria-label', label)
  music.setAttribute('aria-pressed', String(!audio.paused))
  music.querySelector('span').textContent = label
}
function start() {
  if (wantsMusic && audio.paused) audio.play().catch(status)
}
audio.onpause = audio.onplay = status
audio.volume = 0.66
music.onclick = () => {
  wantsMusic = audio.paused
  if (wantsMusic) start()
  else audio.pause()
}
document.addEventListener(
  'click',
  (e) => {
    if (!music.contains(e.target)) start()
  },
  true,
)
start()
status()
let content = original
function show(text) {
  content = text
  $('sender').textContent = text.name
  document.title = 'A Christmas letter from ' + text.name + ' · Salem 2026'
  drawLetter($('letter'), text)
}
show(original)
async function load() {
  try {
    const r = await fetch('/api/letter', {
      cache: 'no-store',
      signal: globalThis.AbortSignal?.timeout?.(10000),
    })
    if (!r.ok) throw new Error()
    show((await r.json()).published)
    $('notice').textContent = ''
  } catch {
    $('notice').textContent = 'Showing the original Christmas letter. Refresh to check for updates.'
  }
}
const ready = load()
$('open').onclick = async () => {
  $('open').disabled = true
  await ready
  $('cover').hidden = true
  $('inside').hidden = false
  $('open').disabled = false
  $('letter').focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
$('back').onclick = () => {
  $('inside').hidden = true
  $('cover').hidden = false
  $('open').focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
$('close').onclick = () => $('keepsake').close()
$('saveEnd').onclick = $('save').onclick = async () => {
  const saveButtons = [$('save'), $('saveEnd')]
  saveButtons.forEach((b) => (b.disabled = true))
  try {
    const { makeImage } = await import('./image.js')
    const src = await makeImage(content)
    $('picture').src = src
    $('download').href = src
    $('keepsake').showModal()
  } catch {
    $('notice').textContent = 'Could not create the image. Refresh the page and try again.'
  } finally {
    saveButtons.forEach((b) => (b.disabled = false))
  }
}
