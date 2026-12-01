'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/useAuth'
import Navbar from '@/components/Navbar'
import { SPECIALTIES } from '@/lib/constants'

export default function Library() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace('/')
  }, [loading, user, router])

  if (loading || !user) return <div className="container">Loading...</div>

  return (
    <>
      <Navbar profile={profile} />
      <div className="container">
        <div className="hero">
          <h1>Welcome{profile ? ', ' + profile.username : ''} 👋</h1>
          <p>Physiotherapy Department, FTH Gombe. Browse resources by specialty.</p>
        </div>
        <h2>Choose a specialty</h2>
        <div className="grid">
          {SPECIALTIES.map((s) => (
            <Link key={s.slug} href={'/library/' + s.slug} className="card">
              <div className="icon">{s.icon}</div>
              <div className="t">{s.name}</div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
  }
