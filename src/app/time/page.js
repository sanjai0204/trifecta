'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import NavBar from '@/components/NavBar'
import { createClient } from '@/lib/supabase-client'

export default function TimePage() {
  const [logs, setLogs] = useState([])
  const [taskName, setTaskName] = useState('')
  const [duration, setDuration] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  async function loadLogs() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    const { data } = await supabase
      .from('time_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('logged_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(50)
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

    await supabase.from('time_logs').insert({
      user_id: user.id,
      task_name: taskName,
      duration_minutes: parseInt(duration),
    })

    setTaskName('')
    setDuration('')
    loadLogs()
  }

  async function handleDelete(id) {
    await supabase.from('time_logs').delete().eq('id', id)
    loadLogs()
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <div>
          <p className="text-xs tracking-widest text-forest uppercase mb-1">Time</p>
          <h2 className="font-serif text-3xl font-bold">Log a focus session</h2>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-ink/70 mb-1">What did you focus on?</label>
              <input
                type="text"
                required
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
                placeholder="e.g. Writing report"
              />
            </div>
            <div>
              <label className="block text-sm text-ink/70 mb-1">Duration (minutes)</label>
              <input
                type="number"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
                placeholder="45"
              />
            </div>
          </div>
          <button
            type="submit"
            className="bg-forest hover:bg-forest-dark text-white rounded-lg px-5 py-2 font-medium transition-colors"
          >
            Log session
          </button>
        </form>

        <div>
          <h3 className="font-serif text-xl font-semibold mb-3">Recent sessions</h3>
          {loading ? (
            <p className="text-ink/50 text-sm">Loading…</p>
          ) : logs.length === 0 ? (
            <p className="text-ink/50 text-sm">No focus sessions logged yet.</p>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log.id} className="card flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">
                      {log.task_name}{' '}
                      <span className="text-ink/50 font-normal">· {log.duration_minutes} min</span>
                    </p>
                    <p className="text-xs text-ink/40">{log.logged_date}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(log.id)}
                    className="text-sm text-ink/40 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
