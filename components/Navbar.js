'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Navbar({ profile }) {
  const router = useRouter()
  const isAdmin = profile && ['admin', 'super_admin'].includes(profile.role)
  const isSuper = profile && profile.role === 'super_admin'

  async function logout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <div className="nav">
      <Link href="/library" className="brand"
        style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <img src="/logo.png" alt="FTH Gombe logo"
          style={{ height: 36, width: 36, objectFit: 'contain' }} />
        <span>FTH Gombe Physio eLibrary</span>
      </Link>
      <div className="nav-links">
        <Link href="/library">Home</Link>
        {isAdmin && <Link href="/admin">Admin</Link>}
        {isSuper && <Link href="/admin/users">Users</Link>}
        {profile && <span className="badge">{profile.username}</span>}
        <button onClick={logout}>Log out</button>
      </div>
    </div>
  )
          }
