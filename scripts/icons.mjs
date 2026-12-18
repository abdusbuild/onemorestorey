// Builds every app icon from the circle OMS mark (public/img/mark.png): black on a solid white square.
// Run after changing the logo:  node scripts/icons.mjs
import fs from 'node:fs'
import sharp from 'sharp'

const MARK = 'public/img/mark.png'
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 }

/** The mark centred on a white square, scaled to `fill` of the side. No transparency. */
async function square(size, fill) {
  const inner = Math.round(size * fill)
  const mark = await sharp(MARK).resize(inner, inner, { fit: 'contain', background: { ...WHITE, alpha: 0 } }).toBuffer()
  const out = await sharp({ create: { width: size, height: size, channels: 3, background: WHITE } })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toBuffer()
  // Composite adds an alpha channel: drop it so iOS and Android never show a transparent edge.
  return sharp(out).flatten({ background: WHITE }).removeAlpha().png({ compressionLevel: 9 }).toBuffer()
}

/** An .ico holding PNG images (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(pngs.length, 4)
  const dir = Buffer.alloc(16 * pngs.length)
  let offset = 6 + dir.length
  pngs.forEach(({ size, data }, i) => {
    const o = i * 16
    dir.writeUInt8(size >= 256 ? 0 : size, o)
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1)
    dir.writeUInt8(0, o + 2)
    dir.writeUInt8(0, o + 3)
    dir.writeUInt16LE(1, o + 4)
    dir.writeUInt16LE(32, o + 6)
    dir.writeUInt32LE(data.length, o + 8)
    dir.writeUInt32LE(offset, o + 12)
    offset += data.length
  })
  return Buffer.concat([header, dir, ...pngs.map((p) => p.data)])
}

const write = (file, data) => {
  fs.writeFileSync(file, data)
  console.log(file, data.length, 'bytes')
}

// Small sizes use more of the square so the mark stays legible in a browser tab.
// PNGs inside an .ico must be RGBA, so the favicon gets an alpha channel back (fully opaque).
const fav = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await sharp(await square(size, 0.94)).ensureAlpha(1).png().toBuffer() })))
write('app/favicon.ico', ico(fav))
write('app/icon.png', await square(512, 0.8))
write('app/apple-icon.png', await square(180, 0.8))
fs.mkdirSync('public/icons', { recursive: true })
write('public/icons/icon-192.png', await square(192, 0.8))
write('public/icons/icon-512.png', await square(512, 0.8))
// Android may crop maskable icons to a circle: keep the mark inside the central 80% safe zone.
write('public/icons/maskable-512.png', await square(512, 0.62))
