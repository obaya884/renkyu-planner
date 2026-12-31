import { expect, test } from 'vitest'
import data from '@/data/holidays.json'
import { buildRestCalendar } from '@/domain/calendar/restDays'
import { PAID_LEAVE_TYPE_ID } from '@/domain/types'
import { isSettledCore } from './settled'

const calOf = (dates: string[], companyHolidays: Parameters<typeof buildRestCalendar>[0]['companyHolidays'] = []) =>
  buildRestCalendar({
    holidays: data.holidays,
    companyHolidays,
    entries: dates.map((date) => ({ id: date, date, leaveTypeId: PAID_LEAVE_TYPE_ID, amount: { unit: 'day' }, title: '' })),
  })

test('R-21・F-213: 核の祝日に日程の日がつながっていれば、日程を入れた組', () => {
  // 2027-02-11(木) 建国記念の日。2/12(金) を休むと 2/11〜2/14 がつながる
  expect(isSettledCore(calOf(['2027-02-12']), '2027-02-11')).toBe(true)
})
test('R-21: 日程が無ければ、日程を入れた組ではない', () => {
  expect(isSettledCore(calOf([]), '2027-02-11')).toBe(false)
})
test('R-21: 核から離れた日の日程は数えない（候補の休む日を足して初めてつながるとき）', () => {
  // 2/15(月) だけに日程。2/12(金) は営業日なので、2/11 の並びは 2/11 の 1 日だけ
  expect(isSettledCore(calOf(['2027-02-15']), '2027-02-11')).toBe(false)
})
test('R-21: 並びの長さは問わない（2 日の並びでも数える）', () => {
  // 2026-11-03(火) 文化の日と、11/4(水) の日程。連休（3 日以上）ではない
  expect(isSettledCore(calOf(['2026-11-04']), '2026-11-03')).toBe(true)
})
test('R-21: 土日・祝日・会社の休日に重なった日程は数えない（R-1 の種類は元のまま）', () => {
  // 2027-03-22(月) 振替休日。3/20(土) に重なった日程
  expect(isSettledCore(calOf(['2027-03-20']), '2027-03-22')).toBe(false)
  // 会社の休日 12/30〜1/3 に重なった 12/31 の日程
  expect(isSettledCore(calOf(['2026-12-31'], [{ kind: 'yearly', start: '12-30', end: '01-03', name: '' }]), '2026-12-30')).toBe(false)
})
test('R-21: 土日をはさんでつながった日程も数える', () => {
  // 会社の休日 12/30〜1/3（1/2・1/3 は土日）のあとの 1/4(月) の日程
  expect(isSettledCore(calOf(['2027-01-04'], [{ kind: 'yearly', start: '12-30', end: '01-03', name: '' }]), '2026-12-30')).toBe(true)
})
