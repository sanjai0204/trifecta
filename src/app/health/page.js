export const dynamic = 'force-dynamic'
'use client'

import { useState, useEffect } from 'react'
import NavBar from '@/components/NavBar'
import { createClient } from '@/lib/supabase-client'

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export default function HealthPage() {
  const [logs, setLogs] = useState([])
  const [sleepHours, setSleepHours] = useState('')
  const [steps, setSteps] = useState('')
  const [mood, setMood] = useState(3)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  async function loadLogs() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    const { data } = await supabase
      .from('health_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('logged_date', { ascending: false })
      .limit(14)
    setLogs(data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadLogs()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // upsert: if today's entry already exists, update it instead of erroring
    await supabase.from('health_logs').upsert(
      {
        user_id: user.id,
        sleep_hours: parseFloat(sleepHours) || null,
        steps: parseInt(steps) || null,
        mood: parseInt(mood),
        logged_date: todayStr(),
      },
      { onConflict: 'user_id,logged_date' }
    )

    setSleepHours('')
    setSteps('')
    setMood(3)
    loadLogs()
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <div>
          <p className="text-xs tracking-widest text-forest uppercase mb-1">Health</p>
          <h2 className="font-serif text-3xl font-bold">Log today</h2>
          <p className="text-ink/60 text-sm mt-1">
            One entry per day — logging again today will update your existing entry.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-ink/70 mb-1">Sleep (hours)</label>
              <input
                type="number"
                step="0.1"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
                placeholder="7.5"
              />
            </div>
            <div>
              <label className="block text-sm text-ink/70 mb-1">Steps</label>
              <input
                type="number"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
                placeholder="8000"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-ink/70 mb-1">Mood today</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setMood(n)}
                  className={`w-10 h-10 rounded-full border font-medium ${
                    mood === n
                      ? 'bg-forest text-white border-forest'
                      : 'border-sand text-ink/60 hover:bg-sand'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <button
            type="submit"
            className="bg-forest hover:bg-forest-dark text-white rounded-lg px-5 py-2 font-medium transition-colors"
          >
            Save today's entry
          </button>
        </form>

        <div>
          <h3 className="font-serif text-xl font-semibold mb-3">Last 14 days</h3>
          {loading ? (
            <p className="text-ink/50 text-sm">Loading…</p>
          ) : logs.length === 0 ? (
            <p className="text-ink/50 text-sm">No health entries yet.</p>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log.id} className="card py-3">
                  <p className="text-xs text-ink/40 mb-1">{log.logged_date}</p>
                  <p className="text-sm">
                    😴 {log.sleep_hours ?? '—'}h &nbsp;·&nbsp; 👟 {log.steps ?? '—'} steps &nbsp;·&nbsp;
                    mood {log.mood ?? '—'}/5
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
