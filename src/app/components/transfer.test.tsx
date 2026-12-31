import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { T, errorText, importCountsText, transferNoteText } from '@/app/texts'
import { ClearSheetBody } from './ClearSheet'
import { ImportSheetBody } from './ImportSheet'
import { TransferSection } from './TransferSection'

const noop = () => {}
const html = (el: React.ReactElement) => renderToStaticMarkup(el)
const section = (p: Partial<React.ComponentProps<typeof TransferSection>> = {}) =>
  html(<TransferSection note={null} canRestore={false} onExport={noop} onStartImport={noop} onPickFile={noop} onRestore={noop} onExportIcs={noop} onClear={noop} {...p} />)

test('F-505・F-506・§6: 記録のバックアップの節。4 つのボタンと、保存先の説明', () => {
  const h = section()
  expect(h).toContain('>記録のバックアップ</h2>')
  expect(h).toContain('>カレンダー用に書き出す（.ics）</button>')
  const at = (s: string) => h.indexOf(s)
  expect(at(T.exportFile)).toBeLessThan(at(T.importFile))
  expect(at(T.importFile)).toBeLessThan(at(T.exportIcs))
  expect(at(T.exportIcs)).toBeLessThan(at(T.clearAll))
  expect(h).toContain('type="file"')
  expect(h).toContain('記録は、このブラウザの中にだけ保存しています。運営には送られません。機種を変えるときや、ほかの端末で使うときは、ファイルに書き出して読み込んでください。')
  // F-509・§6: 消えることがある旨は、どの端末でも出す。主な画面の 1 行から、この節まで動かせる
  expect(h).toContain('id="transfer"')
  expect(h).toContain('iPhone・iPad と Mac の Safari では、しばらく開かないと、ブラウザが記録を消すことがあります。ファイルに書き出しておくと、読み込んで戻せます。')
  expect(h).not.toContain(T.restoreImport)
})

const classesIn = (tag: string) => (tag.match(/class="([^"]*)"/)?.[1] ?? '').split(' ')
const buttonOf = (h: string, label: string) => h.match(new RegExp(`<button[^>]*>${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</button>`))?.[0] ?? ''

test('§6: 節は白いカードで、見出しは 16px・太字・文字の色。ボタンの文字は 16px（小さい文字にしない）', () => {
  const h = section({ canRestore: true, note: 'imported' })
  expect(classesIn(h.match(/<section[^>]*>/)?.[0] ?? '')).toEqual(expect.arrayContaining(['rounded-xl', 'bg-white']))
  expect(classesIn(h.match(/<h2[^>]*>/)?.[0] ?? '')).toEqual(['font-bold'])
  const buttons = [...h.matchAll(/<button[^>]*>/g)]
  expect(buttons).toHaveLength(5) // 4 つのボタンと「読み込む前に戻す」
  for (const m of buttons) expect(classesIn(m[0])).not.toContain('text-sm')
})

test('F-510・§6: 「記録をすべて消す」は「消す」の色にし、上の 3 つのボタンから離して置く', () => {
  const h = section()
  expect(classesIn(buttonOf(h, T.clearAll))).toEqual(expect.arrayContaining(['text-danger', 'mt-2']))
  for (const label of [T.exportFile, T.importFile, T.exportIcs]) {
    expect(buttonOf(h, label)).not.toBe('')
    expect(classesIn(buttonOf(h, label))).not.toContain('text-danger')
    expect(classesIn(buttonOf(h, label))).not.toContain('mt-2')
  }
  // 4 つのボタンは縦に 8px ずつ空けて並べる（消すボタンは mt-2 を足して 16px）
  expect(h).toMatch(/<div class="flex flex-col gap-2"><button/)
})
test('F-505・§6・§8.3: 読み込んだあとの 1 行と「読み込む前に戻す」、読めないファイルの 1 行', () => {
  expect(transferNoteText('imported')).toBe('読み込みました')
  expect(transferNoteText('restored')).toBe('読み込む前に戻しました')
  expect(errorText('unreadableFile')).toBe('このファイルは読み込めませんでした')
  expect(transferNoteText('unreadableFile')).toBe('このファイルは読み込めませんでした')
  expect(section({ note: 'unreadableFile' })).toMatch(/role="alert"[^>]*>このファイルは読み込めませんでした</)
  const imported = section({ note: 'imported', canRestore: true })
  expect(imported).toContain('読み込みました')
  expect(imported).toContain(T.restoreImport)
})
test('§5.6: 読み込む前に確かめるモーダル。件数と、置き換わることを出す', () => {
  expect(importCountsText({ entries: 12, companyHolidays: 1, leaveTypes: 1 })).toBe('日程 12 件、会社の休日 1 件、休暇の種類 1 件を読み込みます')
  const h = html(<ImportSheetBody counts={{ entries: 12, companyHolidays: 1, leaveTypes: 1 }} onSubmit={noop} onClose={noop} />)
  expect(h).toContain(T.importTitle)
  expect(h).toContain('日程 12 件、会社の休日 1 件、休暇の種類 1 件を読み込みます')
  expect(h).toContain('いまの記録は置き換わります')
  expect(h.indexOf(T.cancel)).toBeLessThan(h.indexOf(T.importSubmit)) // 確定を右に置く（§4）
})

test('§5.7: 記録をすべて消すモーダル', () => {
  const h = html(<ClearSheetBody showHint onSubmit={noop} onClose={noop} />)
  expect(h).toContain(T.clearTitle)
  expect(h).toContain('記録と設定をすべて消します。元に戻せません')
  expect(h).toContain('消す前にファイルに書き出しておけば、あとで読み込んで戻せます')
  // 題の「記録をすべて消す」にも「消す」が入るので、ボタンの文字だけを探す
  expect(h.indexOf(`>${T.cancel}<`)).toBeLessThan(h.indexOf(`>${T.clearSubmit}<`))
  expect(h.indexOf(`>${T.clearSubmit}<`)).toBeGreaterThan(0)
  expect(transferNoteText('cleared')).toBe('記録を消しました')
})
test('§5.7: 記録を読めなかったときの M-7 は、添え書きを出さない', () => {
  const h = html(<ClearSheetBody showHint={false} onSubmit={noop} onClose={noop} />)
  expect(h).toContain('記録と設定をすべて消します。元に戻せません')
  expect(h).not.toContain(T.clearHint)
  expect(h.indexOf(`>${T.clearSubmit}<`)).toBeGreaterThan(0)
})
test('§6: .ics に入れる日程が無いときの 1 行', () => {
  expect(transferNoteText('noCalendarEntries')).toBe('カレンダーに入れる日程がありません')
  expect(section({ note: 'noCalendarEntries' })).toContain('<p class="text-sm">カレンダーに入れる日程がありません</p>')
})
