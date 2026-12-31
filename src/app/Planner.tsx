'use client'

import { useEffect, useMemo, useState } from 'react'
import { AddSheet } from '@/app/components/AddSheet'
import { BalanceCards } from '@/app/components/BalanceCards'
import { EntrySheet } from '@/app/components/EntrySheet'
import { GrantSheet } from '@/app/components/GrantSheet'
import { InviteCard } from '@/app/components/InviteCard'
import { LongBreakStrip } from '@/app/components/LongBreakStrip'
import { Notices } from '@/app/components/Notices'
import { PastToggle } from '@/app/components/PastToggle'
import { QuarterSection } from '@/app/components/QuarterSection'
import { QuarterTabs } from '@/app/components/QuarterTabs'
import { BELOW_SUMMARY_TOP, StickySummary } from '@/app/components/StickySummary'
import { HolidayNote } from '@/app/components/StaticCandidates'
import { StorageLossNote } from '@/app/components/StorageLossNote'
import { defaultDayFor } from '@/domain/view/defaultDay'
import { APP_DESCRIPTION } from '@/app/site'
import { plannerStore, usePlanner } from '@/app/store/usePlanner'
import { useIosDevice } from '@/app/store/useIosDevice'
import { useToday } from '@/app/store/useToday'
import type { HolidayData } from '@/domain/holidays/importCsv'
import type { IsoDate } from '@/domain/shared/date'
import { type Quarter, canGoBack as canGoBackFrom, pastQuarters, quartersBetween } from '@/domain/quarters/quarters'
import { calendarUrlOf } from '@/app/transfer/calendarEvents'
import { currentGrantYear } from '@/domain/view/input'
import { type QuarterView, buildQuarterViews } from '@/domain/view/quarterView'
import { showsLossNotice } from '@/domain/view/lossNotice'
import { buildSummary } from '@/domain/view/summary'

/** 開いているモーダル（1 つだけ）。entry の id が null なら「日を足す」で、その初期の日付を持つ */
type OpenSheet =
  | { kind: 'add'; leaveDays: readonly IsoDate[]; leaveTypeId: string | null }
  | { kind: 'entry'; id: string | null; defaultDate: IsoDate }
  | { kind: 'grant'; grantYearStart: IsoDate | null }
  | null

/**
 * 主な画面（画面定義書 §2・§3）。記録を読み終えるまでは、サーバーが作った静的な一覧（children）を
 * 見えない状態で描き、読み終えたら端末で組み立てた画面に差し替える。
 * スクリプトが動かないときは page.tsx の <noscript> が見えない状態を打ち消す。
 */
export function Planner({ holidays, children }: { holidays: HolidayData; children: React.ReactNode }) {
  const { ready, data, canSave, unreadable } = usePlanner()
  const iosDevice = useIosDevice()
  const today = useToday()
  // 「‹ 前」で 1 減らし、「次 ›」で 1 増やす（0 以下）。selected が null なら、いちばん左の四半期を開く
  const [shift, setShift] = useState(0)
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
  // PC の「過ぎた四半期の記録を見る」を開いているか（§4）。保存しない
  const [pastOpen, setPastOpen] = useState(false)

  // 記録・祝日・今日・見せる範囲が変わったときだけ組み立て直す。スマホのタブは shift の位置から 4 つ。
  // PC は、今日が入る四半期から 4 つ。過ぎた四半期は、開いているときだけ、下に新しい順で並べる（HTML は 1 つ）
  const built = useMemo(() => {
    if (today === null) return null
    const input = { holidays, settings: data.settings, entries: data.entries, today }
    const range = quartersBetween(today, shift)
    const tabQuarters = range.slice(0, 4)
    const pcQuarters = range.slice(-4)
    const dates = data.entries.map((e) => e.date)
    const grantYearStart = currentGrantYear(input)?.start ?? null
    const past = pastQuarters(dates, grantYearStart, today)
    return {
      summary: buildSummary(input),
      tabQuarters,
      pcStarts: pcQuarters.map((q) => q.start),
      canGoBack: canGoBackFrom(dates, grantYearStart, tabQuarters[0]),
      // スマホのタブか、PC の並びに出る四半期だけを組み立てる
      views: buildQuarterViews(input, range.filter((q) => tabQuarters.includes(q) || pcQuarters.includes(q))),
      hasPast: past.length > 0,
      pastViews: pastOpen ? buildQuarterViews(input, past) : [],
    }
  }, [data, holidays, today, shift, pastOpen])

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
  const { summary, tabQuarters, pcStarts, canGoBack, views, hasPast, pastViews } = built
  // 持ち分のカードが画面の外へ流れたあと、スマホと PC の両方で 1 行を張り付ける（§3.4・§4）
  const summaryShown = summary.state === 'set' && !cardsVisible
  const mobileSelected = tabQuarters.find((q) => q.start === selected)?.start ?? tabQuarters[0].start
  const goBack = () => {
    setShift(shift - 1)
    setSelected(null)
  }
  const input = { holidays, settings, entries, today }
  const closeSheet = () => setSheet(null)
  const openAddDay = (quarter: Quarter) => setSheet({ kind: 'entry', id: null, defaultDate: defaultDayFor(input, quarter) })
  const openedEntry = sheet?.kind === 'entry' && sheet.id !== null ? entries.find((e) => e.id === sheet.id) : undefined
  // スマホでは選んだタブの節だけ、PC では今日からの 4 つの節だけを見せる
  const visibility = (start: IsoDate) => {
    const onPc = pcStarts.includes(start)
    if (start === mobileSelected) return onPc ? '' : 'lg:hidden'
    return onPc ? 'hidden lg:block' : 'hidden'
  }
  const section = (view: QuarterView) => (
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
  )
  return (
    <>
      <Notices canSave={canSave} unreadable={unreadable} />
      {settings.grantDay === null && <p className="text-sm">{APP_DESCRIPTION}</p>}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-6">
        <div ref={setCardsEl} className="lg:w-1/2">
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
        <div className="lg:w-1/2">
          <LongBreakStrip summary={summary} />
        </div>
      </div>
      {summaryShown && <StickySummary summary={summary} workMinutes={settings.workMinutes} />}
      <div className={`sticky z-20 bg-white lg:hidden ${summaryShown ? BELOW_SUMMARY_TOP : 'top-0'}`}>
        <QuarterTabs
          quarters={tabQuarters}
          selected={mobileSelected}
          onSelect={setSelected}
          canGoBack={canGoBack}
          canGoForward={shift < 0}
          onBack={goBack}
          onForward={() => {
            setShift(shift + 1)
            setSelected(null)
          }}
        />
      </div>
      <div className="space-y-6">
        {views.map((view) => (
          <div key={view.quarter.start} className={visibility(view.quarter.start)}>
            {section(view)}
          </div>
        ))}
      </div>
      {showsLossNotice({ iosDevice, canSave, data }) && <StorageLossNote />}
      <div className="flex items-center justify-between gap-3">
        <HolidayNote confirmedUntil={holidays.confirmedUntil} />
        {hasPast && <PastToggle open={pastOpen} onToggle={() => setPastOpen(!pastOpen)} />}
      </div>
      {pastViews.length > 0 && (
        <div className="hidden space-y-6 lg:block">
          {pastViews.map((view) => (
            <div key={view.quarter.start}>{section(view)}</div>
          ))}
        </div>
      )}
      {sheet?.kind === 'add' && (
        <AddSheet
          input={input}
          leaveDays={sheet.leaveDays}
          initialLeaveTypeId={sheet.leaveTypeId ?? undefined}
          onSubmit={(drafts) => {
            plannerStore.addEntries(drafts)
            closeSheet()
          }}
          onClose={closeSheet}
        />
      )}
      {sheet?.kind === 'entry' && (sheet.id === null || openedEntry !== undefined) && (
        <EntrySheet
          key={sheet.id ?? 'new'}
          input={input}
          entry={openedEntry ?? null}
          defaultDate={sheet.defaultDate}
          editCalendarUrl={openedEntry ? calendarUrlOf(openedEntry, settings, today) : undefined}
          onSubmit={(drafts) => {
            if (openedEntry) plannerStore.updateEntry(openedEntry.id, drafts[0])
            else plannerStore.addEntries(drafts)
            closeSheet()
          }}
          onRemove={() => {
            if (openedEntry) plannerStore.removeEntry(openedEntry.id)
            closeSheet()
          }}
          onClose={closeSheet}
        />
      )}
      {sheet?.kind === 'grant' && (
        <GrantSheet
          key={sheet.grantYearStart ?? 'first'}
          input={input}
          grantYearStart={sheet.grantYearStart}
          onSubmit={(draft, grantYearStart) => {
            plannerStore.setGrant(draft, grantYearStart)
            closeSheet()
          }}
          onClose={closeSheet}
        />
      )}
    </>
  )
}
