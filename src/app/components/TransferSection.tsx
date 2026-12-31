'use client'

import { useRef } from 'react'
import { SECTION_CLASS, SECTION_HEADING_CLASS } from '@/app/components/SettingsRow'
import { T, type TransferNote, transferNoteText } from '@/app/texts'

type Props = {
  note: TransferNote | null
  canRestore: boolean
  onExport: () => void
  /** 「ファイルを読み込む」を押したとき。ファイルを選ばせる前に呼ぶ */
  onStartImport: () => void
  onPickFile: (file: File) => void
  onRestore: () => void
  onExportIcs: () => void
  onClear: () => void
}

/** §6: この節のボタン。文字は 16px（モーダルの小さいボタンとは別の形）。狭い幅では文が 2 行になるので、上下にも余白を持つ */
const SECTION_BUTTON_CLASS = 'min-h-11 rounded-md border border-line px-3 py-2'
const BUTTON_CLASS = `${SECTION_BUTTON_CLASS} w-full text-left`

/** §6 の記録のバックアップの節。状態は持たず、選んだファイルを onPickFile に渡すだけ */
export function TransferSection({ note, canRestore, onExport, onStartImport, onPickFile, onRestore, onExportIcs, onClear }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)
  return (
    <section id="transfer" className={SECTION_CLASS}>
      <h2 className={SECTION_HEADING_CLASS}>{T.transferSection}</h2>
      <div className="flex flex-col gap-2">
        <button type="button" onClick={onExport} className={BUTTON_CLASS}>
          {T.exportFile}
        </button>
        <button type="button" onClick={() => {
            onStartImport()
            fileInput.current?.click()
          }} className={BUTTON_CLASS}>
          {T.importFile}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const file = e.currentTarget.files?.[0]
            // 同じファイルを続けて選んでも change が起きるよう、欄を空に戻す
            e.currentTarget.value = ''
            if (file !== undefined) onPickFile(file)
          }}
        />
        <button type="button" onClick={onExportIcs} className={BUTTON_CLASS}>
          {T.exportIcs}
        </button>
        {/* §6: 元に戻せない操作なので、「消す」の色にして、上の 3 つから 16px 離す（gap の 8px に mt-2 を足す） */}
        <button type="button" onClick={onClear} className={`${BUTTON_CLASS} mt-2 text-danger`}>
          {T.clearAll}
        </button>
      </div>
      {note !== null &&
        (note === 'unreadableFile' ? (
          <p role="alert" className="text-sm text-danger">
            {transferNoteText(note)}
          </p>
        ) : (
          <p className="text-sm">{transferNoteText(note)}</p>
        ))}
      {canRestore && (
        <button type="button" onClick={onRestore} className={SECTION_BUTTON_CLASS}>
          {T.restoreImport}
        </button>
      )}
      <p className="text-sm text-sub">{T.transferNote}</p>
      <p className="text-sm text-sub">{T.transferLossNote}</p>
    </section>
  )
}
