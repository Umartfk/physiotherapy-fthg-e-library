'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/useAuth'

export default function Pending() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (!user) router.replace('/')
    else if (profile && profile.approved) router.replace('/library')
  }, [loading, user, profile, router])

  async function logout() {
    await supabase.auth.signOut()
    router.replace('/')
  }

  return (
    <div className="auth-wrap">
      <div className="auth-box" style={{ textAlign: 'center' }}>
        <h1>⏳ Waiting for approval</h1>
        <p className="sub" style={{ marginTop: 10 }}>
          Your account has been created. An administrator of the Physiotherapy
          Department must approve it before you can open the library.
        </p>
        <button className="btn full" onClick={() => window.location.reload()}>
          Check again
        </button>
        <button className="link" onClick={logout}>Log out</button>
      </div>
    </div>
  )
}
