import { paragraphs } from './letter.js'
import { ornament } from './sprig.js'

export async function makeImage(data) {
  const photo = document.querySelector('.photo img')
  const logo = document.querySelector('.brand img')
  const plate = new Image()
  plate.src = '/evergreen.webp'
  const canvas = document.createElement('canvas')
  const fonts = ['600 70px Display', '40px Book', 'italic 44px Book', '126px Script', '25px Sans']
  await Promise.all([
    photo.decode(),
    logo.decode(),
    plate.decode(),
    ...fonts.map((font) => document.fonts.load(font)),
  ])
  paint(canvas, data, { photo, logo, plate })
  return canvas.toDataURL('image/jpeg', 0.95)
}

// Page size follows the message. All measurements use a 1200-unit reference width.
export function paint(canvas, data, { photo, logo, plate }) {
  const c = canvas.getContext('2d')
  const ink = '#183a2d',
    wine = '#792839',
    brass = '#ad8848'
  let y = 541
  const rows = []
  function add(value, font, step, color, x = 118, width = 964, align = 'left') {
    c.font = font
    function addLine(s) {
      rows.push({ s, font, y, color, x, width, align })
      y += step
    }
    for (const p of value.trim().split('\n')) {
      let line = ''
      for (const word of p.trim().split(/\s+/)) {
        if (line && c.measureText(line + ' ' + word).width > width) {
          addLine(line)
          line = ''
        }
        line += (line ? ' ' : '') + word
      }
      if (line) addLine(line)
    }
  }
  add(data.greeting, '600 67px Display', 77, ink)
  y += 14
  for (const p of paragraphs(data.body)) {
    add(p, '39px Book', 62, '#2c2b24')
    y += 17
  }
  if (data.verse) {
    rows.push({ ornament: true, y: y - 8 })
    y += 68
    add('“' + data.verse + '”', 'italic 43px Book', 61, ink, 600, 937, 'center')
    if (data.reference) {
      y += 7
      add(
        data.reference.toUpperCase().split('').join(' '),
        '25px Sans',
        38,
        wine,
        600,
        920,
        'center',
      )
    }
    y += 46
  }
  const signatureStart = y
  const pictureY = y - 6
  y += 57
  if (data.closing) add(data.closing, 'italic 34px Book', 50, '#39342c', 118, 572)
  y += 34
  add(data.name, '70px Script', 78, wine, 118, 574)
  y = Math.max(y, signatureStart + 294)
  const height = y + 166
  const scale = Math.min(1.5, 5700 / height)
  canvas.width = Math.ceil(1200 * scale)
  canvas.height = Math.ceil(height * scale)
  c.scale(scale, scale)
  c.fillStyle = '#fffcf3'
  c.fillRect(0, 0, 1201, height + 1)
  c.drawImage(plate, 0, 0, 1200, 403)
  c.fillStyle = brass
  c.fillRect(0, 403, 1200, 4)
  c.strokeStyle = '#c9a969'
  c.lineWidth = 1.8
  c.strokeRect(21, 21, 1158, height - 42)
  c.drawImage(logo, 511, 2, 178, 189)
  c.fillStyle = '#fff1cd'
  c.textAlign = 'center'
  c.font = '125px Script'
  c.fillText('Merry Christmas', 600, 270, 842)
  c.font = '26px Sans'
  c.fillStyle = '#f7db9f'
  c.fillText('D E C E M B E R   2 0 2 6', 600, 355)
  for (const row of rows) {
    if (row.ornament) {
      ornament(c, 600, row.y, 176)
      continue
    }
    c.fillStyle = row.color
    c.font = row.font
    c.textAlign = row.align
    c.fillText(row.s, row.x, row.y, row.width)
  }
  c.lineWidth = 1.6
  c.strokeStyle = brass
  c.strokeRect(720, pictureY, 362, 277)
  c.drawImage(photo, 731, pictureY + 11, 340, 255)
  c.textAlign = 'center'
  c.fillStyle = ink
  c.font = '600 28px Display'
  c.fillText('SALEM INTERNATIONAL CHRISTIAN CENTRE', 600, height - 79, 956)
}
