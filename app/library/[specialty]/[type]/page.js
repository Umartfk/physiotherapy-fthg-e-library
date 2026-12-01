'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/useAuth'
import Navbar from '@/components/Navbar'
import { SPECIALTIES, TYPES } from '@/lib/constants'

export default function TypePage({ params }) {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(true)
  const spec = SPECIALTIES.find((s) => s.slug === params.specialty)
  const type = TYPES.find((t) => t.slug === params.type)
  const isAdmin = profile && ['admin', 'super_admin'].includes(profile.role)

  useEffect(() => {
    if (!loading && !user) router.replace('/')
  }, [loading, user, router])

  async function load() {
    const { data } = await supabase.from('resources').select('*')
      .eq('specialty', params.specialty).eq('type', params.type)
      .order('created_at', { ascending: false })
    setItems(data || [])
    setBusy(false)
  }

  useEffect(() => { if (user) load() }, [user])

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

  async function remove(item) {
    if (!confirm('Delete "' + item.title + '"?')) return
    if (item.file_path) await supabase.storage.from('library').remove([item.file_path])
    await supabase.from('resources').delete().eq('id', item.id)
    load()
  }

  if (loading || !user) return <div className="container">Loading...</div>
  if (!spec || !type) return <div className="container">Page not found.</div>

  const shown = items.filter((i) =>
    (i.title + ' ' + (i.author || '')).toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <Navbar profile={profile} />
      <div className="container">
        <div className="crumbs">
          <Link href="/library">Home</Link> / <Link href={'/library/' + spec.slug}>{spec.name}</Link> / {type.name}
        </div>
        <h2>{type.icon} {type.name} in {spec.name}</h2>
        <input placeholder="Search by title or author..." value={q}
          onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 14 }} />
        {busy && <p>Loading...</p>}
        {!busy && shown.length === 0 && <div className="panel">Nothing here yet.</div>}
        {shown.map((i) => (
          <div className="list-item" key={i.id}>
            <div>
              <div style={{ fontWeight: 600 }}>{i.title}</div>
              <div className="meta">{i.author || 'Unknown author'}</div>
              {i.description && <div className="meta">{i.description}</div>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn small" onClick={() => openItem(i)}>Open</button>
              {isAdmin && <button className="btn small red" onClick={() => remove(i)}>Delete</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
          }
