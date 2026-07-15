
export const dynamic = 'force-dynamic'
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()

    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    router.push('/today')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <p className="text-xs tracking-widest text-forest uppercase text-center mb-2">
          Money · Health · Time
        </p>
        <h1 className="font-serif text-3xl font-bold text-ink text-center mb-8">
          Trifecta
        </h1>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <h2 className="font-serif text-xl font-semibold">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </h2>

          <div>
            <label className="block text-sm text-ink/70 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm text-ink/70 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-sand rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-forest"
              placeholder="At least 6 characters"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-forest hover:bg-forest-dark text-white rounded-lg py-2 font-medium transition-colors disabled:opacity-50"
          >
            {loading ? 'Please wait…' : isSignUp ? 'Sign up' : 'Log in'}
          </button>

          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="w-full text-sm text-ink/60 hover:text-ink"
          >
            {isSignUp
              ? 'Already have an account? Log in'
              : "New here? Create an account"}
          </button>
        </form>
      </div>
    </div>
  )
}
