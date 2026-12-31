import { expect, test } from 'vitest'
import { columnMinHeight, gutterGap, scrollHint } from './scrollHint'

// 枠の高さ 400、中身 1000。枠の下の端は画面の 500 の位置。カードの下の端は画面の上からの位置
const frame = { scrollHeight: 1000, clientHeight: 400, viewBottom: 500 }

test('F-511・§4: 下に続きがあるあいだ、全体が見えていないカードの数を返す。下の端で切れているカードも数える', () => {
  // 1 枚目は全部見える。2 枚目は下が切れている。3・4 枚目は枠の下
  expect(scrollHint({ ...frame, scrollTop: 0, cardBottoms: [300, 560, 800, 1100] })).toEqual({ below: 3, scrolled: false })
})
test('F-511・§4: 少しでも下に送ったら scrolled。上に送り終えたカードは数えない', () => {
  expect(scrollHint({ ...frame, scrollTop: 300, cardBottoms: [0, 260, 500, 800] })).toEqual({ below: 1, scrolled: true })
})
test('F-511・§4: 下まで送ったら 0（ボタンを消す）', () => {
  expect(scrollHint({ ...frame, scrollTop: 600, cardBottoms: [-300, -40, 200, 500] })).toEqual({ below: 0, scrolled: true })
})
test('§4: 中身が枠に収まっていれば 0、scrolled も false（スマホの縦 1 列もこれ）', () => {
  expect(scrollHint({ scrollHeight: 400, clientHeight: 400, viewBottom: 500, scrollTop: 0, cardBottoms: [300, 500] })).toEqual({ below: 0, scrolled: false })
})
test('§4: 1px 以内の端数は、続きとも、切れているカードともみなさない', () => {
  expect(scrollHint({ ...frame, scrollTop: 599.5, cardBottoms: [200, 500.5] })).toEqual({ below: 0, scrolled: true })
  expect(scrollHint({ ...frame, scrollTop: 0, cardBottoms: [300, 500.6, 800] })).toEqual({ below: 1, scrolled: false })
})
test('§4: 続きがあるのに切れているカードが数えられないときも、1 を返す（ボタンは出す）', () => {
  expect(scrollHint({ ...frame, scrollTop: 0, cardBottoms: [] })).toEqual({ below: 1, scrolled: false })
})

test('F-511・§4: 列の高さの下限は 480px。候補の全部が 576px 以下なら、スクロールにせず候補の高さまで', () => {
  expect(columnMinHeight(240)).toBe(240) // 480px に収まる
  expect(columnMinHeight(480)).toBe(480)
  expect(columnMinHeight(501)).toBe(501) // はみ出す分が 96px 以内。20px のためにスクロールにしない
  expect(columnMinHeight(576)).toBe(576)
  expect(columnMinHeight(577)).toBe(480) // それより長ければ 480px にして、列の中でスクロールする
  expect(columnMinHeight(1271)).toBe(480)
})

test('F-511・§4: カードとスクロールバーの枠の右の端のあいだは、16px からスクロールバーの幅を引いた残り', () => {
  expect(gutterGap(8)).toBe(8) // 出したままのスクロールバー（Chrome、Mac の Safari）
  expect(gutterGap(0)).toBe(16) // 場所を取らないスクロールバー（iPad の Safari）。カードの右の端は変わらない
  expect(gutterGap(15)).toBe(1)
  expect(gutterGap(17)).toBe(0) // 16px より太くても、負にしない
})
