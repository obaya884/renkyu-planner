import { expect, test } from 'vitest'
import { EMPTY_STORED, type StoredData } from '@/domain/storage/stored'
import { DEFAULT_SETTINGS } from '@/domain/types'
import { type BrowserEnv, isBlankStored, isIosDevice, showsLossNotice } from './lossNotice'

const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const IPHONE_CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1'
const IPAD_AS_MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
const ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'
const env = (p: Partial<BrowserEnv>): BrowserEnv => ({ userAgent: IPHONE_SAFARI, maxTouchPoints: 5, ...p })
const withEntry: StoredData = { ...EMPTY_STORED, entries: [{ id: 'a', date: '2026-12-28', leaveTypeId: 'paid', amount: { unit: 'day' }, title: '' }] }

test('D-16 (1): iPhone・iPad で開いている。ブラウザの種類は問わない', () => {
  expect(isIosDevice(env({}))).toBe(true)
  expect(isIosDevice(env({ userAgent: IPHONE_CHROME }))).toBe(true)
  expect(isIosDevice(env({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1' }))).toBe(true)
})
test('D-16 (1): Mac を名乗る iPad は、同時に触れる点が 2 つ以上あることで見分ける。Mac の Safari は相手にしない', () => {
  expect(isIosDevice(env({ userAgent: IPAD_AS_MAC, maxTouchPoints: 5 }))).toBe(true)
  expect(isIosDevice(env({ userAgent: IPAD_AS_MAC, maxTouchPoints: 0 }))).toBe(false)
  expect(isIosDevice(env({ userAgent: IPAD_AS_MAC, maxTouchPoints: 1 }))).toBe(false)
})
test('D-16 (1): Android と PC は相手にしない', () => {
  expect(isIosDevice(env({ userAgent: ANDROID_CHROME }))).toBe(false)
  expect(isIosDevice(env({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36', maxTouchPoints: 10 }))).toBe(false)
})
test('D-16 (2): 記録が初めのままか。日程が 1 件でもあるか、設定のどれかが初めの値と違えば、初めのままでない', () => {
  expect(isBlankStored(EMPTY_STORED)).toBe(true)
  expect(isBlankStored({ ...EMPTY_STORED, settings: { ...DEFAULT_SETTINGS, leaveTypes: [...DEFAULT_SETTINGS.leaveTypes] } })).toBe(true)
  expect(isBlankStored(withEntry)).toBe(false)
  const changed = (s: Partial<StoredData['settings']>) => isBlankStored({ ...EMPTY_STORED, settings: { ...DEFAULT_SETTINGS, ...s } })
  expect(changed({ grantDay: '04-01' })).toBe(false)
  expect(changed({ grantYears: { '2026-04-01': { grantDays: 10, entitlementMinutes: null } } })).toBe(false)
  expect(changed({ companyHolidays: [{ kind: 'yearly', start: '12-30', end: '01-03' }] })).toBe(false)
  expect(changed({ leaveTypes: [{ ...DEFAULT_SETTINGS.leaveTypes[0], days: 10 }] })).toBe(false)
  expect(changed({ workMinutes: 450 })).toBe(false)
  expect(changed({ weekStart: 'sunday' })).toBe(false)
})
test('F-509・D-16: 主な画面で知らせるのは、iPhone・iPad で開いていて、この端末に保存した記録があるとき', () => {
  expect(showsLossNotice({ iosDevice: true, canSave: true, data: withEntry })).toBe(true)
  expect(showsLossNotice({ iosDevice: false, canSave: true, data: withEntry })).toBe(false)
  expect(showsLossNotice({ iosDevice: true, canSave: false, data: withEntry })).toBe(false)
  expect(showsLossNotice({ iosDevice: true, canSave: true, data: EMPTY_STORED })).toBe(false)
})
