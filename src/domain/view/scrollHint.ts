/** §4・F-511: PC の候補の列の、スクロールの手がかり。below は「あと N 組 ↓」の N（0 ならボタンを出さない）、scrolled は上の影を出すか */
export type ScrollHint = Readonly<{ below: number; scrolled: boolean }>

/** 端数の誤差として見ない幅（px） */
const SLACK = 1

/**
 * 枠を測った値から手がかりを決める。scrollTop・scrollHeight・clientHeight はスクロールの枠の値、
 * viewBottom は枠の下の端、cardBottoms は各カードの下の端（どちらも画面の上からの位置）。
 * 下に続きがあるあいだ、下の端が枠の下の端より下にあるカード（切れているカードを含む）を数える。数えられなくても 1 を返す
 */
export function scrollHint(m: Readonly<{ scrollTop: number; scrollHeight: number; clientHeight: number; viewBottom: number; cardBottoms: readonly number[] }>): ScrollHint {
  const scrolled = m.scrollTop > 0
  if (m.scrollHeight - m.scrollTop - m.clientHeight <= SLACK) return { below: 0, scrolled }
  const hidden = m.cardBottoms.filter((b) => b > m.viewBottom + SLACK).length
  return { below: Math.max(hidden, 1), scrolled }
}
