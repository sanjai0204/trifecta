// This file creates a connection to Supabase that runs in the BROWSER
// (used in components marked "use client" — things like forms and buttons
// that need to react to user clicks).

import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}
