import type { StoredData } from '@/domain/storage/stored'
import { DEFAULT_SETTINGS } from '@/domain/types'

/** F-509・D-16。ブラウザが保存データを消すことがあると、主な画面で知らせるかの判定 */

export type BrowserEnv = Readonly<{
  userAgent: string
  /** navigator.maxTouchPoints。iPad は UA で Mac を名乗ることがあるので、これで見分ける */
  maxTouchPoints: number
}>

/** D-16 (1)。iPhone・iPad で開いているか。ブラウザの種類も、ホーム画面に追加したアプリかどうかも問わない */
export function isIosDevice(env: BrowserEnv): boolean {
  return /iPhone|iPad|iPod/.test(env.userAgent) || (/Macintosh/.test(env.userAgent) && env.maxTouchPoints > 1)
}

/** D-16 (2)。記録が初めのまま（日程が無く、設定もどれも初めの値）か */
export function isBlankStored(data: StoredData): boolean {
  const s = data.settings
  const d = DEFAULT_SETTINGS
  return (
    data.entries.length === 0 &&
    s.grantDay === d.grantDay &&
    Object.keys(s.grantYears).length === 0 &&
    s.companyHolidays.length === 0 &&
    JSON.stringify(s.leaveTypes) === JSON.stringify(d.leaveTypes) &&
    s.workMinutes === d.workMinutes &&
    s.weekStart === d.weekStart
  )
}

/** D-16。canSave は、記録を保存領域に書けている（保存を止めていない）か */
export function showsLossNotice(input: Readonly<{ iosDevice: boolean; canSave: boolean; data: StoredData }>): boolean {
  return input.iosDevice && input.canSave && !isBlankStored(input.data)
}
