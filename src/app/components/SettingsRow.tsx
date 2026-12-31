import type { ReactNode } from 'react'
import { T } from '@/app/texts'

/** §6: 節を 1 つずつ囲む白いカード（角丸 12px） */
export const SECTION_CLASS = 'space-y-2 rounded-xl bg-white p-4'
/** §6: 節の見出し。16px・太字・文字の色 */
export const SECTION_HEADING_CLASS = 'font-bold'

/** §6: 行を並べる入れ物。いちばん下の行は中の文字の下に余白を持つので、カードの下の余白がほかの節とそろうよう 8px 詰める */
export const ROWS_CLASS = '-mb-2 space-y-1'

/** §6 の行の共通の形。高さ 44px 以上。行のあいだに線を引く。カードの中のいちばん下の行の下には引かない */
export const ROW_CLASS = 'flex min-h-11 w-full flex-wrap items-center gap-x-3 border-b border-line py-2 text-left last:border-b-0'

/** §6: 押すとモーダルが開く行。右端に「›」を出す */
export function TapRow({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={ROW_CLASS}>
      {children}
      <span aria-hidden="true" className="ml-auto text-sub">
        {T.rowChevron}
      </span>
    </button>
  )
}
