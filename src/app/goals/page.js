'use client'

export const dynamic = 'force-dynamic'

import NavBar from '@/components/NavBar'

export default function GoalsPage() {
  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <p className="text-xs tracking-widest text-forest uppercase mb-1">Goals</p>
        <h2 className="font-serif text-3xl font-bold mb-4">Coming soon</h2>
        <div className="card">
          <p className="text-ink/70">
            This is a placeholder for now — goal-setting (e.g. "save $500 this month" or
            "average 7+ hours of sleep") is a great v2 feature once the core logging habit
            is validated with real users.
          </p>
        </div>
      </main>
    </div>
  )
}
