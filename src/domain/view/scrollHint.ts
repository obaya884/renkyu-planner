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

/** §4: PC の候補の列の高さの下限（px） */
const COLUMN_FLOOR = 480
/** §4: はみ出す分がこの高さ以内なら、スクロールにしない（px。畳んだ組のカード 1 枚ぶん） */
const COLUMN_TOLERANCE = 96

/**
 * §4・F-511: PC の候補の列の高さの下限。contentHeight は候補の全部（見出しと凡例を含む）の高さ。
 * 480px に収まるか、はみ出す分が 96px 以内なら候補の高さ（スクロールにしない）、それより長ければ 480px
 */
export function columnMinHeight(contentHeight: number): number {
  return contentHeight <= COLUMN_FLOOR + COLUMN_TOLERANCE ? contentHeight : COLUMN_FLOOR
}

/** §4: スクロールの枠が、列の右の端からはみ出す幅（px）。カードとのすきま 8px ＋ 出したままのスクロールバー 8px */
const GUTTER_WIDTH = 16

/**
 * §4・F-511: カードの右の端と、スクロールの枠の右の端のあいだ（px）。barWidth はスクロールバーが取っている幅。
 * 場所を取らないスクロールバー（iPad の Safari など。幅 0）でも、カードの右の端が列の右の端とそろう
 */
export function gutterGap(barWidth: number): number {
  return Math.max(0, GUTTER_WIDTH - barWidth)
}
