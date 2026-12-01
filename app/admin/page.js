'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/useAuth'
import Navbar from '@/components/Navbar'
import { SPECIALTIES, TYPES } from '@/lib/constants'

const LIMIT = 1024 * 1024 * 1024
const MAX_FILE = 50 * 1024 * 1024

function fmt(b) {
  if (b >= 1024 * 1024 * 1024) return (b / 1024 / 1024 / 1024).toFixed(2) + ' GB'
  return (b / 1024 / 1024).toFixed(1) + ' MB'
}

export default function Admin() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [mode, setMode] = useState('link')
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [description, setDescription] = useState('')
  const [specialty, setSpecialty] = useState(SPECIALTIES[0].slug)
  const [type, setType] = useState(TYPES[0].slug)
  const [file, setFile] = useState(null)
  const [link, setLink] = useState('')
  const [fileKey, setFileKey] = useState(0)
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const [items, setItems] = useState([])
  const [used, setUsed] = useState(0)

  const isAdmin = profile && ['admin', 'super_admin'].includes(profile.role)

  useEffect(() => {
    if (loading) return
    if (!user) router.replace('/')
    else if (profile && !isAdmin) router.replace('/library')
  }, [loading, user, profile, isAdmin, router])

  async function load() {
    const { data } = await supabase.from('resources').select('*')
      .order('created_at', { ascending: false }).limit(50)
    setItems(data || [])
    const { data: all } = await supabase.from('resources').select('size_bytes')
    setUsed((all || []).reduce((sum, r) => sum + (r.size_bytes || 0), 0))
  }

  useEffect(() => { if (isAdmin) load() }, [isAdmin])

  async function upload(e) {
    e.preventDefault()
    setMsg(null)
    if (!title.trim()) { setMsg({ t: 'err', m: 'Enter a title.' }); return }

    if (mode === 'link') {
      const url = link.trim()
      if (!/^https?:\/\//i.test(url)) {
        setMsg({ t: 'err', m: 'Paste a full link starting with https://' }); return
      }
      setBusy(true)
      const { error } = await supabase.from('resources').insert({
        title: title.trim(), author: author.trim(), description: description.trim(),
        specialty, type, link_url: url, uploaded_by: user.id,
      })
      if (error) { setMsg({ t: 'err', m: error.message }); setBusy(false); return }
      setMsg({ t: 'ok', m: 'Link saved successfully.' })
      setTitle(''); setAuthor(''); setDescription(''); setLink('')
      setBusy(false)
      load()
      return
    }

    if (!file) { setMsg({ t: 'err', m: 'Choose a file.' }); return }
    if (file.size > MAX_FILE) {
      setMsg({ t: 'err', m: 'This file is over 50 MB. Use a link instead.' }); return
    }
    if (used + file.size > LIMIT) {
      setMsg({ t: 'err', m: 'Not enough storage left. Use a link instead.' }); return
    }
    setBusy(true)
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = specialty + '/' + type + '/' + Date.now() + '_' + safe
    const { error: upErr } = await supabase.storage.from('library').upload(path, file)
    if (upErr) { setMsg({ t: 'err', m: upErr.message }); setBusy(false); return }
    const { error } = await supabase.from('resources').insert({
      title: title.trim(), author: author.trim(), description: description.trim(),
      specialty, type, file_path: path, uploaded_by: user.id, size_bytes: file.size,
    })
    if (error) {
      await supabase.storage.from('library').remove([path])
      setMsg({ t: 'err', m: error.message }); setBusy(false); return
    }
    setMsg({ t: 'ok', m: 'Uploaded successfully.' })
    setTitle(''); setAuthor(''); setDescription(''); setFile(null)
    setFileKey(fileKey + 1)
    setBusy(false)
    load()
  }

  async function remove(item) {
    if (!confirm('Delete "' + item.title + '"?')) return
    if (item.file_path) await supabase.storage.from('library').remove([item.file_path])
    await supabase.from('resources').delete().eq('id', item.id)
    load()
  }

  if (loading || !isAdmin) return <div className="container">Loading...</div>

  const nameOf = (list, slug) => (list.find((x) => x.slug === slug) || {}).name || slug
  const pct = Math.min(100, (used / LIMIT) * 100)
  const barColor = pct > 90 ? '#dc2626' : pct > 70 ? '#f59e0b' : '#0f766e'

  return (
    <>
      <Navbar profile={profile} />
      <div className="container">
        <h2>Admin dashboard</h2>

        <div className="panel">
          <strong>Storage used (uploaded files only)</strong>
          <div style={{ margin: '8px 0', background: '#e2e8f0', borderRadius: 99, height: 12, overflow: 'hidden' }}>
            <div style={{ width: pct + '%', height: '100%', background: barColor }} />
          </div>
          <div className="meta">{fmt(used)} of {fmt(LIMIT)} used ({pct.toFixed(1)}%)</div>
        </div>

        <form className="panel" onSubmit={upload}>
          <strong>Add a resource</strong>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button type="button" className={mode === 'link' ? 'btn small' : 'btn small red'}
              style={mode === 'link' ? {} : { background: '#94a3b8' }}
              onClick={() => setMode('link')}>Paste a link</button>
            <button type="button" className={mode === 'file' ? 'btn small' : 'btn small red'}
              style={mode === 'file' ? {} : { background: '#94a3b8' }}
              onClick={() => setMode('file')}>Upload a file</button>
          </div>
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
          <label>Author (optional)</label>
          <input value={author} onChange={(e) => setAuthor(e.target.value)} />
          <label>Short description (optional)</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
          <label>Specialty</label>
          <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
            {SPECIALTIES.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
          <label>Resource type</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
          </select>
          {mode === 'link' ? (
            <>
              <label>Link (Google Drive or any website)</label>
              <input value={link} onChange={(e) => setLink(e.target.value)}
                placeholder="https://drive.google.com/..." autoCapitalize="none" />
              <div className="meta" style={{ marginTop: 6 }}>
                In Google Drive, set sharing to &quot;Anyone with the link&quot; as Viewer, or readers will be blocked.
              </div>
            </>
          ) : (
            <>
              <label>File (max 50 MB)</label>
              <input key={fileKey} type="file" onChange={(e) => setFile(e.target.files[0])} />
            </>
          )}
          <button className="btn full" disabled={busy}>
            {busy ? 'Saving...' : mode === 'link' ? 'Save link' : 'Upload'}
          </button>
          {msg && <div className={'msg ' + msg.t}>{msg.m}</div>}
        </form>

        <h2>Recent items</h2>
        {items.length === 0 && <div className="panel">Nothing added yet.</div>}
        {items.map((i) => (
          <div className="list-item" key={i.id}>
            <div>
              <div style={{ fontWeight: 600 }}>{i.title}</div>
              <div className="meta">
                {nameOf(SPECIALTIES, i.specialty)} · {nameOf(TYPES, i.type)}
                {i.link_url ? ' · Link' : i.size_bytes ? ' · ' + fmt(i.size_bytes) : ''}
              </div>
            </div>
            <button type="button" className="btn small red" onClick={() => remove(i)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  )
      }
