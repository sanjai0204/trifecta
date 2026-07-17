'use client'

export const dynamic = 'force-dynamic'
import { useState, useEffect } from 'react'
import NavBar from '@/components/NavBar'
import { createClient } from '@/lib/supabase-client'

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other']

export default function MoneyPage() {
  const [logs, setLogs] = useState([])
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  async function loadLogs() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    const { data } = await supabase
      .from('money_logs')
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

    await supabase.from('money_logs').insert({
      user_id: user.id,
      amount: parseFloat(amount),
      category,
      note: note || null,
    })

    setAmount('')
    setNote('')
    loadLogs()
  }

  async function handleDelete(id) {
    await supabase.from('money_logs').delete().eq('id', id)
    loadLogs()
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <div>
          <p className="text-xs tracking-widest text-forest uppercase mb-1">Money</p>
          <h2 className="font-serif text-3xl font-bold">Log an expense</h2>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-ink/70 mb-1">Amount</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm text-ink/70 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm text-ink/70 mb-1">Note (optional)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
              placeholder="e.g. Lunch with friends"
            />
          </div>
          <button
            type="submit"
            className="bg-forest hover:bg-forest-dark text-white rounded-lg px-5 py-2 font-medium transition-colors"
          >
            Log expense
          </button>
        </form>

        <div>
          <h3 className="font-serif text-xl font-semibold mb-3">Recent expenses</h3>
          {loading ? (
            <p className="text-ink/50 text-sm">Loading…</p>
          ) : logs.length === 0 ? (
            <p className="text-ink/50 text-sm">No expenses logged yet.</p>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log.id} className="card flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">
                      ${Number(log.amount).toFixed(2)}{' '}
                      <span className="text-ink/50 font-normal">· {log.category}</span>
                    </p>
                    {log.note && <p className="text-sm text-ink/60">{log.note}</p>}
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
