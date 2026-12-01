'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/useAuth'
import Navbar from '@/components/Navbar'
import { SPECIALTIES, TYPES } from '@/lib/constants'

export default function SpecialtyPage({ params }) {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const spec = SPECIALTIES.find((s) => s.slug === params.specialty)

  useEffect(() => {
    if (!loading && !user) router.replace('/')
  }, [loading, user, router])

  if (loading || !user) return <div className="container">Loading...</div>
  if (!spec) return <div className="container">Specialty not found.</div>

  return (
    <>
      <Navbar profile={profile} />
      <div className="container">
        <div className="crumbs"><Link href="/library">Home</Link> / {spec.name}</div>
        <div className="hero">
          <h1>{spec.icon} {spec.name}</h1>
          <p>Choose the kind of resource you want.</p>
        </div>
        <div className="grid">
          {TYPES.map((t) => (
            <Link key={t.slug} href={'/library/' + spec.slug + '/' + t.slug} className="card">
              <div className="icon">{t.icon}</div>
              <div className="t">{t.name}</div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
                     }
