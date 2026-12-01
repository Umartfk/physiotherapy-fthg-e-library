'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/useAuth'
import Navbar from '@/components/Navbar'
import { SPECIALTIES, TYPES } from '@/lib/constants'

export default function Admin() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [description, setDescription] = useState('')
  const [specialty, setSpecialty] = useState(SPECIALTIES[0].slug)
  const [type, setType] = useState(TYPES[0].slug)
  const [file, setFile] = useState(null)
  const [fileKey, setFileKey] = useState(0)
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const [items, setItems] = useState([])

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
  }

  useEffect(() => { if (isAdmin) load() }, [isAdmin])

  async function upload(e) {
    e.preventDefault()
    setMsg(null)
    if (!title.trim()) { setMsg({ t: 'err', m: 'Enter a title.' }); return }
    if (!file) { setMsg({ t: 'err', m: 'Choose a file.' }); return }
    setBusy(true)
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = specialty + '/' + type + '/' + Date.now() + '_' + safe
    const { error: upErr } = await supabase.storage.from('library').upload(path, file)
    if (upErr) { setMsg({ t: 'err', m: upErr.message }); setBusy(false); return }
    const { error } = await supabase.from('resources').insert({
      title: title.trim(), author: author.trim(), description: description.trim(),
      specialty, type, file_path: path, uploaded_by: user.id,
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
    await supabase.storage.from('library').remove([item.file_path])
    await supabase.from('resources').delete().eq('id', item.id)
    load()
  }

  if (loading || !isAdmin) return <div className="container">Loading...</div>

  const nameOf = (list, slug) => (list.find((x) => x.slug === slug) || {}).name || slug

  return (
    <>
      <Navbar profile={profile} />
      <div className="container">
        <h2>Admin dashboard</h2>
        <form className="panel" onSubmit={upload}>
          <strong>Upload a resource</strong>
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
          <label>File (max 50 MB)</label>
          <input key={fileKey} type="file" onChange={(e) => setFile(e.target.files[0])} />
          <button className="btn full" disabled={busy}>{busy ? 'Uploading...' : 'Upload'}</button>
          {msg && <div className={'msg ' + msg.t}>{msg.m}</div>}
        </form>

        <h2>Recent uploads</h2>
        {items.length === 0 && <div className="panel">No uploads yet.</div>}
        {items.map((i) => (
          <div className="list-item" key={i.id}>
            <div>
              <div style={{ fontWeight: 600 }}>{i.title}</div>
              <div className="meta">{nameOf(SPECIALTIES, i.specialty)} · {nameOf(TYPES, i.type)}</div>
            </div>
            <button className="btn small red" onClick={() => remove(i)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  )
    }
