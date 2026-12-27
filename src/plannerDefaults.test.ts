import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_PLANNER_WIDGETS,
  formatMinutesRange,
  computeSunArcPoint,
  calculateReadingFinishDays,
  computeHourlyOccupancy,
  formatTimerMmSs,
  computeSleepStats,
} from './plannerDefaults'
import { extractSlicePayload, migrate, SLICE_KEYS } from './store'

describe('plannerDefaults', () => {
  it('provides rich default state for all video widgets', () => {
    const p = DEFAULT_PLANNER_WIDGETS()
    assert.ok(p.summitGoals.length >= 2)
    assert.ok(p.travelCards.length >= 2)
    assert.ok(p.gardenFlowers.length >= 5)
    assert.ok(p.timelineBlocks.length >= 4)
    assert.ok(p.dailyLists.length >= 2)
    assert.ok(p.chores.length >= 6)
    assert.ok(p.plants.length >= 3)
    assert.ok(p.birthdays.length >= 3)
    assert.ok(p.bookshelf.length >= 6)
    assert.ok(p.bookshelf[0].quote && p.bookshelf[0].quote.length > 0)
    assert.ok(p.piggy.target > 0)
    assert.ok(p.savingsJars.length >= 3)
    assert.ok(p.upcomingBills.length >= 3)
    assert.equal(p.focusTimer.mode, 'sprint')
    assert.ok(p.dailyBudget.limit > 0)
  })

  it('formats minute ranges cleanly across hour and midnight boundaries', () => {
    assert.equal(formatMinutesRange(8 * 60, 90), '08:00 - 09:30')
    assert.equal(formatMinutesRange(23 * 60 + 30, 60), '23:30 - 00:30')
    assert.equal(formatMinutesRange(10 * 60, 120), '10:00 - 12:00')
    assert.equal(formatTimerMmSs(1500), '25:00')
    assert.equal(formatTimerMmSs(65), '01:05')
  })

  it('computes sun-path arc curve coordinates, sleep stats, and hourly occupancy cleanly', () => {
    const morning = computeSunArcPoint(8 * 60)
    const noon = computeSunArcPoint(14 * 60 + 30)
    const night = computeSunArcPoint(21 * 60)
    assert.equal(morning.isDay, true)
    assert.equal(night.isDay, false)
    assert.ok(noon.yPct < morning.yPct && noon.yPct < night.yPct)
    assert.ok(noon.xPct > morning.xPct && night.xPct > noon.xPct)

    const sleepOk = computeSleepStats([7, 8, 7.5, 0])
    assert.equal(sleepOk.avgHours, 7.5)
    assert.equal(sleepOk.inGoal, true)
    const sleepLow = computeSleepStats([5, 6])
    assert.equal(sleepLow.avgHours, 5.5)
    assert.equal(sleepLow.inGoal, false)

    const pace = calculateReadingFinishDays(418, 258, 20)
    assert.equal(pace.remaining, 160)
    assert.equal(pace.daysLeft, 8)
    assert.equal(pace.pct, 62)

    const occ = computeHourlyOccupancy(
      [
        { id: 1, title: 'Deep Work', startMin: 10 * 60, durationMin: 90, color: '#8b5cf6', category: 'Work' },
        { id: 2, title: 'Lunch', startMin: 13 * 60, durationMin: 45, color: '#f59e0b', category: 'Life' },
      ],
      11 * 60
    )
    assert.equal(occ.plannedMinutes, 135)
    assert.equal(occ.completedMinutes, 60)
    assert.equal(occ.blockCount, 2)
    const h10 = occ.slots.find(s => s.hour === 10)
    const h11 = occ.slots.find(s => s.hour === 11)
    assert.equal(h10?.pct, 100)
    assert.equal(h11?.pct, 50)
  })

  it('sanitizes undefined and NaN values when extracting Firestore slices', () => {
    const state = migrate({
      planner: {
        ...DEFAULT_PLANNER_WIDGETS(),
        piggy: {
          ...DEFAULT_PLANNER_WIDGETS().piggy,
          saved: Number.NaN,
        },
        gardenFlowers: [
          {
            id: 99,
            day: 'امروز',
            kind: 'sakura',
            color: '#f472b6',
            note: undefined,
            minutes: 30,
            x: 50,
          },
        ],
      },
    })
    assert.ok(SLICE_KEYS.includes('planner'))
    const payload = extractSlicePayload(state, 'planner')
    assert.equal(payload.planner.piggy.saved, null)
    assert.equal('note' in payload.planner.gardenFlowers[0], false)
  })
})
