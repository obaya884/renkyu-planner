import type { StoredData } from '@/domain/storage/stored'
import { DEFAULT_SETTINGS } from '@/domain/types'

/** F-509・D-16。ブラウザが保存データを消すことがあると、主な画面で知らせるかの判定 */

export type BrowserEnv = Readonly<{
  userAgent: string
  /** navigator.maxTouchPoints。iPad は UA で Mac を名乗ることがあるので、これで見分ける */
  maxTouchPoints: number
  /** ホーム画面に追加したアプリとして開いている（navigator.standalone が true か、display-mode: standalone に合う） */
  standalone: boolean
}>

/** D-16 (1)・(2)。iPhone・iPad のブラウザで開いていて、ホーム画面のアプリではないか。ブラウザの種類は問わない */
export function isIosBrowser(env: BrowserEnv): boolean {
  if (env.standalone) return false
  return /iPhone|iPad|iPod/.test(env.userAgent) || (/Macintosh/.test(env.userAgent) && env.maxTouchPoints > 1)
}

/** D-16 (4)。記録が初めのまま（日程が無く、設定もどれも初めの値）か */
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

/** D-16。canSave は (3) 記録を保存できている（保存領域が使えて、記録を読めている） */
export function showsLossNotice(input: Readonly<{ iosBrowser: boolean; canSave: boolean; data: StoredData }>): boolean {
  return input.iosBrowser && input.canSave && !isBlankStored(input.data)
}
