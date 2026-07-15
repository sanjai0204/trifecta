import { createClient } from '@/lib/supabase-server'
import NavBar from '@/components/NavBar'
import { calculateTrifectaScore, getNudges } from '@/lib/trifecta-score'

// Helper: format a JS Date as YYYY-MM-DD (matches Postgres `date` columns)
function toDateString(date) {
  return date.toISOString().split('T')[0]
}

// Helper: count consecutive days (ending today) where the user logged
// at least one entry in ALL THREE categories.
function calculateStreak(moneyDates, healthDates, timeDates) {
  let streak = 0
  let cursor = new Date()

  while (true) {
    const dateStr = toDateString(cursor)
    const loggedAll =
      moneyDates.has(dateStr) && healthDates.has(dateStr) && timeDates.has(dateStr)
    if (!loggedAll) break
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export default async function TodayPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const today = toDateString(new Date())
  const monthStart = toDateString(new Date(new Date().getFullYear(), new Date().getMonth(), 1))

  // Fetch everything we need in parallel
  const [
    { data: settings },
    { data: monthMoneyLogs },
    { data: recentHealthLogs },
    { data: todayTimeLogs },
    { data: allMoneyDates },
    { data: allHealthDates },
    { data: allTimeDates },
  ] = await Promise.all([
    supabase.from('user_settings').select('*').eq('user_id', user.id).maybeSingle(),
    supabase.from('money_logs').select('*').eq('user_id', user.id).gte('logged_date', monthStart),
    supabase
      .from('health_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('logged_date', { ascending: false })
      .limit(7),
    supabase.from('time_logs').select('*').eq('user_id', user.id).eq('logged_date', today),
    supabase.from('money_logs').select('logged_date').eq('user_id', user.id),
    supabase.from('health_logs').select('logged_date').eq('user_id', user.id),
    supabase.from('time_logs').select('logged_date').eq('user_id', user.id),
  ])

  const monthlyBudget = settings?.monthly_budget || 0
  const budgetSpent = (monthMoneyLogs || []).reduce((sum, log) => sum + Number(log.amount), 0)
  const budgetLeft = monthlyBudget - budgetSpent

  const avgSleepHours =
    recentHealthLogs && recentHealthLogs.length > 0
      ? recentHealthLogs.reduce((sum, log) => sum + (Number(log.sleep_hours) || 0), 0) /
        recentHealthLogs.length
      : 0
  const avgMood =
    recentHealthLogs && recentHealthLogs.length > 0
      ? recentHealthLogs.reduce((sum, log) => sum + (log.mood || 0), 0) / recentHealthLogs.length
      : 0

  const focusMinutesToday = (todayTimeLogs || []).reduce(
    (sum, log) => sum + log.duration_minutes,
    0
  )

  const score = calculateTrifectaScore({
    budgetTotal: monthlyBudget,
    budgetSpent,
    avgSleepHours,
    avgMood,
    focusMinutesToday,
  })

  const moneyDateSet = new Set((allMoneyDates || []).map((d) => d.logged_date))
  const healthDateSet = new Set((allHealthDates || []).map((d) => d.logged_date))
  const timeDateSet = new Set((allTimeDates || []).map((d) => d.logged_date))
  const streak = calculateStreak(moneyDateSet, healthDateSet, timeDateSet)

  const hasAnyData =
    moneyDateSet.size > 0 || healthDateSet.size > 0 || timeDateSet.size > 0

  const nudges = getNudges({
    recentSpending: budgetSpent,
    avgSpending: monthlyBudget > 0 ? monthlyBudget / 30 : 0,
    recentSleepHours: (recentHealthLogs || []).slice(0, 2).map((l) => Number(l.sleep_hours) || 0),
  })

  return (
    <div>
      <NavBar />
      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Hero */}
        <div className="card mb-8">
          <p className="text-xs tracking-widest text-forest uppercase mb-2">Welcome back</p>
          <h2 className="font-serif text-3xl font-bold mb-2">
            Keep money, health, and time in step.
          </h2>
          <p className="text-ink/70 max-w-xl">
            Trifecta tracks your spending, movement, and focus in one place, then quietly
            flags what needs attention today — nothing more, nothing less.
          </p>
        </div>

        {/* Empty state for brand-new users */}
        {!hasAnyData && (
          <div className="card mb-8 bg-forest/5 border-forest/20">
            <p className="font-serif text-lg font-semibold mb-1">You haven't logged anything yet</p>
            <p className="text-ink/70 text-sm">
              Head to the Money, Health, or Time tabs to log your first entry — your score and
              streak will show up here once you do.
            </p>
          </div>
        )}

        {/* Nudges */}
        {nudges.length > 0 && (
          <div className="mb-8 space-y-2">
            {nudges.map((nudge, i) => (
              <div key={i} className="card border-amber-300 bg-amber-50">
                <p className="text-sm text-amber-900">{nudge.message}</p>
              </div>
            ))}
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card">
            <p className="text-xs tracking-widest text-ink/50 uppercase mb-2">Trifecta Score</p>
            <p className="font-serif text-3xl font-bold text-forest">{score}</p>
          </div>
          <div className="card">
            <p className="text-xs tracking-widest text-ink/50 uppercase mb-2">Streak</p>
            <p className="font-serif text-3xl font-bold">
              {streak} <span className="text-base font-sans font-normal text-ink/50">days</span>
            </p>
          </div>
          <div className="card">
            <p className="text-xs tracking-widest text-ink/50 uppercase mb-2">Budget Left</p>
            <p className="font-serif text-3xl font-bold">
              ${budgetLeft.toFixed(0)}
            </p>
          </div>
          <div className="card">
            <p className="text-xs tracking-widest text-ink/50 uppercase mb-2">Focus Today</p>
            <p className="font-serif text-3xl font-bold">
              {focusMinutesToday} <span className="text-base font-sans font-normal text-ink/50">min</span>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
