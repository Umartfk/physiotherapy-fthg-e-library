'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { usernameToEmail } from '@/lib/constants'

export default function Home() {
  const router = useRouter()
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace('/library')
    })
  }, [router])
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    if (p.get('mode') === 'signup') setMode('signup')
  }, [])
  async function submit(e) {
    e.preventDefault()
    setMsg(null)
    const name = username.trim().toLowerCase()
    if (!/^[a-z0-9_]{3,20}$/.test(name)) {
      setMsg('Username must be 3-20 letters, numbers or underscore.')
      return
    }
    if (password.length < 6) {
      setMsg('Password must be at least 6 characters.')
      return
    }
    setBusy(true)
    const email = usernameToEmail(name)

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error || !data.user) {
        setMsg(error && error.message.toLowerCase().includes('registered')
          ? 'That username is already taken.'
          : (error ? error.message : 'Sign up failed.'))
        setBusy(false)
        return
      }
      const { error: pErr } = await supabase
        .from('profiles').insert({ id: data.user.id, username: name })
      if (pErr) {
        setMsg('Could not create your profile: ' + pErr.message)
        setBusy(false)
        return
      }
      router.replace('/library')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMsg('Wrong username or password.')
        setBusy(false)
        return
      }
      router.replace('/library')
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-box">
                <img src="/logo.png" alt="FTH Gombe logo"
          style={{ height: 72, display: 'block', margin: '0 auto 10px' }} />
        <h1>Physiotherapy eLibrary</h1>
        <p className="sub">Federal Teaching Hospital, Gombe</p>
        <form onSubmit={submit}>
          <label>Username</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. umar_t" autoCapitalize="none" />
          <label>Password</label>
          <input type="password" value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
          <button className="btn full" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>
        {msg && <div className="msg err">{msg}</div>}
        <button className="link" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMsg(null) }}>
          {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Log in'}
        </button>
      </div>
    </div>
  )
    }
