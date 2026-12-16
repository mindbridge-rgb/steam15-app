import { useState } from 'react'
import { supabase } from './supabase'

const shell = 'min-h-screen bg-cream max-w-lg mx-auto flex flex-col justify-center px-6 py-10'
const input = 'w-full px-4 py-3 rounded-2xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-coral/40'

const viError = m => {
  const s = (m || '').toLowerCase()
  if (s.includes('invalid login')) return 'Email hoặc mật khẩu chưa đúng.'
  if (s.includes('already registered') || s.includes('already been registered')) return 'Email này đã được đăng ký. Hãy chuyển sang Đăng nhập.'
  if (s.includes('password') && s.includes('at least')) return 'Mật khẩu cần ít nhất 6 ký tự.'
  if (s.includes('valid email') || s.includes('invalid email')) return 'Email chưa đúng định dạng.'
  if (s.includes('rate limit') || s.includes('too many')) return 'Thao tác quá nhanh, hãy đợi một lát rồi thử lại.'
  if (s.includes('failed to fetch') || s.includes('network')) return 'Không có mạng. Hãy kết nối mạng rồi thử lại.'
  return 'Có lỗi xảy ra, hãy thử lại.'
}

export function Splash({ text = 'Đang mở app...', onRetry, onSignOut }) {
  return (
    <div className={`${shell} items-center text-center`}>
      <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-coral to-amber-400 flex items-center justify-center text-3xl shadow-md mb-4">☀️</div>
      <p className="font-display font-bold text-sm text-muted">{text}</p>
      {onRetry && <button onClick={onRetry} className="mt-5 px-5 py-2.5 rounded-2xl bg-coral text-white font-bold text-xs">Thử lại</button>}
      {onSignOut && <button onClick={onSignOut} className="mt-3 text-xs font-semibold text-muted">Đăng xuất</button>}
    </div>
  )
}

export function AuthScreen() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [child, setChild] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const reg = mode === 'register'

  const submit = async e => {
    e.preventDefault()
    setMsg('')
    if (reg && !child.trim()) return setMsg('Hãy nhập tên bé để cô giáo nhận ra tài khoản.')
    setBusy(true)
    try {
      if (reg) {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: pw, options: { data: { child_name: child.trim() } } })
        if (error) setMsg(viError(error.message))
        else if (!data.session) setMsg('Đã đăng ký. Hãy chuyển sang Đăng nhập.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
        if (error) setMsg(viError(error.message))
      }
    } catch (err) {
      setMsg(viError(err && err.message))
    }
    setBusy(false)
  }

  return (
    <div className={shell}>
      <div className="text-center mb-7">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-coral to-amber-400 flex items-center justify-center text-3xl shadow-md mb-3">☀️</div>
        <h1 className="font-display font-extrabold text-xl">15 Phút STEAM <span className="text-coral">Cùng Con</span></h1>
        <p className="text-xs text-muted mt-1">Rảnh tay • Không áp lực • Mầm non & Tiểu học</p>
      </div>
      <div className="grid grid-cols-2 gap-1.5 bg-creamDark p-1.5 rounded-2xl mb-4">
        {[['login', 'Đăng nhập'], ['register', 'Đăng ký mới']].map(([k, t]) => (
          <button key={k} type="button" onClick={() => { setMode(k); setMsg('') }} className={`py-2 rounded-xl text-xs font-bold ${mode === k ? 'bg-white text-coral shadow-sm' : 'text-muted'}`}>{t}</button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-3">
        {reg && <input className={input} placeholder="Tên bé (để cô giáo nhận ra)" value={child} onChange={e => setChild(e.target.value)} maxLength={60} />}
        <input className={input} type="email" autoComplete="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className={input} type="password" autoComplete={reg ? 'new-password' : 'current-password'} placeholder="Mật khẩu (ít nhất 6 ký tự)" value={pw} onChange={e => setPw(e.target.value)} minLength={6} required />
        {msg && <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-3 py-2">{msg}</p>}
        <button disabled={busy} className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-coral to-orange-400 text-white font-display font-extrabold text-sm shadow-md disabled:opacity-60">
          {busy ? 'Đang xử lý...' : reg ? 'Đăng ký' : 'Đăng nhập'}
        </button>
      </form>
      {reg && <p className="text-[11px] text-muted text-center mt-4 leading-relaxed">Sau khi đăng ký, cô giáo sẽ duyệt tài khoản rồi bạn mới dùng được app. Hãy nhớ mật khẩu: nếu quên, nhờ cô giáo đặt lại.</p>}
    </div>
  )
}

export function Pending({ profile, onRecheck, onSignOut }) {
  return (
    <div className={`${shell} items-center text-center`}>
      <div className="text-5xl mb-3">⏳</div>
      <h2 className="font-display font-extrabold text-lg">Tài khoản đang chờ duyệt</h2>
      <p className="text-sm text-muted mt-2 leading-relaxed max-w-xs">
        Cô giáo sẽ duyệt tài khoản của {profile.child_name ? `bé ${profile.child_name}` : 'bạn'} sớm thôi. Duyệt xong, bấm "Kiểm tra lại" để vào app.
      </p>
      <p className="text-[11px] text-muted mt-3">{profile.email}</p>
      <button onClick={onRecheck} className="mt-6 px-6 py-3 rounded-2xl bg-coral text-white font-bold text-sm">Kiểm tra lại</button>
      <button onClick={onSignOut} className="mt-3 text-xs font-semibold text-muted">Đăng xuất</button>
    </div>
  )
}
