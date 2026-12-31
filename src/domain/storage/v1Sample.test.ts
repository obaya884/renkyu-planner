import { expect, test } from 'vitest'
import { parseStored } from './stored'

// 公開したあとは、この 2 つの文字列を書き換えない。読めなくなる変更は、版を上げて移す（D-17）
// FULL は、実際に保存される値の形を入れてある: UUID の id、使える日数を計算に任せる年（null）、0.5 刻みの日数
const FULL = JSON.stringify({ version: 1, settings: { workMinutes: 465, grantDay: '05-01', grantYears: { '2026-05-01': { grantDays: 14, entitlementMinutes: 8370 }, '2027-05-01': { grantDays: 15, entitlementMinutes: null } }, companyHolidays: [{ kind: 'yearly', start: '12-30', end: '01-03', name: '年末年始' }, { kind: 'once', start: '2027-08-12', end: '2027-08-13' }], leaveTypes: [{ id: 'paid', name: '有休', days: 0, usable: null, grantDay: null, together: false }, { id: '3f2b8c1e-7a4d-4e9b-9c35-0d6a1f5e8b72', name: '夏季休暇', days: 3, usable: { start: '07-01', end: '09-30' }, grantDay: '04-01', together: true }, { id: 'b61d04a9-2c7f-4f0e-8a53-91e7c2d6f4a0', name: 'リフレッシュ休暇', days: 2.5, usable: null, grantDay: null, together: false }], weekStart: 'sunday' }, entries: [{ id: '0a7c5e12-4b9d-4c3a-8f61-2d5e9b7a1c04', date: '2026-12-28', leaveTypeId: 'paid', amount: { unit: 'day' }, title: '年末年始' }, { id: '5d2f9a80-1e6b-4a7c-b3d4-8c0f6e2a9b15', date: '2027-02-12', leaveTypeId: 'paid', amount: { unit: 'half' }, title: '' }, { id: 'c94e1b37-6a2d-4f58-9e0c-7b3a5d1f8e26', date: '2027-03-05', leaveTypeId: 'paid', amount: { unit: 'minutes', minutes: 120 }, title: '通院' }, { id: 'e18b6d4f-9c05-4b2a-a7e3-4f6c0d9a2b37', date: '2027-08-16', leaveTypeId: '3f2b8c1e-7a4d-4e9b-9c35-0d6a1f5e8b72', amount: { unit: 'day' }, title: '' }] })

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
