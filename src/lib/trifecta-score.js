// ============================================================
// TRIFECTA SCORE — starter formula
// Combines three sub-scores (money, health, time), each worth up to
// ~33 points, into one 0-100 score. Tune the weights/thresholds here
// as you learn what feels fair and motivating to real users.
// ============================================================

export function calculateTrifectaScore({
  budgetTotal,
  budgetSpent,
  avgSleepHours,
  avgMood,
  focusMinutesToday,
  focusGoalMinutes = 120, // default daily focus goal: 2 hours
}) {
  // --- Money sub-score (0-33) ---
  // Full points if under budget; scales down the more over-budget you are.
  let moneyScore = 33
  if (budgetTotal > 0) {
    const spentRatio = budgetSpent / budgetTotal
    if (spentRatio <= 1) {
      moneyScore = 33
    } else {
      // Lose points proportionally to how far over budget, floor at 0
      const overBy = spentRatio - 1
      moneyScore = Math.max(0, 33 - overBy * 66)
    }
  }

  // --- Health sub-score (0-34) ---
  // Based on average sleep (ideal ~7-8 hrs) and mood (1-5 scale)
  let sleepScore = 0
  if (avgSleepHours >= 7 && avgSleepHours <= 9) {
    sleepScore = 17
  } else if (avgSleepHours > 0) {
    // Partial credit, penalized for distance from the 7-9hr ideal range
    const distance = avgSleepHours < 7 ? 7 - avgSleepHours : avgSleepHours - 9
    sleepScore = Math.max(0, 17 - distance * 4)
  }
  const moodScore = avgMood ? (avgMood / 5) * 17 : 0
  const healthScore = sleepScore + moodScore

  // --- Time sub-score (0-33) ---
  // Based on today's focus minutes vs. the user's goal
  const timeScore = Math.min(33, (focusMinutesToday / focusGoalMinutes) * 33)

  const total = Math.round(moneyScore + healthScore + timeScore)
  return Math.max(0, Math.min(100, total))
}

// ============================================================
// NUDGE RULES — simple rule-based checks (no AI needed for MVP)
// Returns an array of nudge messages that apply right now.
// ============================================================

export function getNudges({ recentSpending, avgSpending, recentSleepHours }) {
  const nudges = []

  // Rule: spending 20%+ above average AND sleep under 6hrs recently
  if (
    avgSpending > 0 &&
    recentSpending > avgSpending * 1.2 &&
    recentSleepHours.length > 0 &&
    recentSleepHours.every((h) => h < 6)
  ) {
    nudges.push({
      type: 'warning',
      message:
        "Spending is up and sleep has been low the past couple days — these two often move together. Worth a quieter evening?",
    })
  }

  return nudges
}
