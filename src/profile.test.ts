import test from 'node:test'
import assert from 'node:assert/strict'
import { ROYA_PROFILE_DEFAULT, LIFE_AREAS, GOAL_STATUS_LABELS, ROYA_TASK_CATS, buildProfilePromptSummary } from './profile'
import { migrate, defaults, VERSION } from './store'

test('Roya Master Profile has 12 life areas and 5 distinct goal statuses', () => {
  assert.equal(LIFE_AREAS.length, 12)
  assert.deepEqual(Object.keys(GOAL_STATUS_LABELS), ['current', 'completed', 'paused', 'future', 'needs_confirmation'])
  assert.ok(ROYA_TASK_CATS.includes('بالینی'))
  assert.ok(ROYA_TASK_CATS.includes('مهاجرت و زبان'))
  assert.ok(ROYA_TASK_CATS.includes('زیبایی'))
})

test('ROYA_PROFILE_DEFAULT keeps uncertain/dynamic facts flagged as needs_confirmation or dynamic flags', () => {
  const p = ROYA_PROFILE_DEFAULT()
  assert.equal(p.identity.ageNeedsConfirm, true)
  assert.equal(p.identity.compulsoryNeedsConfirm, true)
  assert.equal(p.identity.commitmentNeedsConfirm, true)
  const oman = p.migration.routes.find(r => r.id === 'oman-gp')
  assert.equal(oman?.status, 'needs_confirmation')
  const scoping = p.research.scopingIdea
  assert.equal(scoping.status, 'paused')
  assert.equal(p.aesthetic.financialScenarios.every(s => s.status === 'needs_confirmation'), true)
  assert.equal(p.aesthetic.brandTitle, 'کتابخانه آموزش تزریق زیبایی')
  assert.ok(p.identity.lumiAcademyUrl.includes('lumi-academy'))
})

test('defaults exclude The Ordinary skincare products and set Roya skincare/goals/habits', () => {
  const d = defaults()
  assert.equal(d.v, VERSION)
  assert.ok(d.products.length >= 10)
  assert.equal(d.products.some((p: any) => /the ordinary/i.test(p.name) && !/غیر از/.test(p.note || '')), false)
  assert.ok(d.goals.length >= 4)
  assert.ok(d.habits.length >= 4)
  const summary = buildProfilePromptSummary(d)
  assert.ok(summary.includes('The Ordinary'))
  assert.ok(summary.includes('رویا'))
})

test('migrate preserves pre-existing legacy user data non-destructively', () => {
  const legacy = {
    xp: 420,
    coins: 95,
    tasks: [{ id: 1, title: 'شیفت اورژانس', date: '2026-01-01', done: false }],
    goals: [{ id: 99, title: 'هدف قدیمی من', cat: 'شخصی', steps: [] }],
    products: [{ id: 77, name: 'کرم شخصی قبلی', exp: '', note: '' }],
    habits: [{ id: 55, title: 'عادت قدیمی', emoji: '⭐', log: {} }],
    settings: { theme: 'rose', layout: 'room' },
  }
  const migrated = migrate(legacy)
  assert.equal(migrated.v, VERSION)
  assert.equal(migrated.xp, 420)
  assert.equal(migrated.tasks[0].title, 'شیفت اورژانس')
  assert.equal(migrated.goals.length, 1)
  assert.equal(migrated.goals[0].title, 'هدف قدیمی من')
  assert.equal(migrated.products[0].name, 'کرم شخصی قبلی')
  assert.equal(migrated.habits[0].title, 'عادت قدیمی')
  assert.equal(migrated.settings.theme, 'rose')
  assert.equal(migrated.settings.layout, 'room')
  // Roya profile substructure is deeply merged without overwriting legacy arrays
  assert.equal(migrated.roya.migration.targetYear, 2028)
  assert.equal(migrated.roya.medical.topics.length, 11)
})
