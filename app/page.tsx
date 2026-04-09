'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LandingNav } from '@/components/landing/LandingNav'
import { HeroSection } from '@/components/landing/HeroSection'
import { FeatureCard } from '@/components/landing/FeatureCard'
import { useWindowSize } from '@/hooks/useWindowSize'

const FEATURES = [
  {
    icon: '✦',
    title: 'AI Visibility Score',
    desc: 'See exactly where your brand ranks in AI-generated search results across top keywords.',
  },
  {
    icon: '⊞',
    title: 'GEO Site Audit',
    desc: 'Score your site across 6 GEO dimensions: structure, authority, extractability, freshness, definitions, and FAQ.',
  },
  {
    icon: '◈',
    title: 'Strategy & Roadmap',
    desc: 'Get a prioritized action plan with immediate wins, content strategy, and technical fixes.',
  },
]

export default function LandingPage() {
  const router = useRouter()
  const { width } = useWindowSize()
  const isMobile = width < 640

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) router.replace('/dashboard')
    })
  }, [router])

  async function handleSignIn() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col font-outfit">
      <LandingNav isMobile={isMobile} onSignIn={handleSignIn} />
      <HeroSection isMobile={isMobile} onSignIn={handleSignIn} />

      {/* Features */}
      <section
        className="max-w-[900px] mx-auto w-full"
        style={{ padding: isMobile ? '0 16px 60px' : '0 24px 80px' }}
      >
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(240px, 1fr))' }}
        >
          {FEATURES.map((f, i) => (
            <FeatureCard
              key={i}
              icon={f.icon}
              title={f.title}
              description={f.desc}
              isMobile={isMobile}
              animationDelay={0.1 * i}
            />
          ))}
        </div>
      </section>

      <footer
        className="mt-auto border-t border-border-subtle text-center text-xs text-text-disabled"
        style={{ padding: isMobile ? '16px 20px' : '20px 40px' }}
      >
        GEO Audit — AI Visibility Tracker
      </footer>
    </div>
  )
}
