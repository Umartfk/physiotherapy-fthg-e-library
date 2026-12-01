'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/useAuth'
import Navbar from '@/components/Navbar'

export default function Users() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [people, setPeople] = useState([])
  const [msg, setMsg] = useState(null)

  const isSuper = profile && profile.role === 'super_admin'

  useEffect(() => {
    if (loading) return
    if (!user) router.replace('/')
    else if (profile && !isSuper) router.replace('/library')
  }, [loading, user, profile, isSuper, router])

  async function load() {
    const { data } = await supabase.from('profiles').select('*')
      .order('created_at', { ascending: false })
    setPeople(data || [])
  }

  useEffect(() => { if (isSuper) load() }, [isSuper])

  async function setRole(id, role) {
    setMsg(null)
    const { data, error } = await supabase.from('profiles')
      .update({ role }).eq('id', id).select()
    if (error || !data || data.length === 0) {
      setMsg('Could not change this role.')
      return
    }
    load()
  }

  if (loading || !isSuper) return <div className="container">Loading...</div>

  return (
    <>
      <Navbar profile={profile} />
      <div className="container">
        <h2>Manage users</h2>
        {msg && <div className="msg err">{msg}</div>}
        {people.map((p) => (
          <div className="list-item" key={p.id}>
            <div>
              <div style={{ fontWeight: 600 }}>{p.username}</div>
              <span className="badge">{p.role}</span>
            </div>
            {p.id !== user.id && (
              <div>
                {p.role === 'user' && (
                  <button className="btn small" onClick={() => setRole(p.id, 'admin')}>Make admin</button>
                )}
                {p.role === 'admin' && (
                  <button className="btn small red" onClick={() => setRole(p.id, 'user')}>Remove admin</button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
              }
