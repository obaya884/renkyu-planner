'use client'

import { AddSheet } from '@/app/components/AddSheet'
import { EntrySheet } from '@/app/components/EntrySheet'
import { GrantSheet } from '@/app/components/GrantSheet'
import { plannerStore } from '@/app/store/usePlanner'
import { calendarUrlOf } from '@/app/transfer/calendarEvents'
import type { IsoDate } from '@/domain/shared/date'
import type { PlannerInput } from '@/domain/view/input'

/** 開いているモーダル（1 つだけ）。entry の id が null なら「日を足す」で、その初期の日付を持つ */
export type OpenSheet =
  | { kind: 'add'; leaveDays: readonly IsoDate[]; leaveTypeId: string | null }
  | { kind: 'entry'; id: string | null; defaultDate: IsoDate }
  | { kind: 'grant'; grantYearStart: IsoDate | null }
  | null

/** 主な画面（S-1）と、過ぎた四半期の画面（S-5）で開くモーダル（M-1〜M-3）。確定した内容を記録のストアに書く */
export function PlannerSheets({ sheet, input, onClose }: { sheet: OpenSheet; input: PlannerInput; onClose: () => void }) {
  const { settings, entries, today } = input
  const openedEntry = sheet?.kind === 'entry' && sheet.id !== null ? entries.find((e) => e.id === sheet.id) : undefined
  return (
    <>
      {sheet?.kind === 'add' && (
        <AddSheet
          input={input}
          leaveDays={sheet.leaveDays}
          initialLeaveTypeId={sheet.leaveTypeId ?? undefined}
          onSubmit={(drafts) => {
            plannerStore.addEntries(drafts)
            onClose()
          }}
          onClose={onClose}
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
            onClose()
          }}
          onRemove={() => {
            if (openedEntry) plannerStore.removeEntry(openedEntry.id)
            onClose()
          }}
          onClose={onClose}
        />
      )}
      {sheet?.kind === 'grant' && (
        <GrantSheet
          key={sheet.grantYearStart ?? 'first'}
          input={input}
          grantYearStart={sheet.grantYearStart}
          onSubmit={(draft, grantYearStart) => {
            plannerStore.setGrant(draft, grantYearStart)
            onClose()
          }}
          onClose={onClose}
        />
      )}
    </>
  )
}
