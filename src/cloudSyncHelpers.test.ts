import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildSliceCreate,
  buildSliceUpdate,
  buildUserProfileCreate,
  buildUserProfileUpdate,
  describeAuthError,
  describeFirestoreError,
  DEVICE_ID_RE,
  MAX_PAYLOAD_KEYS,
  MAX_REV,
  MAX_SCHEMA_VERSION,
  MAX_SLICE_BYTES,
  mergeOfflineSlicePayload,
  nextSliceRev,
  sanitizeDeviceId,
  utf8ByteLength,
  VALID_SLICE_KEYS,
} from './cloudSyncHelpers'
import { defaults, extractSlicePayload, SLICE_KEYS, VERSION } from './store'

const PROFILE_ALLOWED_CREATE_KEYS = new Set([
  'ownerId',
  'email',
  'displayName',
  'photoURL',
  'schemaVersion',
  'lastDevice',
  'createdAt',
  'updatedAt',
])
const PROFILE_REQUIRED_CREATE_KEYS = ['ownerId', 'schemaVersion', 'createdAt', 'updatedAt']
const PROFILE_ALLOWED_UPDATE_KEYS = new Set([
  'email',
  'displayName',
  'photoURL',
  'schemaVersion',
  'lastDevice',
  'updatedAt',
])

const SLICE_REQUIRED_CREATE_KEYS = ['ownerId', 'sliceKey', 'payload', 'rev', 'deviceId', 'updatedAt']
const SLICE_ALLOWED_UPDATE_KEYS = new Set(['payload', 'rev', 'deviceId', 'updatedAt'])

test('user profile create payload satisfies firestore.rules contract', () => {
  const doc = buildUserProfileCreate(
    {
      uid: 'uid_abc_123',
      email: 'roya@example.com',
      displayName: 'x'.repeat(200),
      photoURL: 'https://example.com/' + 'a'.repeat(1200),
      schemaVersion: VERSION,
      lastDevice: 'desktop',
    },
    'SERVER_TS'
  )

  for (const k of PROFILE_REQUIRED_CREATE_KEYS) {
    assert.ok(k in doc, `missing required key: ${k}`)
  }
  for (const k of Object.keys(doc)) {
    assert.ok(PROFILE_ALLOWED_CREATE_KEYS.has(k), `unexpected key: ${k}`)
  }
  assert.equal(Number.isInteger(doc.schemaVersion), true)
  assert.ok(doc.schemaVersion >= 1 && doc.schemaVersion <= MAX_SCHEMA_VERSION)
  assert.ok(doc.displayName.length <= 120)
  assert.ok(doc.photoURL.length <= 1000)
  assert.ok(doc.email.length <= 254)
  assert.ok(doc.lastDevice.length <= 120)
  assert.equal(doc.createdAt, 'SERVER_TS')
  assert.equal(doc.updatedAt, 'SERVER_TS')
})

test('user profile update payload only touches allowed diff keys', () => {
  const doc = buildUserProfileUpdate(
    {
      email: 'roya@example.com',
      displayName: 'رویا',
      photoURL: '',
      schemaVersion: VERSION,
      lastDevice: 'tablet',
    },
    'SERVER_TS'
  )
  for (const k of Object.keys(doc)) {
    assert.ok(PROFILE_ALLOWED_UPDATE_KEYS.has(k), `disallowed update key: ${k}`)
  }
  assert.equal('ownerId' in doc, false)
  assert.equal('createdAt' in doc, false)
  assert.equal(Number.isInteger(doc.schemaVersion), true)
})

test('slice create/update payloads match firestore.rules exactly for all default slices', () => {
  const state = defaults()
  assert.deepEqual([...SLICE_KEYS], [...VALID_SLICE_KEYS])

  for (const sk of SLICE_KEYS) {
    const payload = extractSlicePayload(state, sk)
    assert.equal(typeof payload, 'object')
    assert.equal(Array.isArray(payload), false)
    assert.ok(Object.keys(payload).length <= MAX_PAYLOAD_KEYS, `${sk} exceeds key limit`)

    const json = JSON.stringify(payload)
    assert.ok(utf8ByteLength(json) <= MAX_SLICE_BYTES, `${sk} exceeds UTF-8 byte limit`)

    const created = buildSliceCreate(
      { uid: 'user_123', sliceKey: sk, payload, rev: 1, deviceId: 'dev_bad$chars!' },
      'SERVER_TS'
    )
    assert.deepEqual(Object.keys(created).sort(), [...SLICE_REQUIRED_CREATE_KEYS].sort())
    assert.equal('createdAt' in created, false, 'createdAt is forbidden on slices create')
    assert.equal(created.ownerId, 'user_123')
    assert.equal(created.sliceKey, sk)
    assert.equal(Number.isInteger(created.rev), true)
    assert.ok(created.rev >= 1 && created.rev <= MAX_REV)
    assert.match(created.deviceId, DEVICE_ID_RE)
    assert.ok(created.deviceId.length >= 1 && created.deviceId.length <= 128)

    const updated = buildSliceUpdate(
      { payload, rev: created.rev + 1, deviceId: created.deviceId },
      'SERVER_TS'
    )
    for (const k of Object.keys(updated)) {
      assert.ok(SLICE_ALLOWED_UPDATE_KEYS.has(k), `disallowed slice update key: ${k}`)
    }
    assert.equal(updated.rev, 2)
  }
})

test('sanitizeDeviceId and nextSliceRev handle edge inputs safely', () => {
  assert.match(sanitizeDeviceId('abc/../../$%'), DEVICE_ID_RE)
  assert.equal(sanitizeDeviceId(''), 'dev_lunar')
  assert.equal(sanitizeDeviceId('a'.repeat(200)).length, 120)
  assert.equal(nextSliceRev(undefined, undefined), 1)
  assert.equal(nextSliceRev(4, 2), 5)
  assert.equal(nextSliceRev(2, 7), 8)
  assert.equal(nextSliceRev(MAX_REV, MAX_REV), MAX_REV)
})

test('utf8ByteLength accounts for multi-byte Persian text', () => {
  const faText = 'سلام رویا جان'
  assert.ok(utf8ByteLength(faText) > faText.length)
})

test('auth and firestore error formatters return clear Persian guidance', () => {
  assert.equal(describeAuthError('auth/popup-closed-by-user').silent, true)
  assert.equal(describeAuthError('auth/cancelled-popup-request').silent, true)

  const unauth = describeAuthError('auth/unauthorized-domain', 'example.com')
  assert.equal(unauth.silent, false)
  assert.ok(unauth.message.includes('example.com'))

  const blocked = describeAuthError('auth/popup-blocked')
  assert.ok(blocked.message.includes('Pop-up'))

  const unknown = describeAuthError('auth/internal-error')
  assert.ok(unknown.message.includes('auth/internal-error'))

  assert.ok(describeFirestoreError(new Error('Missing or insufficient permissions')).includes('رد شد'))
  assert.ok(describeFirestoreError(new Error('the client is offline')).includes('اینترنت'))
})

test('mergeOfflineSlicePayload preserves offline additions without losing remote items', () => {
  const local = {
    fin: [{ id: 200, amount: 500000, cat: 'کلینیک زیبایی', note: 'آفلاین' }],
    finCats: ['خوراک', 'کلینیک زیبایی'],
    budgets: { 'کلینیک زیبایی': 4000000 },
    installments: [{ id: 10, title: 'وام', amount: 2000000, totalCount: 12, paidCount: 3 }],
  }
  const remote = {
    fin: [{ id: 100, amount: 150000, cat: 'خوراک', note: 'آنلاین قبلی' }],
    finCats: ['خوراک', 'حمل‌ونقل'],
    budgets: { خوراک: 3000000 },
    installments: [],
  }
  const merged = mergeOfflineSlicePayload(local, remote)
  assert.equal(merged.fin.length, 2)
  assert.equal(merged.fin[0].id, 200)
  assert.equal(merged.fin[1].id, 100)
  assert.deepEqual(merged.finCats, ['خوراک', 'کلینیک زیبایی', 'حمل‌ونقل'])
  assert.equal(merged.budgets['کلینیک زیبایی'], 4000000)
  assert.equal(merged.budgets['خوراک'], 3000000)
  assert.equal(merged.installments.length, 1)
})
