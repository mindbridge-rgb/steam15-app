import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { AGE_GROUPS, MATERIAL_TAGS, STEAM_COLORS, ACTIVITIES, SOS_SCENARIOS } from './data'
import { supabase } from './supabase'
import { uuid, readLogs, writeLogs, mergeLogs, syncLogs } from './sync'
import Admin from './Admin.jsx'

const KEY = 'steam15_app_data_v2' // dữ liệu cũ của bản 1 (chỉ để nhập một lần)
const PK = 'steam15_prefs'
const readPrefs = () => {
  try {
    const p = JSON.parse(localStorage.getItem(PK))
    if (p) return p
    const o = JSON.parse(localStorage.getItem(KEY))
    return (o && o.prefs) || {}
  } catch { return {} }
}
const parseOld = c => {
  const m = /(\d+):(\d+) • (\d+)\/(\d+)\/(\d+)/.exec(c.completedAt || '')
  return m ? new Date(+m[5], +m[4] - 1, +m[3], +m[1], +m[2]).toISOString() : new Date().toISOString()
}
const SYNC = { idle: '☁️ Đang kiểm tra...', busy: '🔄 Đang đồng bộ...', ok: '✅ Đã đồng bộ', off: '📴 Đang offline, sẽ gửi khi có mạng', err: '⚠️ Chưa đồng bộ được' }
const TOTAL = 900
const pad = n => String(n).padStart(2, '0')
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const stageOf = r => (r === 0 ? 3 : TOTAL - r < 180 ? 0 : TOTAL - r < 720 ? 1 : 2)

const STAGES = [
  { badge: 'Chặng 1/3 • Khởi động', desc: 'Khởi động & Khơi gợi tò mò (3 phút)', icon: '💡', cls: 'bg-amber-100 text-amber-800' },
  { badge: 'Chặng 2/3 • Chế tạo', desc: 'Cùng con chế tạo / thí nghiệm (9 phút)', icon: '🛠️', cls: 'bg-mint text-emerald-800' },
  { badge: 'Chặng 3/3 • Trò chuyện', desc: 'Thử nghiệm & Trò chuyện cùng con (3 phút)', icon: '💬', cls: 'bg-coralSoft text-coral' }
]

const speechOf = (a, i) =>
  i === 3 ? 'Chúc mừng Kỹ sư nhí đã hoàn thành 15 phút chơi vui vẻ cùng bố mẹ!'
  : i === 2 ? `Chặng 3, Trò chuyện 3 phút. ${a.stages[2]} Gợi ý câu hỏi mở cho bố mẹ: ${a.questions.join('. ')}`
  : `Chặng ${i + 1}, ${i ? 'Chế tạo 9' : 'Khởi động 3'} phút. ${a.stages[i]}`

function streakOf(done) {
  const ds = [...new Set(done.map(c => c.dateStr))].sort().reverse()
  if (!ds.length) return 0
  const t = new Date(), y = new Date()
  y.setDate(t.getDate() - 1)
  if (ds[0] !== dstr(t) && ds[0] !== dstr(y)) return 0
  let s = 1
  for (let i = 0; i < ds.length - 1; i++) {
    if (Math.round((new Date(ds[i]) - new Date(ds[i + 1])) / 864e5) === 1) s++
    else break
  }
  return s
}

// ---- Âm thanh: chuông tổng hợp + đọc giọng Việt ----
let ctx
const audio = () => {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
  ctx.resume && ctx.resume()
  return ctx
}
const chime = kind => {
  try {
    const c = audio()
    ;(kind === 'done' ? [523, 659, 784, 1046] : [523, 659, 784]).forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.18
      o.frequency.value = f
      g.gain.setValueAtTime(0.001, t)
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.03)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.8)
      o.connect(g); g.connect(c.destination)
      o.start(t); o.stop(t + 0.85)
    })
  } catch { /* trình duyệt chặn âm thanh */ }
}
const speak = (text, rate, onEnd) => {
  if (!('speechSynthesis' in window)) return false
  speechSynthesis.cancel()
  const clean = text.replace(/\bSTEAM\b/g, 'S T E A M').replace(/[“”"*]/g, ' ')
  const parts = (clean.match(/[^.!?;]+[.!?;]*/g) || [clean]).map(p => p.trim()).filter(Boolean)
  const voice = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang))
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p)
    u.lang = 'vi-VN'; u.rate = rate
    if (voice) u.voice = voice
    if (i === parts.length - 1) u.onend = u.onerror = () => onEnd && onEnd()
    speechSynthesis.speak(u)
  })
  return true
}

// ---- Nhạc nền & tích tắc: tự tạo bằng Web Audio (không cần file, không bản quyền) ----
let mMaster, session, tickN = 0
const duck = on => { if (mMaster) mMaster.gain.setTargetAtTime(on ? 0.2 : 1, ctx.currentTime, 0.5) }
const stopMusic = () => {
  const s = session
  session = null
  if (!s) return
  clearInterval(s.timer)
  s.out.gain.setTargetAtTime(0, ctx.currentTime, 0.4)
  setTimeout(() => { s.srcs.forEach(n => { try { n.stop() } catch { /* đã dừng */ } }); try { s.out.disconnect() } catch { /* đã ngắt */ } }, 2000)
}
const startMusic = kind => {
  stopMusic()
  if (kind === 'off') return
  try {
    const c = audio()
    if (!mMaster) { mMaster = c.createGain(); mMaster.connect(c.destination) }
    const out = c.createGain()
    out.gain.value = 0
    out.connect(mMaster)
    out.gain.setTargetAtTime(1, c.currentTime, 1.2)
    const s = { out, timer: null, srcs: [] }
    session = s
    if (kind === 'rain') {
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0)
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
      src.buffer = buf; src.loop = true
      f.type = 'lowpass'; f.frequency.value = 1400
      g.gain.value = 0.05
      src.connect(f); f.connect(g); g.connect(out); src.start()
      s.srcs.push(src)
    } else {
      const chords = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392]]
      let k = 0
      const play = () => {
        const t = c.currentTime
        chords[k++ % 4].forEach((fr, i) => {
          const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter()
          o.type = 'sine'; o.frequency.value = fr; o.detune.value = i * 4
          lp.type = 'lowpass'; lp.frequency.value = 900
          g.gain.setValueAtTime(0.001, t)
          g.gain.exponentialRampToValueAtTime(0.05, t + 2.5)
          g.gain.exponentialRampToValueAtTime(0.001, t + 8.8)
          o.connect(lp); lp.connect(g); g.connect(out)
          o.start(t); o.stop(t + 9)
        })
      }
      play()
      s.timer = setInterval(play, 8000)
    }
  } catch { /* trình duyệt chặn âm thanh */ }
}
const tick = () => {
  try {
    const c = audio(), t = c.currentTime, o = c.createOscillator(), g = c.createGain()
    o.type = 'triangle'; o.frequency.value = tickN++ % 2 ? 700 : 950
    g.gain.setValueAtTime(0.07, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06)
    o.connect(g); g.connect(c.destination)
    o.start(t); o.stop(t + 0.07)
  } catch { /* trình duyệt chặn âm thanh */ }
}

// ---- Giọng đọc thu sẵn (mp3 trong public/audio). Không có file thì dùng giọng của điện thoại ----
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='
const voice = typeof Audio !== 'undefined' ? new Audio() : null
let manifest = {}
if (voice) fetch('/audio/manifest.json').then(r => (r.ok ? r.json() : {})).then(m => { manifest = m }).catch(() => {})
const unlockVoice = () => { if (voice) { voice.src = SILENT; voice.play().then(() => voice.pause()).catch(() => {}) } }
const stopVoice = () => {
  if (voice) { voice.onended = voice.onerror = null; voice.pause() }
  'speechSynthesis' in window && speechSynthesis.cancel()
}
const playVoice = (key, rate, onEnd) => {
  if (!voice || !manifest[key]) return false
  stopVoice()
  voice.src = `/audio/${key}.mp3`
  voice.playbackRate = rate
  voice.onended = voice.onerror = onEnd
  voice.play().catch(onEnd)
  return true
}

const Tags = ({ steam }) => steam.map(l => (
  <span key={l} className={`w-5 h-5 rounded-md border text-[10px] font-extrabold flex items-center justify-center ${STEAM_COLORS[l]}`}>{l}</span>
))

// ---- Gỡ rối cho bố mẹ ----
function Sos({ onClose }) {
  const [i, setI] = useState(0)
  const d = SOS_SCENARIOS[i]
  return (
    <div className="fixed inset-0 z-[70] bg-ink/60 backdrop-blur-sm flex items-end justify-center">
      <div className="bg-cream w-full max-w-lg rounded-t-3xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="bg-rose-50 px-5 py-4 border-b border-rose-100 flex items-center justify-between">
          <div>
            <h3 className="font-display font-extrabold text-base text-rose-900">🆘 Gỡ rối cho bố mẹ</h3>
            <p className="text-[11px] text-rose-700">Hít thở sâu — chơi vui quan trọng hơn sản phẩm đẹp!</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white text-rose-800 font-bold">✕</button>
        </div>
        <div className="p-4 space-y-3 pb-safe">
          <div className="grid grid-cols-3 gap-1.5 bg-creamDark p-1.5 rounded-2xl">
            {['😢 Bé nản chí', '🦋 Bé mất tập trung', '😅 Muốn làm hộ'].map((t, k) => (
              <button key={k} onClick={() => setI(k)} className={`py-2 rounded-xl text-[11px] font-bold ${k === i ? 'bg-white text-rose-700 shadow-sm' : 'text-muted'}`}>{t}</button>
            ))}
          </div>
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 text-xs text-amber-950 leading-relaxed">{d.reminder}</div>
          {d.phrases.map(p => <div key={p} className="bg-white rounded-2xl p-3 border border-rose-100 text-sm font-medium leading-relaxed">{p}</div>)}
          <button onClick={onClose} className="w-full py-3 rounded-2xl bg-ink text-white font-display font-bold text-xs">Đã rõ! Quay lại chơi cùng con 💛</button>
        </div>
      </div>
    </div>
  )
}

// ---- Màn chơi 15 phút ----
function Play({ a, prefs, setPrefs, onClose, onComplete, onClaim }) {
  const [rem, setRem] = useState(TOTAL)
  const [run, setRun] = useState(false)
  const [talking, setTalking] = useState(false)
  const [checks, setChecks] = useState([])
  const [sos, setSos] = useState(false)
  const [wOpen, setWOpen] = useState(false)
  const [w, setW] = useState(0)
  const [claimed, setClaimed] = useState([])
  const st = stageOf(rem)
  const prev = useRef(0)
  const pr = useRef(prefs)
  pr.current = prefs

  useEffect(() => {
    if (!run) return
    const id = setInterval(() => { setRem(r => Math.max(0, r - 1)); if (pr.current.tick) tick() }, 1000)
    return () => clearInterval(id)
  }, [run])
  useEffect(() => { if (rem === 0) setRun(false) }, [rem])
  useEffect(() => () => { stopMusic(); stopVoice() }, [])
  useEffect(() => { duck(talking) }, [talking])
  useEffect(() => { if (run && prefs.music !== 'off') startMusic(prefs.music); else stopMusic() }, [run, prefs.music]) // eslint-disable-line
  useEffect(() => {
    if (st === prev.current) return
    prev.current = st
    if (prefs.chime) chime(st === 3 ? 'done' : 'step')
    if (prefs.autoTts) setTimeout(() => talk(st), 650)
  }, [st]) // eslint-disable-line

  const talk = i => {
    if (talking) { stopVoice(); setTalking(false); return }
    const end = () => setTalking(false)
    const key = i === 3 ? 'hoan-thanh' : `${a.id}_c${i + 1}`
    setTalking(playVoice(key, prefs.rate, end) || speak(speechOf(a, i), prefs.rate, end))
  }
  const toggle = () => {
    try { audio(); unlockVoice() } catch { /* mở khóa âm thanh bằng thao tác chạm */ }
    if (run) return setRun(false)
    if (rem === 0) setRem(TOTAL)
    if (prefs.autoTts && rem === TOTAL) talk(0)
    setRun(true)
  }
  const next = () => setRem(st === 0 ? 720 : st === 1 ? 180 : 0)
  const restart = () => { setRun(false); setRem(TOTAL); stopVoice(); setTalking(false) }
  const el = TOTAL - rem
  const bar = (from, len) => `${Math.min(100, Math.max(0, ((el - from) / len) * 100))}%`
  const S = STAGES[Math.min(st, 2)]

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-end sm:items-center justify-center">
      <div className="bg-cream w-full max-w-lg max-h-[95vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        <div className="bg-white px-4 py-3.5 border-b border-amber-100 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 flex items-center justify-center text-2xl border border-amber-100">{a.emoji}</div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 mb-0.5">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-mint text-emerald-800">{a.ageLabel}</span>
                <Tags steam={a.steam} />
              </div>
              <h2 className="font-display font-extrabold text-sm leading-tight truncate">{a.title}</h2>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={() => setSos(true)} className="px-2.5 py-2 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 font-bold text-xs">🆘 Gỡ rối</button>
            <button onClick={onClose} aria-label="Đóng" className="w-9 h-9 rounded-full bg-creamDark font-bold">✕</button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 space-y-4 flex-1">
          <section className="bg-white rounded-3xl p-4 border border-amber-200/80 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-coral">⏱️ Chế độ chơi 15 phút</span>
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${st === 3 ? 'bg-mint text-emerald-800' : S.cls}`}>{st === 3 ? '🎉 Hoàn thành!' : S.badge}</span>
            </div>
            <div className="text-center">
              <div className="font-display font-black text-5xl tracking-wider tabular-nums">{pad(Math.floor(rem / 60))}:{pad(rem % 60)}</div>
              <p className="text-xs text-muted mt-1 font-medium">{st === 3 ? 'Hết giờ rồi! Hãy khen ngợi nỗ lực của Kỹ sư nhí nhé.' : S.desc}</p>
            </div>
            <div>
              <div className="flex gap-1.5 h-3">
                {[['bg-amber-100', 'bg-amber-400', 20, 0, 180], ['bg-emerald-100', 'bg-mintDeep', 60, 180, 540], ['bg-orange-100', 'bg-coral', 20, 720, 180]].map(([bg, fg, wd, f, l], k) => (
                  <div key={k} style={{ width: `${wd}%` }} className={`${bg} rounded-full overflow-hidden`}>
                    <div className={`h-full ${fg} transition-all duration-300`} style={{ width: bar(f, l) }} />
                  </div>
                ))}
              </div>
              <div className="flex text-[10px] font-semibold text-muted mt-1">
                <span className="w-[20%]">Khởi động</span><span className="w-[60%] text-center">Chế tạo</span><span className="w-[20%] text-right">Trò chuyện</span>
              </div>
            </div>
            <div className="bg-cream rounded-2xl p-3.5 border border-amber-100 space-y-2.5">
              <div className="text-sm leading-relaxed">
                {st === 3 ? <><strong>🎉 Tuyệt vời!</strong> Bấm nút bên dưới để lưu kỷ niệm vào Nhật ký.</> : <><strong>{S.icon} Chặng {st + 1}:</strong> {a.stages[st]}</>}
              </div>
              <button onClick={() => talk(st)} className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 ${talking ? 'bg-emerald-600 text-white speaking-pulse' : 'bg-emerald-50 border border-emerald-200 text-emerald-800'}`}>
                {talking ? '⏹ Đang đọc... (Dừng)' : '🔊 Đọc chặng này'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={toggle} className={`py-2.5 rounded-2xl text-white font-bold text-xs ${run ? 'bg-coral' : 'bg-mintDeep'}`}>{run ? '⏸ Tạm dừng' : '▶ Bắt đầu'}</button>
              <button onClick={next} className="py-2.5 rounded-2xl bg-amber-100 text-amber-900 font-bold text-xs">⏭ Chuyển chặng</button>
              <button onClick={restart} className="py-2.5 rounded-2xl bg-creamDark font-bold text-xs">↺ Làm lại</button>
            </div>
            <div className="pt-3 border-t border-amber-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold">
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={prefs.chime} onChange={e => setPrefs({ ...prefs, chime: e.target.checked })} className="accent-coral" />🔔 Chuông chặng</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={prefs.tick} onChange={e => setPrefs({ ...prefs, tick: e.target.checked })} className="accent-coral" />⏱️ Tích tắc</label>
              <label className="flex items-center gap-1.5">🎵 Nhạc nền
                <select value={prefs.music} onChange={e => setPrefs({ ...prefs, music: e.target.value })} className="bg-white border border-amber-200 rounded-lg px-1.5 py-1 font-bold">
                  <option value="off">Tắt</option><option value="calm">Nhạc êm</option><option value="rain">Mưa nhẹ</option>
                </select>
              </label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={prefs.autoTts} onChange={e => setPrefs({ ...prefs, autoTts: e.target.checked })} className="accent-emerald-600" />🎙️ Tự đọc khi chuyển chặng</label>
              <div className="flex items-center gap-1 ml-auto">
                {[0.85, 1, 1.15].map(r => (
                  <button key={r} onClick={() => setPrefs({ ...prefs, rate: r })} className={`px-2 py-1 rounded-lg border font-bold ${prefs.rate === r ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-amber-200 text-muted'}`}>{r}x</button>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-3xl p-4 border border-amber-100 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm">🧺 Đồ dùng cần chuẩn bị</h3>
              <span className="text-[11px] font-bold text-emerald-700 bg-mint px-2.5 py-0.5 rounded-full">{checks.length}/{a.checklist.length} món</span>
            </div>
            {a.checklist.map((t, i) => (
              <label key={i} className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-cream cursor-pointer select-none">
                <input type="checkbox" checked={checks.includes(i)} onChange={() => setChecks(c => (c.includes(i) ? c.filter(x => x !== i) : [...c, i]))} className="mt-0.5 w-4 h-4 accent-emerald-600" />
                <span className="text-sm leading-snug">{t}</span>
              </label>
            ))}
          </section>

          <section className="bg-white rounded-3xl p-4 border border-amber-100 space-y-3">
            <h3 className="font-display font-bold text-sm">🛠️ Lộ trình 3 chặng chi tiết</h3>
            {a.stages.map((t, i) => (
              <div key={i} className="p-3 rounded-2xl bg-cream border border-amber-100 space-y-1.5">
                <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${STAGES[i].cls}`}>{STAGES[i].badge}</span>
                <p className="text-sm">{t}</p>
              </div>
            ))}
          </section>

          <section className="bg-violet-50/70 rounded-3xl p-4 border border-violet-200/70 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-violet-900">✨ Thử thách nâng cấp (What If?)</h3>
              <button onClick={() => setWOpen(!wOpen)} className="text-xs font-bold text-violet-700">{wOpen ? 'Thu gọn' : 'Mở thử thách'}</button>
            </div>
            {wOpen && (
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-800">Biến tấu {w + 1}/{a.whatIfs.length}</span>
                <p className="text-sm leading-relaxed">{a.whatIfs[w]}</p>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setW((w + 1) % a.whatIfs.length)} className="py-2.5 rounded-xl bg-white border border-violet-200 font-bold text-xs">🔄 Biến tấu khác</button>
                  {claimed.includes(w)
                    ? <div className="py-2.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs text-center">✓ Đã nhận +1 ⭐</div>
                    : <button onClick={() => { setClaimed([...claimed, w]); onClaim() }} className="py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-white font-bold text-xs">🏆 Bé đã chinh phục! (+1 ⭐)</button>}
                </div>
              </div>
            )}
          </section>

          <section className="bg-coralSoft/70 rounded-3xl p-4 border border-orange-200/70 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-coral">💬 Câu hỏi mở gợi ý cho bố mẹ</h3>
            <p className="text-[11px] text-muted">Không có câu trả lời đúng hay sai — hãy lắng nghe trí tưởng tượng của con nhé!</p>
            {a.questions.map(q => <div key={q} className="bg-white/85 p-2.5 rounded-2xl border border-orange-100 text-sm italic font-medium">“{q}”</div>)}
          </section>

          <section className="bg-emerald-50/80 rounded-3xl p-4 border border-emerald-200/70 space-y-2">
            <h3 className="font-display font-bold text-sm text-emerald-800">🔬 Giải thích khoa học cho bé</h3>
            <p className="text-sm text-emerald-950 leading-relaxed">{a.science}</p>
          </section>
        </div>

        <div className="bg-white px-4 py-3.5 border-t border-amber-100 shrink-0 pb-safe">
          <button onClick={() => onComplete(a)} className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-coral to-orange-500 text-white font-display font-extrabold text-sm shadow-lg">🌟 Hoàn thành! Nhận sao cho Kỹ sư nhí</button>
        </div>
      </div>
      {sos && <Sos onClose={() => setSos(false)} />}
    </div>
  )
}

// ---- Ứng dụng ----
export default function App({ user = null, profile = null, onSignOut }) {
  const uid = user ? user.id : null
  const [logs, setLogs] = useState(() => readLogs(uid))
  const [prefs, setPrefs] = useState(() => ({ chime: true, autoTts: false, rate: 1, tick: true, music: 'calm', ...readPrefs() }))
  const [sync, setSync] = useState('idle')
  const [tab, setTab] = useState('discover')
  const [age, setAge] = useState('all')
  const [mats, setMats] = useState([])
  const [open, setOpen] = useState(null)
  const [reset, setReset] = useState(false)
  const [toast, setToast] = useState(null)
  const logsRef = useRef(logs)
  logsRef.current = logs
  const busy = useRef(false)

  const done = useMemo(() => logs.filter(l => l.kind === 'complete').map(l => {
    const d = new Date(l.at)
    return { id: l.activity_id, title: l.title, emoji: l.emoji, dateStr: dstr(d), completedAt: `${pad(d.getHours())}:${pad(d.getMinutes())} • ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` }
  }), [logs])
  const wi = logs.filter(l => l.kind === 'whatif').length
  const bonus = wi
  const pendingCount = logs.filter(l => !l.s).length

  useEffect(() => { writeLogs(uid, logs) }, [uid, logs])
  useEffect(() => { try { localStorage.setItem(PK, JSON.stringify(prefs)) } catch { /* bộ nhớ đầy */ } }, [prefs])
  useEffect(() => { if (open) { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = '' } } }, [open])

  // Nhập một lần dữ liệu cũ của bản 1 (lưu trên máy này) vào tài khoản đang dùng
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return
      const o = JSON.parse(raw)
      const add = (o.completed || []).map(c => ({ id: uuid(), kind: 'complete', activity_id: c.id, title: c.title, emoji: c.emoji, at: parseOld(c), s: false }))
      const now = new Date().toISOString()
      for (let i = 0; i < (o.bonusStars || 0); i++) add.push({ id: uuid(), kind: 'whatif', activity_id: 'import', title: 'Thử thách nâng cấp', emoji: '✨', at: now, s: false })
      localStorage.removeItem(KEY)
      if (add.length) setLogs(l => mergeLogs(l, add))
    } catch { /* bỏ qua */ }
  }, [])

  // Đồng bộ với Supabase (chỉ khi đã đăng nhập)
  const doSync = useCallback(async () => {
    if (!uid || busy.current) return
    busy.current = true
    setSync('busy')
    const r = await syncLogs(uid, logsRef.current)
    busy.current = false
    if (r.ok) {
      const ids = new Set(r.logs.map(l => l.id))
      setLogs(cur => mergeLogs(cur.filter(l => !l.s || ids.has(l.id)), r.logs))
      setSync('ok')
    } else setSync(navigator.onLine ? 'err' : 'off')
  }, [uid])
  useEffect(() => { doSync() }, [doSync])
  useEffect(() => {
    const f = () => doSync()
    window.addEventListener('online', f)
    return () => window.removeEventListener('online', f)
  }, [doSync])
  useEffect(() => { if (uid && logs.some(l => !l.s)) doSync() }, [logs, uid, doSync])

  const say = (t, m) => { setToast({ t, m }); setTimeout(() => setToast(null), 4200) }
  const stars = done.length + bonus
  const doneIds = [...new Set(done.map(d => d.id))]
  const streak = streakOf(done)
  const list = ACTIVITIES.filter(a => (age === 'all' || a.ageGroup === age) && mats.every(m => a.materialsTags.includes(m)))
  const go = t => { setTab(t); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  const addLog = (kind, a) => setLogs(l => [...l, { id: uuid(), kind, activity_id: a.id, title: a.title, emoji: a.emoji, at: new Date().toISOString(), s: false }])
  const complete = a => {
    addLog('complete', a)
    setOpen(null)
    if (prefs.chime) chime('done')
    say('Tuyệt vời quá, Kỹ sư nhí! 🌟', `Bé vừa hoàn thành "${a.title}" và nhận +1 Sao!`)
  }
  const claim = () => {
    addLog('whatif', open)
    if (prefs.chime) chime('done')
    say('Chinh phục thử thách! ✨', 'Bé nhận thêm +1 Sao thưởng!')
  }
  const doReset = async () => {
    if (uid) {
      if (!navigator.onLine) { setReset(false); return say('Cần có mạng', 'Hãy kết nối mạng để xóa dữ liệu trên tài khoản.') }
      const { error } = await supabase.from('activity_logs').delete().eq('user_id', uid)
      if (error) { setReset(false); return say('Chưa xóa được', 'Hãy thử lại sau nhé.') }
    }
    setLogs([])
    setReset(false)
  }

  const badges = [
    { icon: '🌱', name: 'Kỹ sư Khởi đầu', desc: 'Hoàn thành hoạt động STEAM đầu tiên cùng bố mẹ', cur: Math.min(1, done.length), max: 1 },
    { icon: '🧭', name: 'Nhà Thám hiểm Tò mò', desc: 'Khám phá ít nhất 3 hoạt động STEAM khác nhau', cur: Math.min(3, doneIds.length), max: 3 },
    { icon: '✨', name: 'Bậc thầy Nâng cấp', desc: 'Chinh phục 2 Thử thách nâng cấp (What If?)', cur: Math.min(2, wi), max: 2 },
    { icon: '🏆', name: 'Siêu sao STEAM', desc: 'Tích lũy tổng cộng từ 5 sao thưởng trở lên', cur: Math.min(5, stars), max: 5 }
  ]

  return (
    <div className="max-w-lg mx-auto min-h-screen bg-cream shadow-2xl relative flex flex-col pb-28">
      <header className="sticky top-0 z-30 bg-cream/95 backdrop-blur-md border-b border-amber-100/80 px-4 pt-safe pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-coral to-amber-400 flex items-center justify-center text-xl shadow-md">☀️</div>
            <div>
              <h1 className="font-display font-extrabold text-base leading-tight">15 Phút STEAM <span className="text-coral">Cùng Con</span></h1>
              <p className="text-[11px] text-muted font-medium">Rảnh tay • Không áp lực • Mầm non & Tiểu học</p>
            </div>
          </div>
          <button onClick={() => go('journal')} className="flex items-center gap-2 bg-white border border-amber-200/80 rounded-2xl px-3 py-1.5 shadow-sm text-xs font-bold">
            <span className="text-amber-600">⭐ {stars}</span><span className="w-px h-3.5 bg-amber-200" /><span className="text-coral">🔥 {streak}</span>
          </button>
        </div>
        <div className="mt-2.5 flex items-center gap-2.5">
          <div className="flex-1 h-2 bg-amber-100/80 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-mintDeep to-emerald-400 rounded-full transition-all duration-500" style={{ width: `${Math.round((doneIds.length / ACTIVITIES.length) * 100)}%` }} />
          </div>
          <span className="text-[11px] font-semibold text-emerald-700">{doneIds.length}/{ACTIVITIES.length} hoạt động</span>
        </div>
      </header>

      {tab === 'admin' ? <Admin /> : tab === 'discover' ? (
        <main className="flex-1 px-4 pt-4 space-y-5">
          <section className="bg-white rounded-3xl p-4 shadow-soft border border-amber-100/80 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">🔎 Chọn nhanh trong 10 giây</h2>
              {(age !== 'all' || mats.length > 0) && <button onClick={() => { setAge('all'); setMats([]) }} className="text-xs font-semibold text-coral">Xóa lọc</button>}
            </div>
            <div>
              <p className="text-[11px] font-semibold text-muted mb-2">Độ tuổi của bé</p>
              <div className="flex flex-wrap gap-1.5">
                {AGE_GROUPS.map(g => <button key={g.id} onClick={() => setAge(g.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${age === g.id ? 'bg-ink text-white' : 'bg-creamDark'}`}>{g.label}</button>)}
              </div>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-muted mb-2">Đồ dùng có sẵn trong nhà</p>
              <div className="flex flex-wrap gap-1.5">
                {MATERIAL_TAGS.map(m => (
                  <button key={m.id} onClick={() => setMats(x => (x.includes(m.id) ? x.filter(i => i !== m.id) : [...x, m.id]))} className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 ${mats.includes(m.id) ? 'bg-mint border-mintDeep text-emerald-900' : 'bg-white border-amber-200/80 text-muted'}`}>{m.icon} {m.label}</button>
                ))}
              </div>
            </div>
            <button onClick={() => { const p = list.length ? list : ACTIVITIES; setOpen(p[Math.floor(Math.random() * p.length)]) }} className="w-full py-3 rounded-2xl bg-gradient-to-r from-coral to-orange-400 text-white font-display font-extrabold text-sm shadow-md">🎲 Chọn ngẫu nhiên cho hôm nay</button>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display font-bold text-base">Gợi ý hoạt động <span className="text-coral font-extrabold">({list.length})</span></h2>
              <span className="text-xs text-muted font-medium">⏱️ 15 phút / bài</span>
            </div>
            {list.length === 0 && (
              <div className="text-center py-10 px-4 bg-white rounded-3xl border border-dashed border-amber-200">
                <div className="text-4xl mb-2">🧐</div>
                <p className="font-display font-bold">Chưa có hoạt động khớp bộ lọc</p>
                <p className="text-xs text-muted mt-1 mb-4">Thử bỏ bớt 1 món đồ dùng hoặc chọn "Tất cả" độ tuổi nhé!</p>
                <button onClick={() => { setAge('all'); setMats([]) }} className="px-4 py-2 rounded-xl bg-coralSoft text-coral font-bold text-xs">Xem tất cả {ACTIVITIES.length} hoạt động</button>
              </div>
            )}
            {list.map(a => (
              <article key={a.id} onClick={() => setOpen(a)} className={`bg-white rounded-3xl p-4 border shadow-card cursor-pointer active:scale-[0.99] transition ${doneIds.includes(a.id) ? 'border-emerald-200 bg-emerald-50/20' : 'border-amber-100/90'}`}>
                <div className="flex items-start gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 flex items-center justify-center text-3xl shrink-0">{a.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-creamDark">{a.ageLabel}</span>
                      <div className="flex items-center gap-1"><Tags steam={a.steam} /></div>
                    </div>
                    <h3 className="font-display font-extrabold text-base leading-snug">{a.title}</h3>
                    <p className="text-xs text-muted mt-1 line-clamp-2 leading-relaxed">{a.summary}</p>
                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-amber-50">
                      <span className="text-[11px] font-semibold text-muted">⏱️ {a.duration} phút • ✨ {a.whatIfs.length} biến tấu</span>
                      {doneIds.includes(a.id) ? <span className="text-[11px] font-bold text-emerald-700 bg-mint px-2.5 py-1 rounded-full">✓ Đã chơi</span> : <span className="text-xs font-bold text-coral">Bắt đầu</span>}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </main>
      ) : (
        <main className="flex-1 px-4 pt-4 space-y-5">
          <section className="bg-gradient-to-br from-emerald-50 via-cream to-amber-50 rounded-3xl p-5 border border-emerald-100 shadow-soft">
            <h2 className="font-display font-extrabold text-lg">Nhật ký Kỹ sư nhí 🌟</h2>
            <p className="text-xs text-muted mt-0.5 mb-4">Mỗi 15 phút chơi cùng con là một hạt mầm sáng tạo</p>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              {[['⭐', stars, 'Tổng số sao', 'text-amber-600'], ['✅', doneIds.length, 'Hoạt động', 'text-emerald-600'], ['🔥', streak, 'Chuỗi ngày', 'text-coral']].map(([i, n, l, c]) => (
                <div key={l} className="bg-white/90 rounded-2xl p-3 border border-amber-100">
                  <div className="text-xl">{i}</div>
                  <div className={`font-display font-extrabold text-xl ${c}`}>{n}</div>
                  <div className="text-[11px] text-muted font-medium">{l}</div>
                </div>
              ))}
            </div>
          </section>

          {uid && (
            <section className="bg-white rounded-3xl p-4 border border-amber-100 shadow-sm flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display font-bold text-sm truncate">{profile && profile.child_name ? `Bé ${profile.child_name}` : 'Tài khoản'}</p>
                <p className="text-[11px] text-muted truncate">{user.email}</p>
                <p className="text-[11px] font-semibold mt-1">{SYNC[sync]}{pendingCount ? ` • ${pendingCount} mục chờ gửi` : ''}</p>
              </div>
              <button onClick={onSignOut} className="px-3.5 py-2 rounded-xl bg-creamDark font-bold text-xs shrink-0">Đăng xuất</button>
            </section>
          )}

          <section className="space-y-3">
            <h3 className="font-display font-bold text-base px-1">🏅 Bộ sưu tập 4 Huy hiệu</h3>
            {badges.map(b => {
              const ok = b.cur >= b.max
              return (
                <div key={b.name} className={`rounded-3xl p-4 border flex items-center gap-3.5 ${ok ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200 shadow-sm' : 'bg-white border-gray-200/80 opacity-75'}`}>
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${ok ? 'bg-white shadow-sm' : 'bg-gray-100 grayscale'}`}>{b.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display font-extrabold text-sm">{b.name}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ok ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-600'}`}>{ok ? 'Đã mở khóa' : `${b.cur}/${b.max}`}</span>
                    </div>
                    <p className="text-xs text-muted mt-0.5">{b.desc}</p>
                    <div className="mt-2 h-1.5 bg-white/80 rounded-full overflow-hidden border border-black/5"><div className={`h-full rounded-full ${ok ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${(b.cur / b.max) * 100}%` }} /></div>
                  </div>
                </div>
              )
            })}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-display font-bold text-base">📖 Lịch sử cùng con</h3>
              {done.length > 0 && <button onClick={() => setReset(true)} className="text-xs font-semibold text-muted">Đặt lại dữ liệu</button>}
            </div>
            {done.length === 0 ? (
              <div className="bg-white rounded-3xl p-6 text-center border border-dashed border-amber-200">
                <div className="text-3xl mb-2">🌱</div>
                <p className="font-display font-bold text-sm">Chưa có hoạt động nào trong nhật ký</p>
                <p className="text-xs text-muted mt-1 mb-3">Chọn 1 hoạt động 15 phút và bắt đầu chơi cùng con ngay hôm nay!</p>
                <button onClick={() => go('discover')} className="px-4 py-2 rounded-xl bg-coral text-white font-bold text-xs">Khám phá hoạt động</button>
              </div>
            ) : [...done].reverse().map((it, k) => (
              <div key={k} onClick={() => { const a = ACTIVITIES.find(x => x.id === it.id); a && setOpen(a) }} className="bg-white rounded-2xl p-3.5 border border-amber-100 shadow-sm flex items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-xl shrink-0">{it.emoji}</div>
                  <div className="min-w-0"><h4 className="font-display font-bold text-sm truncate">{it.title}</h4><p className="text-[11px] text-muted">{it.completedAt}</p></div>
                </div>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full shrink-0">+1 ⭐</span>
              </div>
            ))}
          </section>
        </main>
      )}

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white/95 backdrop-blur-md border-t border-amber-100 px-6 pt-2.5 pb-safe z-30 flex items-center justify-around">
        {[['discover', '🧭', 'Khám phá'], ['journal', '🏅', 'Nhật ký'], ...(profile && profile.is_admin ? [['admin', '🛡️', 'Quản lý']] : [])].map(([id, ic, lb]) => (
          <button key={id} onClick={() => go(id)} className={`flex flex-col items-center gap-1 px-5 py-1.5 rounded-2xl font-bold ${tab === id ? 'text-coral bg-coralSoft/70' : 'text-muted font-semibold'}`}>
            <span className="text-xl leading-none">{ic}</span><span className="text-[11px]">{lb}</span>
          </button>
        ))}
      </nav>

      {open && <Play key={open.id} a={open} prefs={prefs} setPrefs={setPrefs} onClose={() => setOpen(null)} onComplete={complete} onClaim={claim} />}

      {reset && (
        <div className="fixed inset-0 z-[80] bg-ink/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 text-center">
            <div className="text-4xl">🧹</div>
            <h3 className="font-display font-extrabold text-base">Đặt lại Nhật ký Kỹ sư nhí?</h3>
            <p className="text-xs text-muted">Toàn bộ số sao, chuỗi ngày, huy hiệu và lịch sử sẽ bị xóa để bắt đầu lại.</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button onClick={() => setReset(false)} className="py-2.5 rounded-2xl bg-creamDark font-bold text-xs">Hủy bỏ</button>
              <button onClick={doReset} className="py-2.5 rounded-2xl bg-coral text-white font-bold text-xs">Xác nhận xóa</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[90] w-[92%] max-w-md bg-white border-2 border-amber-300 rounded-3xl p-4 shadow-2xl flex items-center gap-3" onClick={() => setToast(null)}>
          <div className="w-12 h-12 rounded-2xl bg-sun flex items-center justify-center text-2xl shrink-0">🎉</div>
          <div><h4 className="font-display font-extrabold text-sm">{toast.t}</h4><p className="text-xs text-muted mt-0.5">{toast.m}</p></div>
        </div>
      )}
    </div>
  )
}
