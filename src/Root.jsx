import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import App from './App.jsx'
import { AuthScreen, Pending, Splash } from './Auth.jsx'

const CK = 'steam15_auth_cache'
const readCache = () => { try { return JSON.parse(localStorage.getItem(CK)) } catch { return null } }

export default function Root() {
  const [boot, setBoot] = useState(true)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)

  const loadProfile = useCallback(async u => {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle()
      if (!error && data) {
        setProfile(data)
        try { localStorage.setItem(CK, JSON.stringify(data)) } catch { /* bộ nhớ đầy */ }
        return
      }
    } catch { /* mất mạng */ }
    const c = readCache()
    setProfile(c && c.id === u.id ? c : null) // mất mạng thì dùng bản đã lưu lần trước
  }, [])

  useEffect(() => {
    if (!supabase) return
    let on = true
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data && data.session && data.session.user
      if (u) { setUser(u); await loadProfile(u) }
      else {
        const c = readCache()
        if (c && !navigator.onLine) { setUser({ id: c.id, email: c.email }); setProfile(c) }
      }
    }).catch(() => {}).finally(() => on && setBoot(false))
    const { data: sub } = supabase.auth.onAuthStateChange((ev, s) => {
      if (ev === 'SIGNED_OUT') { setUser(null); setProfile(null); try { localStorage.removeItem(CK) } catch { /* bỏ qua */ } }
      else if (ev === 'SIGNED_IN' && s && s.user) { setUser(s.user); setTimeout(() => loadProfile(s.user), 0) }
    })
    return () => { on = false; sub.subscription.unsubscribe() }
  }, [loadProfile])

  const signOut = async () => {
    try { await supabase.auth.signOut({ scope: 'local' }) } catch { /* bỏ qua */ }
    setUser(null); setProfile(null)
    try { localStorage.removeItem(CK) } catch { /* bỏ qua */ }
  }

  if (!supabase) return <App />
  if (boot) return <Splash />
  if (!user) return <AuthScreen />
  if (!profile) return <Splash text="Chưa tải được tài khoản. Hãy kiểm tra mạng." onRetry={() => loadProfile(user)} onSignOut={signOut} />
  if (!profile.approved && !profile.is_admin) return <Pending profile={profile} onRecheck={() => loadProfile(user)} onSignOut={signOut} />
  return <App user={user} profile={profile} onSignOut={signOut} />
}
