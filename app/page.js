'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { SPECIALTIES, TYPES } from '@/lib/constants'

const DESC = {
  'neuro': 'Stroke, spinal cord injury, and neurological and mental health rehabilitation.',
  'paediatrics': 'Developmental, congenital and childhood conditions.',
  'womens-health': 'Antenatal, postnatal, pelvic floor and women-specific care.',
  'geriatrics': 'Mobility, falls prevention and healthy ageing.',
  'cardiopulmonary': 'Heart and lung conditions and cardiopulmonary rehabilitation.',
  'orthopaedic-sports': 'Musculoskeletal injuries, surgical recovery and sports performance.',
  'ergonomics': 'Workplace safety, posture and injury prevention.',
  'community-palliative': 'Community-based rehabilitation and comfort-focused palliative care.',
}

const CSS = `
html{scroll-behavior:smooth}
.lp-top{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px 16px;gap:8px}
.lp-brand{display:flex;align-items:center;gap:8px;font-weight:700;color:#115e59;font-size:.95rem}
.lp-brand img{height:36px;width:36px;object-fit:contain}
.lp-actions{display:flex;gap:6px}
.lp-btn{display:inline-block;padding:10px 16px;border-radius:10px;font-weight:600;font-size:.9rem;border:2px solid transparent}
.lp-btn.solid{background:#0f766e;color:#fff}
.lp-btn.ghost{color:#0f766e;border-color:#0f766e}
.lp-btn.white{background:#fff;color:#115e59}
.lp-btn.outline{color:#fff;border-color:rgba(255,255,255,.75)}
.lp-hero{background:radial-gradient(circle at 15% 15%,#14b8a6 0,transparent 45%),linear-gradient(135deg,#0f766e,#115e59);color:#fff;text-align:center;padding:48px 20px 90px}
.lp-hero img{height:96px;width:96px;object-fit:contain;background:#fff;border-radius:50%;padding:6px;margin-bottom:16px;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.lp-hero h1{font-size:1.9rem;line-height:1.2;margin-bottom:10px}
.lp-hero p{max-width:560px;margin:0 auto 22px;opacity:.95}
.lp-cta{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.lp-stats{max-width:900px;margin:-50px auto 0;padding:0 16px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.lp-stat{background:#fff;border-radius:14px;padding:16px 8px;text-align:center;box-shadow:0 8px 24px rgba(15,118,110,.18)}
.lp-stat b{display:block;font-size:1.7rem;color:#0f766e}
.lp-stat span{font-size:.78rem;color:#64748b}
.lp-sec{max-width:1000px;margin:0 auto;padding:46px 16px 0}
.lp-sec h2{font-size:1.5rem;color:#115e59;margin:0 0 8px}
.lp-sec .lead{color:#475569;max-width:720px}
.lp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-top:18px}
.lp-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:18px}
.lp-card .ic{width:48px;height:48px;border-radius:12px;background:#ccfbf1;display:flex;align-items:center;justify-content:center;font-size:1.6rem;margin-bottom:10px}
.lp-card h3{font-size:1rem;margin-bottom:4px;color:#0f172a}
.lp-card p{color:#64748b;font-size:.9rem}
.lp-num{width:36px;height:36px;border-radius:50%;background:#0f766e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;margin-bottom:10px}
.lp-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.lp-chip{background:#fff;border:1px solid #99f6e4;color:#115e59;border-radius:99px;padding:8px 14px;font-size:.9rem}
.lp-bandwrap{padding:0 16px}
.lp-band{max-width:968px;margin:48px auto 0;background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;border-radius:20px;padding:32px 20px;text-align:center}
.lp-band h2{font-size:1.4rem;margin-bottom:8px}
.lp-band p{opacity:.95;margin-bottom:18px}
.lp-foot{margin-top:48px;padding:24px 16px;text-align:center;color:#64748b;font-size:.85rem;border-top:1px solid #e2e8f0;background:#fff}
`

export default function Landing() {
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session))
  }, [])

  const physio = SPECIALTIES.filter((s) => s.group === 'physio')
  const basic = SPECIALTIES.filter((s) => s.group === 'basic')

  return (
    <>
      <style>{CSS}</style>

      <header className="lp-top">
        <div className="lp-brand">
          <img src="/logo.png" alt="FTH Gombe logo" />
          <span>FTH Gombe Physio eLibrary</span>
        </div>
        <div className="lp-actions">
          {signedIn ? (
            <Link href="/library" className="lp-btn solid">Open library</Link>
          ) : (
            <>
              <Link href="/login" className="lp-btn ghost">Log in</Link>
              <Link href="/login?mode=signup" className="lp-btn solid">Register</Link>
            </>
          )}
        </div>
      </header>

      <section className="lp-hero">
        <img src="/logo.png" alt="Federal Teaching Hospital Gombe" />
        <h1>Department of Physiotherapy<br />eLibrary</h1>
        <p>Federal Teaching Hospital, Gombe. Textbooks, journals, research, guidelines and presentations, organised by physiotherapy specialty.</p>
        <div className="lp-cta">
          {signedIn ? (
            <Link href="/library" className="lp-btn white">Open the library</Link>
          ) : (
            <>
              <Link href="/login?mode=signup" className="lp-btn white">Create an account</Link>
              <Link href="/login" className="lp-btn outline">Log in</Link>
            </>
          )}
          <a href="#about" className="lp-btn outline">Learn more</a>
        </div>
      </section>

      <div className="lp-stats">
        <div className="lp-stat"><b>{physio.length}</b><span>Specialties</span></div>
        <div className="lp-stat"><b>{TYPES.length}</b><span>Resource types</span></div>
        <div className="lp-stat"><b>24/7</b><span>Online access</span></div>
      </div>

      <section className="lp-sec" id="about">
        <h2>About the department</h2>
        <p className="lead">
          The Department of Physiotherapy at Federal Teaching Hospital, Gombe provides
          rehabilitation and movement-focused care across many patient groups and supports
          the training of physiotherapists. This eLibrary brings the department's learning
          materials together in one place, so staff, interns and students can find what
          they need quickly.
        </p>
      </section>

      <section className="lp-sec" id="specialties">
        <h2>Our specialties</h2>
        <p className="lead">Browse the library by area of practice.</p>
        <div className="lp-grid">
          {physio.map((s) => (
            <div className="lp-card" key={s.slug}>
              <div className="ic">{s.icon}</div>
              <h3>{s.name}</h3>
              <p>{DESC[s.slug]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-sec">
        <h2>Basic and medical sciences</h2>
        <p className="lead">Supporting subjects that every physiotherapist builds on.</p>
        <div className="lp-chips">
          {basic.map((s) => (
            <span className="lp-chip" key={s.slug}>{s.icon} {s.name}</span>
          ))}
        </div>
      </section>

      <section className="lp-sec">
        <h2>What you will find</h2>
        <p className="lead">Every subject has its own shelves for:</p>
        <div className="lp-chips">
          {TYPES.map((t) => (
            <span className="lp-chip" key={t.slug}>{t.icon} {t.name}</span>
          ))}
        </div>
      </section>

      <section className="lp-sec" id="how">
        <h2>How it works</h2>
        <div className="lp-grid">
          <div className="lp-card">
            <div className="lp-num">1</div>
            <h3>Register</h3>
            <p>Create a free account with your email and a password.</p>
          </div>
          <div className="lp-card">
            <div className="lp-num">2</div>
            <h3>Get approved</h3>
            <p>A department administrator approves your account.</p>
          </div>
          <div className="lp-card">
            <div className="lp-num">3</div>
            <h3>Browse and learn</h3>
            <p>Choose a subject, pick a resource type, and open what you need.</p>
          </div>
        </div>
      </section>

      <div className="lp-bandwrap">
        <div className="lp-band">
          <h2>Ready to start learning?</h2>
          <p>Join the Physiotherapy Department eLibrary today.</p>
          <div className="lp-cta">
            {signedIn ? (
              <Link href="/library" className="lp-btn white">Open the library</Link>
            ) : (
              <>
                <Link href="/login?mode=signup" className="lp-btn white">Register</Link>
                <Link href="/login" className="lp-btn outline">Log in</Link>
              </>
            )}
          </div>
        </div>
      </div>

      <footer className="lp-foot">
        Department of Physiotherapy · Federal Teaching Hospital, Gombe
      </footer>
    </>
  )
    }
