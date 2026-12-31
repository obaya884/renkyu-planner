import { expect, test } from 'vitest'
import { parseStored } from './stored'

// 公開したあとは、この 2 つの文字列を書き換えない。読めなくなる変更は、版を上げて移す（D-17）
const FULL = JSON.stringify({ version: 1, settings: { workMinutes: 465, grantDay: '05-01', grantYears: { '2026-05-01': { grantDays: 14, entitlementMinutes: 8370 } }, companyHolidays: [{ kind: 'yearly', start: '12-30', end: '01-03', name: '年末年始' }, { kind: 'once', start: '2027-08-12', end: '2027-08-13' }], leaveTypes: [{ id: 'paid', name: '有休', days: 0, usable: null, grantDay: null, together: false }, { id: 'summer', name: '夏季休暇', days: 3, usable: { start: '07-01', end: '09-30' }, grantDay: '04-01', together: true }], weekStart: 'sunday' }, entries: [{ id: 'e1', date: '2026-12-28', leaveTypeId: 'paid', amount: { unit: 'day' }, title: '年末年始' }, { id: 'e2', date: '2027-02-12', leaveTypeId: 'paid', amount: { unit: 'half' }, title: '' }, { id: 'e3', date: '2027-03-05', leaveTypeId: 'paid', amount: { unit: 'minutes', minutes: 120 }, title: '通院' }, { id: 'e4', date: '2027-08-16', leaveTypeId: 'summer', amount: { unit: 'day' }, title: '' }] })

// あとから足した項目（together、weekStart、休暇の種類の grantDay、会社の休日の name）が無く、やめた項目（done）がある記録
const EARLY = JSON.stringify({ version: 1, settings: { workMinutes: 480, grantDay: null, grantYears: {}, companyHolidays: [{ kind: 'yearly', start: '12-30', end: '01-03' }], leaveTypes: [{ id: 'paid', name: '有休', days: 0, usable: null }, { id: 'summer', name: '夏季休暇', days: 3, usable: null }] }, entries: [{ id: 'a', date: '2026-11-20', leaveTypeId: 'paid', amount: { unit: 'day' }, title: '', done: true }] })

test('N-02・D-17: 版 1 の、全部の項目が入った記録を、そのまま読める', () => {
  const r = parseStored(FULL)
  expect(r.ok).toBe(true)
  if (r.ok) expect(JSON.stringify(r.value)).toBe(FULL)
})

test('N-02・D-17: あとから足した項目が無い版 1 の記録は、初めの値で読む', () => {
  const r = parseStored(EARLY)
  expect(r.ok).toBe(true)
  if (!r.ok) return
  expect(r.value.settings.weekStart).toBe('monday')
  expect(r.value.settings.leaveTypes[1]).toEqual({ id: 'summer', name: '夏季休暇', days: 3, usable: null, grantDay: null, together: false })
  expect(r.value.entries).toEqual([{ id: 'a', date: '2026-11-20', leaveTypeId: 'paid', amount: { unit: 'day' }, title: '' }])
})
