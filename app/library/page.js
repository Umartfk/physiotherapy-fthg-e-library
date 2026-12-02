'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/useAuth'
import Navbar from '@/components/Navbar'
import { GROUPS, SPECIALTIES, TYPES } from '@/lib/constants'

export default function Library() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [recent, setRecent] = useState([])

  useEffect(() => {
    if (!loading && !user) router.replace('/')
  }, [loading, user, router])

  useEffect(() => {
    if (!user || !profile || !profile.approved) return
    supabase.from('resources').select('*')
      .order('created_at', { ascending: false }).limit(6)
      .then(({ data }) => setRecent(data || []))
  }, [user, profile])

  async function openItem(item) {
    if (item.link_url) {
      window.open(item.link_url, '_blank', 'noopener')
      return
    }
    const w = window.open('', '_blank')
    const { data } = await supabase.storage.from('library')
      .createSignedUrl(item.file_path, 3600)
    if (data && data.signedUrl) {
      if (w) w.location.href = data.signedUrl
      else window.location.href = data.signedUrl
    } else {
      if (w) w.close()
      alert('Could not open this file.')
    }
  }

  const nameOf = (list, slug) => (list.find((x) => x.slug === slug) || {}).name || slug

  if (loading || !user) return <div className="container">Loading...</div>

  return (
    <>
      <Navbar profile={profile} />
      <div className="container">
        <div className="hero">
          <h1>Welcome{profile ? ', ' + profile.username : ''} 👋</h1>
          <p>Physiotherapy Department, FTH Gombe. Browse resources by subject.</p>
        </div>

        {GROUPS.map((g) => (
          <div key={g.id}>
            <h2>{g.name}</h2>
            <div className="grid">
              {SPECIALTIES.filter((s) => s.group === g.id).map((s) => (
                <Link key={s.slug} href={'/library/' + s.slug} className="card">
                  <div className="icon">{s.icon}</div>
                  <div className="t">{s.name}</div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        <h2>Recently added</h2>
        {recent.length === 0 && <div className="panel">Nothing has been added yet.</div>}
        {recent.map((i) => (
          <div className="list-item" key={i.id}>
            <div>
              <div style={{ fontWeight: 600 }}>{i.title}</div>
              <div className="meta">
                {nameOf(SPECIALTIES, i.specialty)} · {nameOf(TYPES, i.type)}
              </div>
            </div>
            <button className="btn small" onClick={() => openItem(i)}>Open</button>
          </div>
        ))}
      </div>
    </>
  )
}
