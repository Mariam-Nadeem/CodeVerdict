import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyticsVerdictTotal, formatAnalyticsPercent, weightedAnalyticsAcceptance, weightedAnalyticsAverage } from '../src/pages/teacher/teacherAnalyticsModel.ts'

test('formats unit acceptance rates as percentages', () => {
  assert.equal(formatAnalyticsPercent(1), '100%')
  assert.equal(formatAnalyticsPercent(0.875), '87.5%')
})

test('weights assessment KPIs by evaluated result counts', () => {
  const items = [
    { acceptanceRate: 1, averageScore: 10, verdictCounts: [{ count: 2 }] },
    { acceptanceRate: 0, averageScore: 4, verdictCounts: [{ count: 1 }, { count: 1 }] },
  ]
  assert.equal(analyticsVerdictTotal(items[0]), 2)
  assert.equal(weightedAnalyticsAcceptance(items), 0.5)
  assert.equal(weightedAnalyticsAverage(items), 7)
})
