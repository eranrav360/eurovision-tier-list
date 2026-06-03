import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MEDIA_DIR = process.env.MEDIA_DIR
const DATA_DIR = path.resolve(__dirname, '..', 'data')
const OUT_FILE = path.join(DATA_DIR, 'songs.json')

if (!MEDIA_DIR) {
  console.error('ERROR: MEDIA_DIR environment variable is not set.')
  process.exit(1)
}

const SUPPORTED_EXT = new Set(['.mp3', '.jpg', '.jpeg', '.png', '.webp'])
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const YEAR_RE = /^\d{4}$/

function slugify(str) {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

const yearDirs = fs.readdirSync(MEDIA_DIR).filter(name => {
  const full = path.join(MEDIA_DIR, name)
  return YEAR_RE.test(name) && fs.statSync(full).isDirectory()
})

// Map from base name → best entry (image beats mp3)
const byBase = new Map()

for (const year of yearDirs) {
  const yearPath = path.join(MEDIA_DIR, year)
  const files = fs.readdirSync(yearPath)

  for (const filename of files) {
    const ext = path.extname(filename).toLowerCase()
    if (!SUPPORTED_EXT.has(ext)) continue

    const base = path.basename(filename, ext)
    const parts = base.split(' - ')

    if (parts.length < 4) {
      console.warn(`WARN: could not parse "${filename}" — expected 4 parts, got ${parts.length}`)
      continue
    }

    const [parsedYear, title, artist, ...rest] = parts
    const country = rest.join(' - ').trim()

    if (!parsedYear || !title || !artist || !country) {
      console.warn(`WARN: missing fields in "${filename}"`)
      continue
    }

    const id = slugify(`${parsedYear}-${country}-${artist}`)
    const key = `${year}/${base}`

    const existing = byBase.get(key)
    // Prefer image over mp3; skip if we already have an image and this is mp3
    if (existing && IMAGE_EXT.has(path.extname(existing.filename).toLowerCase()) && !IMAGE_EXT.has(ext)) {
      continue
    }

    byBase.set(key, {
      id,
      year: parsedYear,
      title,
      artist,
      country,
      filename,
      relativePath: path.posix.join(year, filename),
    })
  }
}

const songs = [...byBase.values()]

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
fs.writeFileSync(OUT_FILE, JSON.stringify(songs, null, 2))
console.log(`Scanned ${songs.length} songs → ${OUT_FILE}`)
