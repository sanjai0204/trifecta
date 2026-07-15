export const dynamic = 'force-dynamic'
'use client'

import { useState, useEffect } from 'react'
import NavBar from '@/components/NavBar'
import { createClient } from '@/lib/supabase-client'

export default function HistoryPage() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      const [{ data: money }, { data: health }, { data: time }] = await Promise.all([
        supabase.from('money_logs').select('*').eq('user_id', user.id),
        supabase.from('health_logs').select('*').eq('user_id', user.id),
        supabase.from('time_logs').select('*').eq('user_id', user.id),
      ])

      // Combine all three into one feed, tagged by type, sorted by date
      const combined = [
        ...(money || []).map((m) => ({
          type: 'Money',
          date: m.logged_date,
          summary: `$${Number(m.amount).toFixed(2)} · ${m.category}`,
        })),
        ...(health || []).map((h) => ({
          type: 'Health',
          date: h.logged_date,
          summary: `Sleep ${h.sleep_hours ?? '—'}h · ${h.steps ?? '—'} steps · mood ${h.mood ?? '—'}/5`,
        })),
        ...(time || []).map((t) => ({
          type: 'Time',
          date: t.logged_date,
          summary: `${t.task_name} · ${t.duration_minutes} min`,
        })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date))

      setEntries(combined)
      setLoading(false)
    }
    load()
  }, [])

  const badgeColor = {
    Money: 'bg-amber-100 text-amber-800',
    Health: 'bg-rose-100 text-rose-800',
    Time: 'bg-blue-100 text-blue-800',
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <div>
          <p className="text-xs tracking-widest text-forest uppercase mb-1">History</p>
          <h2 className="font-serif text-3xl font-bold">All activity</h2>
        </div>

        {loading ? (
          <p className="text-ink/50 text-sm">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-ink/50 text-sm">Nothing logged yet.</p>
        ) : (
          <div className="space-y-2">
            {entries.map((entry, i) => (
              <div key={i} className="card flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full ${badgeColor[entry.type]}`}
                  >
                    {entry.type}
                  </span>
                  <p className="text-sm">{entry.summary}</p>
                </div>
                <p className="text-xs text-ink/40">{entry.date}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
