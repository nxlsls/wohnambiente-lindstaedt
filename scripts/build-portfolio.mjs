// Builds the portfolio photos (finished upholstery work, with the "before" photo where there is one)
// from the collages in photo-sources/portfolio/. Each collage is cut into its single photos, the
// blurred social-media frame around some of them is left out. Output: public/photos/portfolio/
// name.webp, name-md.webp (75 %) and name-sm.webp (50 %), without camera metadata.
//   node scripts/build-portfolio.mjs
// The crops are in pixels of the source files; src/portfolio.ts lists the same names and sizes.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const SRC = 'photo-sources/portfolio'
const OUT = 'public/photos/portfolio'

export const CROPS = [
  // Blue sofa with button tufting: finished (top of 2.jpg) and during the work (bottom).
  { name: 'sofa-knopfheftung', file: '2.jpg', box: [2, 0, 1150, 766] },
  { name: 'sofa-knopfheftung-vorher', file: '2.jpg', box: [128, 786, 930, 1506] },
  // Cane armchair: orange with cushion (left), grey before (right).
  { name: 'sessel-geflecht', file: '3.jpg', box: [20, 86, 790, 1556] },
  { name: 'sessel-geflecht-vorher', file: '3.jpg', box: [817, 20, 1580, 1568] },
  { name: 'cocktailsessel', file: '6.jpg', box: [22, 258, 790, 1362] },
  { name: 'cocktailsessel-vorher', file: '6.jpg', box: [810, 371, 1580, 1155] },
  { name: 'schalensessel', file: '8.jpg', box: [20, 0, 790, 1143] },
  { name: 'schalensessel-vorher', file: '8.jpg', box: [810, 0, 1580, 1147] },
  // Floral armchair: torn before (left), finished (right).
  { name: 'knopfsessel', file: '18.jpg', box: [841, 357, 1580, 1357] },
  { name: 'knopfsessel-vorher', file: '18.jpg', box: [20, 276, 769, 1363] },
  { name: 'biedermeier-sofa', file: '16.jpg', box: [184, 375, 1416, 1376] },
  { name: 'ohrensessel', file: '13.jpg', box: [20, 100, 790, 1497] },
  { name: 'ohrensessel-vorher', file: '13.jpg', box: [818, 154, 1580, 1480] },
  { name: 'armlehnstuehle', file: '20.jpg', box: [20, 400, 790, 1580] },
  { name: 'armlehnstuehle-vorher', file: '20.jpg', box: [810, 422, 1504, 1304] },
  { name: 'ecksofa', file: '4.jpg', box: [210, 444, 1366, 1310] },
]

fs.mkdirSync(OUT, { recursive: true })
let total = 0
for (const c of CROPS) {
  const [x0, y0, x1, y1] = c.box
  const width = x1 - x0
  for (const [suffix, factor] of [['', 1], ['-md', 0.75], ['-sm', 0.5]]) {
    const out = path.join(OUT, `${c.name}${suffix}.webp`)
    await sharp(path.join(SRC, c.file))
      .extract({ left: x0, top: y0, width, height: y1 - y0 })
      .resize({ width: Math.round(width * factor) })
      .webp({ quality: 78, effort: 6 })
      .toFile(out)
    total += fs.statSync(out).size
  }
  console.log(`  ${c.name.padEnd(28)} ${width}×${y1 - y0}`)
}
console.log(`portfolio: ${CROPS.length} photos × 3 sizes, ${(total / 1024).toFixed(0)} KB`)

// The logo mark for the light header: its white ribbon turned navy so it shows on linen.
const { data, info } = await sharp('public/brand/mark.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
for (let i = 0; i < data.length; i += 4) {
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]]
  if (Math.min(r, g, b) > 180 && Math.max(r, g, b) - Math.min(r, g, b) < 24) {
    data[i] = 0x2a
    data[i + 1] = 0x2b
    data[i + 2] = 0x3c
  }
}
await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile('public/brand/mark-light.png')
console.log('mark-light.png written')
