export const original = {
  greeting: 'Our dear church family,',
  body: 'As we thank God for the gift of His Son, we thank Him for you. Every prayer you whispered and every act of kindness you showed this year helped make our church a home.\n\nMay Jesus bring peace to your home, comfort where someone is dearly missed, and fresh hope for the year ahead.\n\nWe bless you and your family in Jesus’ name. Amen.',
  verse: 'And the Word was made flesh, and dwelt among us.',
  reference: 'John 1:14',
  closing: 'With love and prayers,',
  name: 'Bishop Enobong & Catherine Etteh',
}
export const limits = { greeting: 90, body: 2000, verse: 240, reference: 55, closing: 90, name: 65 }
export const paragraphs = (body) => body.split(/\n\s*\n/).filter((p) => p.trim())
export function drawLetter(el, text) {
  el.replaceChildren()
  function add(tag, content) {
    const e = document.createElement(tag)
    e.textContent = content
    el.append(e)
    return e
  }

  const heading = add('header', '')
  heading.className = 'letterhead'
  const crest = document.createElement('img')
  crest.src = '/salem.png'
  crest.alt = 'Salem'
  const title = document.createElement('span')
  title.textContent = 'Merry Christmas'
  const date = document.createElement('time')
  date.dateTime = '2026-12'
  date.textContent = 'December 2026'
  heading.append(crest, title, date)
  add('h2', text.greeting)
  for (const p of paragraphs(text.body)) add('p', p)
  if (text.verse) {
    const verse = add('blockquote', '“' + text.verse + '”')
    if (text.reference) {
      const ref = document.createElement('cite')
      ref.textContent = text.reference
      verse.append(ref)
    }
  }
  add('p', text.closing).className = 'closing'
  add('strong', text.name).style.textWrap = 'balance'
}
