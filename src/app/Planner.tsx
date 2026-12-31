'use client'

import { useEffect, useMemo, useState } from 'react'
import { BalanceCards } from '@/app/components/BalanceCards'
import { InviteCard } from '@/app/components/InviteCard'
import { LongBreakStrip } from '@/app/components/LongBreakStrip'
import { Notices } from '@/app/components/Notices'
import { PastLink } from '@/app/components/PastLink'
import { PC_SPLIT } from '@/app/components/pcLayout'
import { QuarterSection } from '@/app/components/QuarterSection'
import { QuarterTabs } from '@/app/components/QuarterTabs'
import { BELOW_SUMMARY_TOP, StickySummary } from '@/app/components/StickySummary'
import { HolidayNote } from '@/app/components/StaticCandidates'
import { StorageLossNote } from '@/app/components/StorageLossNote'
import { defaultDayFor } from '@/domain/view/defaultDay'
import { APP_DESCRIPTION } from '@/app/site'
import { type OpenSheet, PlannerSheets } from '@/app/PlannerSheets'
import { usePlanner } from '@/app/store/usePlanner'
import { useIosDevice } from '@/app/store/useIosDevice'
import { useToday } from '@/app/store/useToday'
import type { HolidayData } from '@/domain/holidays/importCsv'
import type { IsoDate } from '@/domain/shared/date'
import { type Quarter, pastQuarters, planningQuarters } from '@/domain/quarters/quarters'
import { currentGrantYear } from '@/domain/view/input'
import { buildQuarterViews } from '@/domain/view/quarterView'
import { showsLossNotice } from '@/domain/view/lossNotice'
import { buildSummary } from '@/domain/view/summary'

/**
 * 主な画面（画面定義書 §2・§3）。記録を読み終えるまでは、サーバーが作った静的な一覧（children）を
 * 見えない状態で描き、読み終えたら端末で組み立てた画面に差し替える。
 * スクリプトが動かないときは page.tsx の <noscript> が見えない状態を打ち消す。
 */
export function Planner({ holidays, children }: { holidays: HolidayData; children: React.ReactNode }) {
  const { ready, data, canSave, unreadable } = usePlanner()
  const iosDevice = useIosDevice()
  const today = useToday()
  // スマホで開いているタブ。null なら、今日が入る四半期を開く
  const [selected, setSelected] = useState<IsoDate | null>(null)
  const [sheet, setSheet] = useState<OpenSheet>(null)
  // 持ち分のカードの包みが画面に見えているか。見えていないあいだだけ、持ち分の 1 行を張り付ける（§3.4）
  const [cardsEl, setCardsEl] = useState<HTMLDivElement | null>(null)
  const [cardsVisible, setCardsVisible] = useState(true)
  useEffect(() => {
    if (cardsEl === null) return
    const observer = new IntersectionObserver(([entry]) => setCardsVisible(entry.isIntersecting))
    observer.observe(cardsEl)
    return () => observer.disconnect()
  }, [cardsEl])

  // 記録・祝日・今日が変わったときだけ組み立て直す。スマホのタブも PC の並びも、今日が入る四半期から 4 つ（HTML は 1 つ）
  const built = useMemo(() => {
    if (today === null) return null
    const input = { holidays, settings: data.settings, entries: data.entries, today }
    const quarters = planningQuarters(today)
    // 過ぎた四半期の画面（S-5）に並べるものがあるか（§3.10）
    const hasPast = pastQuarters(data.entries.map((e) => e.date), currentGrantYear(input)?.start ?? null, today).length > 0
    return { summary: buildSummary(input), quarters, hasPast, views: buildQuarterViews(input, quarters) }
  }, [data, holidays, today])

  if (!ready || today === null || built === null) {
    return (
      <>
        <p className="text-sm">{APP_DESCRIPTION}</p>
        {/* 持ち分の場所。差し替えまで高さを保って空けておく（誘いのカードを一瞬出さない） */}
        <div data-pending-slot aria-hidden className="h-24" />
        <div data-pending-static className="invisible">
          {children}
        </div>
      </>
    )
  }

  const { settings, entries } = data
  const { summary, quarters, hasPast, views } = built
  // 持ち分のカードが画面の外へ流れたあと、スマホと PC の両方で 1 行を張り付ける（§3.4・§4）
  const summaryShown = summary.state === 'set' && !cardsVisible
  const mobileSelected = quarters.find((q) => q.start === selected)?.start ?? quarters[0].start
  const input = { holidays, settings, entries, today }
  const openAddDay = (quarter: Quarter) => setSheet({ kind: 'entry', id: null, defaultDate: defaultDayFor(input, quarter) })
  return (
    <>
      <Notices canSave={canSave} unreadable={unreadable} />
      {settings.grantDay === null && <p className="text-sm">{APP_DESCRIPTION}</p>}
      <div className={`flex flex-col gap-3 lg:items-start ${PC_SPLIT}`}>
        <div ref={setCardsEl}>
          {summary.state === 'unset' ? (
            <InviteCard onOpen={() => setSheet({ kind: 'grant', grantYearStart: null })} />
          ) : (
            <BalanceCards
              summary={summary}
              workMinutes={settings.workMinutes}
              onConfirmNewYear={(grantYearStart) => setSheet({ kind: 'grant', grantYearStart })}
            />
          )}
        </div>
        <div>
          <LongBreakStrip summary={summary} />
        </div>
      </div>
      {summaryShown && <StickySummary summary={summary} workMinutes={settings.workMinutes} />}
      <div className={`sticky z-20 bg-white lg:hidden ${summaryShown ? BELOW_SUMMARY_TOP : 'top-0'}`}>
        <QuarterTabs quarters={quarters} selected={mobileSelected} onSelect={setSelected} />
      </div>
      <div className="space-y-6">
        {views.map((view) => (
          <div key={view.quarter.start} className={view.quarter.start === mobileSelected ? '' : 'hidden lg:block'}>
            <QuarterSection
              view={view}
              workMinutes={settings.workMinutes}
              onAdd={(leaveDays) => setSheet({ kind: 'add', leaveDays, leaveTypeId: null })}
              onAddTogether={(leaveDays, leaveTypeId) => setSheet({ kind: 'add', leaveDays, leaveTypeId })}
              onOpen={(id) => setSheet({ kind: 'entry', id, defaultDate: today })}
              onAddDay={() => openAddDay(view.quarter)}
              onEnterGrant={(grantYearStart) => setSheet({ kind: 'grant', grantYearStart })}
              belowSummary={summaryShown}
            />
          </div>
        ))}
      </div>
      {showsLossNotice({ iosDevice, canSave, data }) && <StorageLossNote />}
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <HolidayNote confirmedUntil={holidays.confirmedUntil} />
        {hasPast && <PastLink />}
      </div>
      <PlannerSheets sheet={sheet} input={input} onClose={() => setSheet(null)} />
    </>
  )
}
