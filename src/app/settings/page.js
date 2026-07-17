'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import NavBar from '@/components/NavBar'
import { createClient } from '@/lib/supabase-client'

export default function SettingsPage() {
  const [budget, setBudget] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const supabase = createClient()

  async function loadSettings() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    setEmail(user.email)

    const { data } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (data) setBudget(data.monthly_budget)
    setLoading(false)
  }

  useEffect(() => {
    loadSettings()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    await supabase.from('user_settings').upsert(
      {
        user_id: user.id,
        monthly_budget: parseFloat(budget) || 0,
      },
      { onConflict: 'user_id' }
    )

    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-2xl mx-auto px-6 py-10 space-y-8">
        <div>
          <p className="text-xs tracking-widest text-forest uppercase mb-1">Settings</p>
          <h2 className="font-serif text-3xl font-bold">Your account</h2>
        </div>

        <div className="card">
          <p className="text-sm text-ink/60 mb-1">Logged in as</p>
          <p className="font-medium">{email}</p>
        </div>

        {loading ? (
          <p className="text-ink/50 text-sm">Loading…</p>
        ) : (
          <form onSubmit={handleSubmit} className="card space-y-4">
            <h3 className="font-serif text-lg font-semibold">Monthly budget</h3>
            <p className="text-sm text-ink/60">
              Used to calculate "Budget Left" and your Trifecta Score on the Today page.
            </p>
            <div>
              <label className="block text-sm text-ink/70 mb-1">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
                placeholder="2000"
              />
            </div>
            <button
              type="submit"
              className="bg-forest hover:bg-forest-dark text-white rounded-lg px-5 py-2 font-medium transition-colors"
            >
              {saved ? 'Saved ✓' : 'Save budget'}
            </button>
          </form>
        )}
      </main>
    </div>
  )
}
