import { type RestCalendar, runAround } from '@/domain/calendar/restDays'
import { type IsoDate, eachDay } from '@/domain/shared/date'

/**
 * R-21: 核が、日程を入れた組のものか。核を含む休みの日の並び（候補の休む日を足す前。長さは問わない）に、
 * 日程で休みの日になった日が 1 日でも入っていれば true。土日・祝日・会社の休日に重なった日程の日は、元の種類なので数えない（R-1）
 */
export function isSettledCore(cal: RestCalendar, core: IsoDate): boolean {
  const run = runAround(cal, core)
  return run !== null && eachDay(run.start, run.end).some((d) => cal.kindOf(d) === 'leave')
}
