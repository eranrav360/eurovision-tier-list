import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import dotenv from 'dotenv'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 3001
const MEDIA_DIR = process.env.MEDIA_DIR

if (!MEDIA_DIR) {
  console.error('ERROR: MEDIA_DIR environment variable is not set.')
  process.exit(1)
}

const app = express()

const songsPath = path.resolve(__dirname, '..', 'data', 'songs.json')
let songs = []
if (fs.existsSync(songsPath)) {
  songs = JSON.parse(fs.readFileSync(songsPath, 'utf-8'))
} else {
  console.warn('WARNING: data/songs.json not found — run npm run scan first')
}

app.use('/media', express.static(MEDIA_DIR))

app.get('/api/songs', (req, res) => {
  const { year, country, random } = req.query

  if (random !== undefined) {
    const n = Math.min(parseInt(random) || 20, 60)
    const shuffled = [...songs].sort(() => Math.random() - 0.5).slice(0, n)
    return res.json(shuffled)
  }

  let result = songs

  if (year) {
    result = result.filter(s => s.year === String(year))
  }

  if (country) {
    const lc = String(country).toLowerCase()
    result = result.filter(s => s.country.toLowerCase() === lc)
  }

  res.json(result)
})

app.get('/api/years', (_req, res) => {
  const years = [...new Set(songs.map(s => s.year))].sort()
  res.json(years)
})

app.get('/api/countries', (_req, res) => {
  const countries = [...new Set(songs.map(s => s.country))].sort()
  res.json(countries)
})

app.listen(PORT, () => {
  console.log(`Eurovision API running on port ${PORT}`)
  console.log(`MEDIA_DIR: ${MEDIA_DIR}`)
})
