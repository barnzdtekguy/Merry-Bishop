// Hand-drawn ornament, shared by the web letter and the JPEG.
export function ornament(ctx, x, y, width) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(width / 180, width / 180)
  ctx.fillStyle = '#ab8544'
  ctx.strokeStyle = '#ab8544'
  ctx.lineWidth = 1.45
  for (const sign of [1, -1]) {
    ctx.save()
    ctx.scale(sign, 1)
    ctx.beginPath()
    ctx.moveTo(0, 5)
    ctx.bezierCurveTo(20, -1, 37, 0, 83, 0)
    ctx.stroke()
    for (const [px, py, rotation, length] of [
      [7, 3, -49, 20],
      [14, 2, 23, 18],
      [25, 1, -32, 15],
      [34, 0, 23, 13],
    ]) {
      ctx.save()
      ctx.translate(px, py)
      ctx.rotate((rotation * Math.PI) / 180)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(length * 0.5, -5, length, 0)
      ctx.quadraticCurveTo(length * 0.5, 5, 0, 0)
      ctx.fill()
      ctx.restore()
    }
    for (const [xx, yy, r] of [
      [3, -4, 2.6],
      [86, 0, 1.8],
      [8, 9, 2.1],
    ]) {
      ctx.beginPath()
      ctx.arc(xx, yy, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.restore()
}
