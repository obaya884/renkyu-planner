import { CompanyHolidaySection } from '@/app/components/CompanyHolidaySection'
import { GrantSection } from '@/app/components/GrantSection'
import { LeaveTypeSection } from '@/app/components/LeaveTypeSection'
import { SECTION_CLASS, SECTION_HEADING_CLASS } from '@/app/components/SettingsRow'
import { WeekStartRow } from '@/app/components/WeekStartRow'
import { WorkMinutesRow } from '@/app/components/WorkMinutesRow'
import { T } from '@/app/texts'
import type { IsoDate } from '@/domain/shared/date'
import type { WeekStart } from '@/domain/types'
import type { CompanyHolidayRow, GrantSectionView, LeaveTypeRow } from '@/domain/view/settingsView'

type Props = {
  grantView: GrantSectionView | null
  workMinutes: number
  weekStart: WeekStart
  companyHolidayRows: readonly CompanyHolidayRow[]
  companyHolidayFull: boolean
  leaveTypeRows: readonly LeaveTypeRow[]
  leaveTypeFull: boolean
  onOpenGrant: (grantYearStart: IsoDate) => void
  onFirstGrant: () => void
  onChangeGrantDay: () => void
  onChangeWorkMinutes: (minutes: number) => void
  onChangeWeekStart: (weekStart: WeekStart) => void
  onOpenCompanyHoliday: (index: number) => void
  onAddCompanyHoliday: () => void
  onOpenLeaveType: (id: string) => void
  onAddLeaveType: () => void
}

/** §6: 設定画面の節を上から並べる（有休、1 日の所定労働時間、カレンダー、会社の休日、休暇の種類）。「祝日について」はページの側が下に置く */
export function SettingsSections(p: Props) {
  return (
    <>
      <section className={SECTION_CLASS}>
        <h2 className={SECTION_HEADING_CLASS}>{T.paidSection}</h2>
        <GrantSection view={p.grantView} workMinutes={p.workMinutes} onOpen={p.onOpenGrant} onFirst={p.onFirstGrant} onChangeDay={p.onChangeGrantDay} />
      </section>
      <section className={SECTION_CLASS}>
        <h2 className={SECTION_HEADING_CLASS}>{T.workMinutesLabel}</h2>
        <p className="text-sm text-sub">{T.workMinutesHint}</p>
        <WorkMinutesRow workMinutes={p.workMinutes} onChange={p.onChangeWorkMinutes} />
      </section>
      <section className={SECTION_CLASS}>
        <h2 className={SECTION_HEADING_CLASS}>{T.calendarLabel}</h2>
        <WeekStartRow weekStart={p.weekStart} onChange={p.onChangeWeekStart} />
      </section>
      <section className={SECTION_CLASS}>
        <h2 className={SECTION_HEADING_CLASS}>{T.companyHolidaySection}</h2>
        <p className="text-sm text-sub">{T.companyHolidayHint}</p>
        <CompanyHolidaySection rows={p.companyHolidayRows} full={p.companyHolidayFull} onOpen={p.onOpenCompanyHoliday} onAdd={p.onAddCompanyHoliday} />
      </section>
      <section className={SECTION_CLASS}>
        <h2 className={SECTION_HEADING_CLASS}>{T.leaveTypeSection}</h2>
        <p className="text-sm text-sub">{T.leaveTypeHint}</p>
        <LeaveTypeSection rows={p.leaveTypeRows} full={p.leaveTypeFull} onOpen={p.onOpenLeaveType} onAdd={p.onAddLeaveType} />
      </section>
    </>
  )
}
