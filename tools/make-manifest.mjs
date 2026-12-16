// Quét public/audio/*.mp3 và ghi public/audio/manifest.json (chạy tự động trước mỗi lần build)
import { readdirSync, writeFileSync, mkdirSync } from 'fs'
mkdirSync('public/audio', { recursive: true })
const m = {}
for (const f of readdirSync('public/audio')) if (f.toLowerCase().endsWith('.mp3')) m[f.slice(0, -4)] = true
writeFileSync('public/audio/manifest.json', JSON.stringify(m, null, 1))
console.log('audio manifest:', Object.keys(m).length, 'file')
