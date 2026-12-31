import { CandidateLegend } from '@/app/components/CandidateCard'
import { CandidateColumn } from '@/app/components/CandidateColumn'
import { CandidateList } from '@/app/components/CandidateList'
import { EntryList } from '@/app/components/EntryList'
import { MARK_CLASS, MonthCalendar } from '@/app/components/MonthCalendar'
import { PC_SPLIT } from '@/app/components/pcLayout'
import { BELOW_SUMMARY_TOP, BELOW_SUMMARY_TOP_LG } from '@/app/components/StickySummary'
import { TogetherList } from '@/app/components/TogetherList'
import { T, grantNoteText, longBreakBadgeText, longBreakPeriod, quarterHeading } from '@/app/texts'
import type { IsoDate } from '@/domain/shared/date'
import type { DayMark, LongBreakStatus, QuarterView } from '@/domain/view/quarterView'

type Props = {
  view: QuarterView
  workMinutes: number
  onAdd: (leaveDays: readonly IsoDate[]) => void
  onAddTogether: (leaveDays: readonly IsoDate[], leaveTypeId: string) => void
  onOpen: (id: string) => void
  onAddDay: () => void
  onEnterGrant: (grantYearStart: IsoDate) => void
  /** 持ち分の 1 行が画面の上に出ているか。出ているあいだ、見出しはその下に張り付く（§4） */
  belowSummary?: boolean
  /** 見出しをスマホでも張り付けるか。過ぎた四半期の画面（§2.3）はタブが無いので、見出しで四半期を示す（F-507） */
  stickyHeading?: boolean
}

const LEGEND: Readonly<Record<DayMark, string>> = {
  done: T.done,
  planned: T.planned,
  candidate: T.candidates,
  company: T.legendCompany,
  off: T.legendOff,
}
const BADGE_CLASS: Readonly<Record<LongBreakStatus, string>> = {
  has: 'bg-has-bg text-has-ink',
  notYet: 'bg-warn-bg text-warn-ink',
  none: 'bg-none-bg text-none-ink',
}
const LEGEND_ORDER: readonly DayMark[] = ['off', 'company', 'done', 'planned', 'candidate']

/**
 * §3.5・§4。スマホは縦 1 列、PC は左に見出し・カレンダー・日程、右に候補の 2 列（幅の比は 3：2）。
 * 過ぎた四半期（§2.3）は候補が無いので、PC では左に見出し・カレンダー、右に日程。
 * 候補のある節は、PC では候補の列を左の列の高さに合わせ、列の中でスクロールする（CandidateColumn。F-511）
 */
export function QuarterSection({ view, workMinutes, onAdd, onAddTogether, onOpen, onAddDay, onEnterGrant, belowSummary = false, stickyHeading = false }: Props) {
  const { quarter, past, longBreak, longBreakStatus, months, marks, grantNote, groups, monthGaps, together, noCandidates, entries } = view
  const headingSticky = stickyHeading
    ? `sticky z-10 ${belowSummary ? BELOW_SUMMARY_TOP : 'top-0'}`
    : `lg:sticky lg:z-10 ${belowSummary ? BELOW_SUMMARY_TOP_LG : 'lg:top-0'}`
  const entryList = <EntryList blocks={entries} workMinutes={workMinutes} onOpen={onOpen} onAddDay={onAddDay} />
  return (
    <section className="space-y-3">
      <h2 className={`bg-white py-1 text-lg font-bold ${headingSticky}`}>{quarterHeading(quarter.start)}</h2>
      <div className={`space-y-4 lg:space-y-0 ${PC_SPLIT}`}>
        <div className="space-y-3">
          <p className="text-sm">
            {T.longBreak}
            <span className={`ml-2 whitespace-nowrap rounded-full px-2 ${BADGE_CLASS[longBreakStatus]}`}>{longBreakBadgeText(longBreakStatus)}</span>
            {longBreak !== null && ` ${longBreakPeriod(longBreak)}`}
          </p>
          <div className="grid grid-cols-3 items-start gap-2">
            {months.map((m) => (
              <MonthCalendar key={m.month} month={m} />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-sub">
            {LEGEND_ORDER.filter((m) => marks.includes(m)).map((m) => (
              <li key={m} className="flex items-center gap-1">
                <span aria-hidden className={`inline-block h-3 w-3 rounded-sm ${MARK_CLASS[m]}`} />
                {LEGEND[m]}
              </li>
            ))}
          </ul>
          {grantNote !== null && (
            <p className="text-sm">
              <span className="mr-1 inline-block h-3 w-3 rounded-sm outline outline-2 outline-long-line" aria-hidden />
              {grantNoteText(grantNote.date, grantNote.entered, grantNote.grantDays)}
              {!grantNote.entered && (
                <button type="button" onClick={() => onEnterGrant(grantNote.date)} className="ml-2 min-h-11 text-primary">
                  {T.enterGrant}
                </button>
              )}
            </p>
          )}
          {!past && entryList}
        </div>
        {past ? (
          <div>{entryList}</div>
        ) : noCandidates ? (
          <div>
            <h3 className="mb-1.5 font-bold">{T.candidates}</h3>
            <p className="text-sm text-sub">{T.noCandidates}</p>
          </div>
        ) : (
          <CandidateColumn
            head={
              <>
                <h3 className="mb-1.5 font-bold">{T.candidates}</h3>
                <div className="mb-3.5">
                  <CandidateLegend />
                </div>
              </>
            }
          >
            <CandidateList groups={groups} monthGaps={monthGaps} workMinutes={workMinutes} onAdd={onAdd} />
            <TogetherList blocks={together} onAdd={onAddTogether} />
          </CandidateColumn>
        )}
      </div>
    </section>
  )
}
