'use client'

import { useMemo, useState } from 'react'
import { Notices } from '@/app/components/Notices'
import { BODY_WIDTH } from '@/app/components/pcLayout'
import { QuarterSection } from '@/app/components/QuarterSection'
import { StickySummary } from '@/app/components/StickySummary'
import { type OpenSheet, PlannerSheets } from '@/app/PlannerSheets'
import { usePlanner } from '@/app/store/usePlanner'
import { useToday } from '@/app/store/useToday'
import { T } from '@/app/texts'
import type { HolidayData } from '@/domain/holidays/importCsv'
import { pastQuarters } from '@/domain/quarters/quarters'
import { defaultDayFor } from '@/domain/view/defaultDay'
import { currentGrantYear } from '@/domain/view/input'
import { buildQuarterViews } from '@/domain/view/quarterView'
import { buildSummary } from '@/domain/view/summary'

/**
 * 過ぎた四半期の画面の中身（S-5、画面定義書 §2.3）。持ち分の 1 行を上に張り付け、過ぎた四半期の節を新しい順に並べる。
 * 記録を読み終えるまでは何も描かない
 */
export function PastScreen({ holidays }: { holidays: HolidayData }) {
  const { ready, data, canSave, unreadable } = usePlanner()
  const today = useToday()
  const [sheet, setSheet] = useState<OpenSheet>(null)
  const built = useMemo(() => {
    if (today === null) return null
    const input = { holidays, settings: data.settings, entries: data.entries, today }
    const quarters = pastQuarters(data.entries.map((e) => e.date), currentGrantYear(input)?.start ?? null, today)
    return { input, summary: buildSummary(input), views: buildQuarterViews(input, quarters) }
  }, [data, holidays, today])

  if (!ready || built === null) return null
  const { input, summary, views } = built
  const { workMinutes } = input.settings
  const summaryShown = summary.state === 'set'
  return (
    <>
      {summaryShown && <StickySummary summary={summary} workMinutes={workMinutes} inFlow />}
      <main className={`${BODY_WIDTH} space-y-6 px-4 py-4`}>
        <Notices canSave={canSave} unreadable={unreadable} />
        {views.length === 0 && <p className="text-sm text-sub">{T.pastEmpty}</p>}
        {views.map((view) => (
          <QuarterSection
            key={view.quarter.start}
            view={view}
            workMinutes={workMinutes}
            onAdd={(leaveDays) => setSheet({ kind: 'add', leaveDays, leaveTypeId: null })}
            onAddTogether={(leaveDays, leaveTypeId) => setSheet({ kind: 'add', leaveDays, leaveTypeId })}
            onOpen={(id) => setSheet({ kind: 'entry', id, defaultDate: input.today })}
            onAddDay={() => setSheet({ kind: 'entry', id: null, defaultDate: defaultDayFor(input, view.quarter) })}
            onEnterGrant={(grantYearStart) => setSheet({ kind: 'grant', grantYearStart })}
            belowSummary={summaryShown}
            stickyHeading
          />
        ))}
      </main>
      <PlannerSheets sheet={sheet} input={input} onClose={() => setSheet(null)} />
    </>
  )
}
