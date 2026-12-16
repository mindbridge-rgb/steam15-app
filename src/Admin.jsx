import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const fmt = iso => { const d = new Date(iso); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` }

export default function Admin() {
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')

  const load = async () => {
    const { data, error } = await supabase.from('profiles').select('id,email,child_name,approved,is_admin,created_at').order('created_at', { ascending: false })
    if (error) setErr('Không tải được danh sách. Cần có mạng.')
    else { setErr(''); setRows(data) }
  }
  useEffect(() => { load() }, [])

  const set = async (id, ok) => {
    setBusy(id)
    const { error } = await supabase.rpc('set_approval', { target: id, ok })
    setBusy('')
    if (error) setErr('Chưa cập nhật được, hãy thử lại.')
    else load()
  }

  const pending = (rows || []).filter(r => !r.approved && !r.is_admin)
  const active = (rows || []).filter(r => r.approved || r.is_admin)

  const Row = ({ r, children }) => (
    <div className="bg-white rounded-2xl p-3.5 border border-amber-100 shadow-sm flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h4 className="font-display font-bold text-sm truncate">{r.child_name || '(chưa có tên bé)'}{r.is_admin && <span className="ml-1.5 text-[10px] font-bold bg-violet-100 text-violet-800 px-1.5 py-0.5 rounded-full">Quản lý</span>}</h4>
        <p className="text-[11px] text-muted truncate">{r.email} • {fmt(r.created_at)}</p>
      </div>
      {children}
    </div>
  )

  return (
    <main className="flex-1 px-4 pt-4 space-y-5">
      <section className="bg-violet-50/70 rounded-3xl p-4 border border-violet-200/70">
        <h2 className="font-display font-extrabold text-base text-violet-900">🛡️ Quản lý tài khoản lớp</h2>
        <p className="text-xs text-violet-900/80 mt-1">Duyệt phụ huynh mới đăng ký. Quên mật khẩu: đặt lại trong Supabase (Authentication → Users).</p>
      </section>
      {err && <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-3 py-2">{err}</p>}
      {rows === null && !err && <p className="text-center text-sm text-muted">Đang tải...</p>}
      {rows && (
        <>
          <section className="space-y-2.5">
            <h3 className="font-display font-bold text-sm px-1">Chờ duyệt ({pending.length})</h3>
            {pending.length === 0 && <p className="text-xs text-muted px-1">Không có tài khoản nào đang chờ.</p>}
            {pending.map(r => (
              <Row key={r.id} r={r}>
                <button disabled={busy === r.id} onClick={() => set(r.id, true)} className="px-3.5 py-2 rounded-xl bg-mintDeep text-white font-bold text-xs shrink-0 disabled:opacity-60">✓ Duyệt</button>
              </Row>
            ))}
          </section>
          <section className="space-y-2.5">
            <h3 className="font-display font-bold text-sm px-1">Đã duyệt ({active.length})</h3>
            {active.map(r => (
              <Row key={r.id} r={r}>
                {!r.is_admin && <button disabled={busy === r.id} onClick={() => set(r.id, false)} className="px-3 py-2 rounded-xl bg-creamDark text-muted font-bold text-xs shrink-0 disabled:opacity-60">Thu hồi</button>}
              </Row>
            ))}
          </section>
          <button onClick={load} className="w-full py-2.5 rounded-2xl bg-creamDark font-bold text-xs">↻ Tải lại danh sách</button>
        </>
      )}
    </main>
  )
}
