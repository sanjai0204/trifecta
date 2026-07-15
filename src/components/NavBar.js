'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'

const tabs = [
  { href: '/today', label: 'Today' },
  { href: '/money', label: 'Money' },
  { href: '/health', label: 'Health' },
  { href: '/time', label: 'Time' },
  { href: '/goals', label: 'Goals' },
  { href: '/history', label: 'History' },
  { href: '/settings', label: 'Settings' },
]

export default function NavBar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="border-b border-sand">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs tracking-widest text-forest uppercase">Money · Health · Time</p>
          <h1 className="font-serif text-2xl font-bold text-ink">Trifecta</h1>
        </div>

        <nav className="flex items-center gap-1 flex-wrap">
          {tabs.map((tab) => {
            const active = pathname === tab.href
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  active
                    ? 'bg-ink text-white'
                    : 'text-ink/70 hover:bg-sand'
                }`}
              >
                {tab.label}
              </Link>
            )
          })}
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-full text-sm font-medium text-ink/50 hover:bg-sand"
          >
            Log out
          </button>
        </nav>
      </div>
    </header>
  )
}
