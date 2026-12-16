import { supabase } from './supabase'

export const uuid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 3) | 8).toString(16)
  }))

const lkey = uid => `steam15_logs_${uid || 'local'}`
export const readLogs = uid => { try { return JSON.parse(localStorage.getItem(lkey(uid))) || [] } catch { return [] } }
export const writeLogs = (uid, logs) => { try { localStorage.setItem(lkey(uid), JSON.stringify(logs)) } catch { /* bộ nhớ đầy */ } }

const toRow = (uid, l) => ({ id: l.id, user_id: uid, kind: l.kind, activity_id: l.activity_id, activity_title: l.title, emoji: l.emoji, done_at: l.at })
const fromRow = r => ({ id: r.id, kind: r.kind, activity_id: r.activity_id, title: r.activity_title, emoji: r.emoji, at: new Date(r.done_at).toISOString(), s: true })

// Gộp theo id, ưu tiên bản đã đồng bộ; sắp xếp theo thời gian
export const mergeLogs = (a, b) => {
  const m = new Map()
  ;[...a, ...b].forEach(l => { if (!m.has(l.id) || l.s) m.set(l.id, l) })
  return [...m.values()].sort((x, y) => (x.at < y.at ? -1 : x.at > y.at ? 1 : 0))
}

// Gửi các dòng chưa đồng bộ lên, rồi tải toàn bộ nhật ký của tài khoản về
export async function syncLogs(uid, logs) {
  if (!supabase || !uid || !navigator.onLine) return { ok: false }
  try {
    const pending = logs.filter(l => !l.s)
    if (pending.length) {
      const { error } = await supabase.from('activity_logs').upsert(pending.map(l => toRow(uid, l)), { onConflict: 'id', ignoreDuplicates: true })
      if (error) return { ok: false }
    }
    const { data, error } = await supabase.from('activity_logs').select('*').eq('user_id', uid).order('done_at')
    if (error) return { ok: false }
    return { ok: true, logs: data.map(fromRow) }
  } catch {
    return { ok: false }
  }
}
