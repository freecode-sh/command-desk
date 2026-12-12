// Project a rippled sphere onto the canvas, one ring of light at a time.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function draw(time) {
  ctx.clearRect(0, 0, 1100, 510)
  const t = time / 2600
  ctx.globalCompositeOperation = 'lighter'
  const glow = ctx.createRadialGradient(550, 255, 0, 550, 255, 250)
  glow.addColorStop(0, '#ba40124d')
  glow.addColorStop(0.64, '#db4a1833')
  glow.addColorStop(1, '#bc2a0500')
  ctx.fillStyle = glow
  ctx.fillRect(300, 5, 500, 500)
  for (let row = -48; row <= 48; row++) {
    const lat = (row * Math.PI) / 100
    ctx.strokeStyle = row % 4 === 0 ? '#ff8e5299' : '#fb582e68'
    ctx.beginPath()
    for (let k = 0; k <= 120; k++) {
      const a = (k * Math.PI) / 60
      const radius =
        185 +
        Math.cos(lat) *
          (19 * Math.cos(a * 3 + t + lat * 5) + 14 * Math.sin(4 * a - t * 2 - lat * 4))
      const x = Math.cos(a) * Math.cos(lat) * radius
      const y = Math.sin(lat) * radius
      const z = Math.sin(a) * Math.cos(lat) * radius
      ctx.lineTo(550 + x * 0.89 - y * 0.45, 255 + y * 0.78 + x * 0.39 + z * 0.43)
    }
    ctx.stroke()
  }
  for (let i = -62; i <= 62; i++) {
    if (Math.abs(i) < 29) continue
    const h = 2 + Math.pow(Math.cos(i * 0.36 + t), 4) * Math.max(0, 62 - Math.abs(i))
    ctx.fillStyle = '#ff925c88'
    ctx.fillRect(550 + i * 8, 255 - h / 2, 2, h)
  }
}
draw(0)
let last = 0
function animate(time) {
  if (!reduced.matches && time - last > 50) {
    draw(time)
    last = time
  }
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
