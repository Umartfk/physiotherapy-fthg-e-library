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
      .order('approved', { ascending: true })
      .order('created_at', { ascending: false })
    setPeople(data || [])
  }

  useEffect(() => { if (isSuper) load() }, [isSuper])

  async function change(id, fields) {
    setMsg(null)
    const { data, error } = await supabase.from('profiles')
      .update(fields).eq('id', id).select()
    if (error || !data || data.length === 0) {
      setMsg('Could not save this change.')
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
              <span className="badge">{p.role}</span>{' '}
              {!p.approved && <span className="badge" style={{ background: '#fef3c7', color: '#92400e' }}>pending</span>}
            </div>
            {p.id !== user.id && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {!p.approved && (
                  <button className="btn small" onClick={() => change(p.id, { approved: true })}>Approve</button>
                )}
                {p.approved && p.role === 'user' && (
                  <>
                    <button className="btn small" onClick={() => change(p.id, { role: 'admin', approved: true })}>Make admin</button>
                    <button className="btn small red" onClick={() => change(p.id, { approved: false })}>Revoke</button>
                  </>
                )}
                {p.role === 'admin' && (
                  <button className="btn small red" onClick={() => change(p.id, { role: 'user' })}>Remove admin</button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
                  }
