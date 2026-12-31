export type AnalyticsSummaryItem = { acceptanceRate: number; averageScore: number; verdictCounts: Array<{ count: number }> }

export function formatAnalyticsPercent(value: number) {
  const percent = value <= 1 ? value * 100 : value
  return `${percent.toFixed(percent % 1 ? 1 : 0)}%`
}

export function analyticsVerdictTotal(item: { verdictCounts: Array<{ count: number }> }) {
  return item.verdictCounts.reduce((sum, entry) => sum + entry.count, 0)
}

export function weightedAnalyticsAcceptance(items: AnalyticsSummaryItem[]) {
  const total = items.reduce((sum, item) => sum + analyticsVerdictTotal(item), 0)
  return total ? items.reduce((sum, item) => sum + item.acceptanceRate * analyticsVerdictTotal(item), 0) / total : 0
}

export function weightedAnalyticsAverage(items: AnalyticsSummaryItem[]) {
  const total = items.reduce((sum, item) => sum + analyticsVerdictTotal(item), 0)
  return total ? items.reduce((sum, item) => sum + item.averageScore * analyticsVerdictTotal(item), 0) / total : 0
}
