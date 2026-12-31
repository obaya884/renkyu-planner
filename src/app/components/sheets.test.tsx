import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { SHEET, UNSET } from '@/domain/view/fixture'
import { T, errorText } from '@/app/texts'
import { previewRange } from '@/domain/view/rangePreview'
import { AddSheetBody } from './AddSheet'
import { EntryRangeLines, EntrySheetBody } from './EntrySheet'
import { GrantSheetBody } from './GrantSheet'
import { SHEET_TITLE_ATTR, Sheet } from './Sheet'
import { UnassignedLines } from './UnassignedLines'

const noop = () => {}
const html = (el: React.ReactElement) => renderToStaticMarkup(el)

test('F-206: 日程に入れるモーダル。休む日・連休・引く休暇・未割り当ての前後', () => {
  const h = html(<AddSheetBody input={SHEET} leaveDays={['2026-11-20']} onSubmit={noop} onClose={noop} />)
  expect(h).toContain('11/20(金)')
  expect(h).toContain('11/20〜11/23 の 4連休')
  expect(h).toContain('有休')
  expect(h).toContain('4 日と 2 時間')
  expect(h).toContain('3 日と 2 時間')
  // §8.2: 欄の名前は「使う休暇」「名前（任意）」、保存のボタンは「日程に入れる」
  expect(h).toContain('使う休暇')
  expect(h).toContain('名前（任意）')
  expect(h).toMatch(/<button[^>]*>日程に入れる<\/button>/)
  expect(h).not.toContain('予定に入れる')
})
test('Review Focus 2・F-209: 付与日をまたぐと、未割り当てを付与年ごとに 2 行出す', () => {
  const h = html(<AddSheetBody input={SHEET} leaveDays={['2027-04-28', '2027-05-06']} onSubmit={noop} onClose={noop} />)
  expect(h).toContain(T.thisGrantYear)
  expect(h).toContain(T.nextGrantYearLabel)
  expect(h).toContain('18 日と 2 時間')
  expect(h).toContain('16 日と 2 時間') // 今の付与年に 1 日入れた分、繰り越しの初期値も減る
})
test('F-211・F-106: 足りないときは不足と出す。付与日が未設定なら、未割り当ての行を出さない', () => {
  const five = ['2026-11-18', '2026-11-19', '2026-11-20', '2026-11-24', '2026-11-25']
  expect(html(<AddSheetBody input={SHEET} leaveDays={five} onSubmit={noop} onClose={noop} />)).toContain(T.short)
  const h = html(<AddSheetBody input={UNSET} leaveDays={['2026-11-20']} onSubmit={noop} onClose={noop} />)
  expect(h).toContain(T.enterGrantToSee)
  expect(h).not.toContain(T.unassigned)
})
test('F-301〜F-303: 日程を直すモーダルと、日を足すモーダル', () => {
  const entry = SHEET.entries.find((e) => e.date === '2026-12-28')!
  const h = html(<EntrySheetBody input={SHEET} entry={entry} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(h).toContain('12/28(月) の日程')
  expect(h).toContain('年末年始')
  expect(h).not.toContain('連休') // §5.2: 連休はモーダルに出さない（一覧の行に出る。F-304）
  expect(h).toContain(T.remove)
  expect(h).not.toContain('type="date"')
  const add = html(<EntrySheetBody input={SHEET} entry={null} defaultDate="2026-11-16" onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(add).toContain(T.addDayTitle)
  expect(add).toContain('type="date"')
  expect(add).toContain('value="2026-11-16"')
  expect(add).not.toContain(T.remove)
  expect(add).not.toContain('連休')
  // §5.2・F-305: 「状態」の行は無い（取得済みか予定かは日付で決める）
  for (const body of [h, add]) {
    expect(body).not.toContain('状態')
    expect(body).not.toContain('name="status"')
  }
})
test('R-19: 日を足すモーダルの日付は 4 つ目の四半期の末日まで。先の日付は理由を出して保存できない', () => {
  const add = html(<EntrySheetBody input={SHEET} entry={null} defaultDate="2026-11-16" onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(add).toContain('max="2027-09-30"')
  expect(add).not.toContain('まだ入れられません')
  const far = html(<EntrySheetBody input={SHEET} entry={null} defaultDate="2027-10-01" onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(far).toContain('この日は、まだ入れられません。2027年9月30日までの日を入れてください')
  expect(far).toMatch(/<button[^>]*disabled=""[^>]*>保存する/)
})
test('R-17・Review Focus 3: 休みの日と重なった日程を開くと、理由を出し、保存できない', () => {
  const y = { id: 'y', date: '2026-11-23', leaveTypeId: 'paid', amount: { unit: 'day' }, title: '' } as const
  const h = html(<EntrySheetBody input={{ ...SHEET, entries: [...SHEET.entries, y] }} entry={y} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(h).toContain('この日は休みの日です。休みの日には入れられません')
  expect(h).toMatch(/<button[^>]*disabled=""[^>]*>保存する/)
  expect(h).toContain(T.remove)
})
test('F-101・F-405・§5.3: 付与日と日数のモーダル。初めては、この年に使える日数の欄と説明。次の付与年は、使える日数を文で出す', () => {
  const first = html(<GrantSheetBody input={UNSET} grantYearStart={null} onSubmit={noop} onClose={noop} />)
  expect(first).toContain(T.localOnly)
  expect(first).toContain(T.submitGrantFirst)
  expect(first).toContain(T.grantDaysLabel)
  expect(first).toContain(T.entitlementLabel)
  expect(first).toContain(T.entitlementHint)
  expect(first).not.toContain('繰り越し</legend>')
  expect(first).toContain('<option value="30">30</option>') // 初期の月は 4 月。日は 30 まで
  expect(first).not.toContain('<option value="31">31</option>')
  expect(first.match(/type="number"/g)).toHaveLength(3) // 付与日数、使える日数の日と時間
  expect(first).not.toContain('過ぎた四半期を開いて足せます')
  const next = html(<GrantSheetBody input={SHEET} grantYearStart="2027-05-01" onSubmit={noop} onClose={noop} />)
  expect(next).toContain('2027/5/1〜2028/4/30 の分')
  expect(next).toContain('value="14"') // 付与日数の初期値は前の年と同じ
  expect(next.match(/type="number"/g)).toHaveLength(1) // 付与日数だけ
  expect(next).toContain('14 日 ＋ 今の年の残り（いまは 4 日と 2 時間）')
  expect(next).toContain(T.save)
  expect(next).not.toContain('過ぎた四半期を開いて足せます')
})
test('§5.3: 始まった付与年のモーダルは、付与日数と、計算した持ち分を初期値にした使える日数の欄', () => {
  const started = html(<GrantSheetBody input={SHEET} grantYearStart="2026-05-01" onSubmit={noop} onClose={noop} />)
  expect(started).toContain('2026/5/1〜2027/4/30 の分')
  expect(started.match(/type="number"/g)).toHaveLength(3)
  expect(started).toContain('value="14"')
  expect(started).not.toContain(T.entitlementHint)
})
test('§5.3: 付与日を直すモーダルは、初めての入力と同じ欄を、いまの値を入れて出す。ボタンは「保存する」', () => {
  const h = html(<GrantSheetBody input={SHEET} grantYearStart="2026-05-01" changeDay onSubmit={noop} onClose={noop} />)
  expect(h).toContain(`<select aria-label="${T.monthUnit}"`)
  expect(h).toContain(`<select aria-label="${T.dayUnit}"`)
  expect(h).toContain('<option value="5" selected="">5</option>') // いまの付与日 05-01
  expect(h).toContain('<option value="1" selected="">1</option>')
  expect(h.match(/type="number"/g)).toHaveLength(3) // 付与日数、使える日数の日と時間
  expect(h).toContain('value="14"') // 付与日数はいまの 14 日。使える日数も 14 日（繰り越し無し）
  expect(h).toContain('value="0"')
  expect(h).toContain('2026/5/1〜2027/4/30 の分')
  expect(h).toContain(T.save)
  expect(h).not.toContain(T.submitGrantFirst)
  // 付与日がいまと同じなので、警告は出さない
  expect(h).not.toContain(T.grantDayChangeNote)
})

test('R-17・F-306: 休む日が会社の休日と重なったら、理由を出して入れられない（日程に入れるモーダル）', () => {
  const input = { ...SHEET, settings: { ...SHEET.settings, companyHolidays: [...SHEET.settings.companyHolidays, { kind: 'once', start: '2026-11-20', end: '2026-11-20' } as const] } }
  const h = html(<AddSheetBody input={input} leaveDays={['2026-11-20']} onSubmit={noop} onClose={noop} />)
  expect(h).toContain('この日は休みの日です。休みの日には入れられません')
  expect(h).toMatch(/<button[^>]*disabled=""[^>]*>日程に入れる/)
  expect(h.split('この日は休みの日です').length).toBe(2) // 同じ理由は 1 回だけ
  const ok = html(<AddSheetBody input={SHEET} leaveDays={['2026-11-20']} onSubmit={noop} onClose={noop} />)
  expect(ok).not.toMatch(/<button[^>]*disabled=""[^>]*>日程に入れる/)
})
test('F-206: 引く休暇に残りを添える。付与日をまたぐときと付与日が未設定のときは名前だけ', () => {
  expect(html(<AddSheetBody input={SHEET} leaveDays={['2026-11-20']} onSubmit={noop} onClose={noop} />)).toContain('残り 9 日と 2 時間')
  expect(html(<AddSheetBody input={SHEET} leaveDays={['2027-04-28', '2027-05-06']} onSubmit={noop} onClose={noop} />)).not.toContain('（残り')
  expect(html(<AddSheetBody input={UNSET} leaveDays={['2026-11-20']} onSubmit={noop} onClose={noop} />)).not.toContain('（残り')
})
test('§5.3: 初めての入力でも、題の下に付与年の期間を出す', () => {
  const h = html(<GrantSheetBody input={UNSET} grantYearStart={null} onSubmit={noop} onClose={noop} />)
  expect(h).toContain('2026/4/1〜2027/3/31 の分')
})

test('§5・P-1: 3 つのモーダルの題は、開いたときに焦点を受ける（入力欄に焦点を入れない）', () => {
  const entry = SHEET.entries.find((e) => e.date === '2026-12-28')!
  const bodies = [
    <AddSheetBody key="add" input={SHEET} leaveDays={['2026-11-20']} onSubmit={noop} onClose={noop} />,
    <EntrySheetBody key="entry" input={SHEET} entry={entry} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />,
    <EntrySheetBody key="new" input={SHEET} entry={null} defaultDate="2026-11-16" onSubmit={noop} onRemove={noop} onClose={noop} />,
    <GrantSheetBody key="grant" input={UNSET} grantYearStart={null} onSubmit={noop} onClose={noop} />,
  ]
  for (const body of bodies) {
    const title = html(body).match(/<h2[^>]*>/)?.[0] ?? ''
    expect(title).toContain('tabindex="-1"')
    expect(title).toContain(`${SHEET_TITLE_ATTR}=""`)
  }
})

test('§5.1・R-13: 引く休暇の残りは種類ごとの付与年で数える。休む日がその種類の付与年をまたぐ種類は名前だけ', () => {
  const free = { id: 'free', name: 'フリーバカンス', days: 5, usable: null, grantDay: '01-01', together: true }
  const input = { ...SHEET, settings: { ...SHEET.settings, leaveTypes: [...SHEET.settings.leaveTypes, free] } }
  const h = html(<AddSheetBody input={input} leaveDays={['2026-12-28', '2027-01-04']} onSubmit={noop} onClose={noop} />)
  expect(h).toContain('>有休（残り 9 日と 2 時間）</option>')
  expect(h).toContain('>フリーバカンス</option>')
})
test('R-13・§5.1: 引く休暇の付与される日が 01-01 で、休む日が付与年をまたぐと、未割り当ては付与年ごとの 2 行になる', () => {
  // 引く休暇の初期値は有休（無ければ先頭）。有休を置かず、付与される日が 01-01 の休暇の種類だけにして、その種類を引く休暇にする
  const free = { id: 'free', name: 'フリーバカンス', days: 5, usable: null, grantDay: '01-01', together: true }
  // 2026 年の付与年（2026-01-01〜12-31）に、その種類の予定の日程を 1 件入れておく
  const planned = { id: 'p', date: '2026-06-10', leaveTypeId: 'free', amount: { unit: 'day' }, title: '' } as const
  const input = { ...SHEET, settings: { ...SHEET.settings, leaveTypes: [free] }, entries: [...SHEET.entries, planned] }
  const h = html(<AddSheetBody input={input} leaveDays={['2026-12-28', '2027-01-04']} onSubmit={noop} onClose={noop} />)
  // 今の付与年は 2026 年（今日は 2026-11-15）、次の付与年は 2027 年。12/28 は前者、1/4 は後者に入る
  // 持ち分はどちらも 日数 5 × 所定労働時間 480 分 = 2400 分
  // 2026 年: 予定 1 日 = 480 分なので、足す前の未割り当ては 2400 - 480 = 1920 分（4 日）。1 日足すと 1920 - 480 = 1440 分（3 日）
  // 2027 年: 日程が無いので、足す前は 2400 分（5 日）。1 日足すと 2400 - 480 = 1920 分（4 日）
  const now = `${T.thisGrantYear} 4 日 → 3 日`
  const next = `${T.nextGrantYearLabel} 5 日 → 4 日`
  expect(h).toContain(now)
  expect(h).toContain(next)
  expect(h.indexOf(now)).toBeLessThan(h.indexOf(next)) // 古い付与年が先
  expect(h).not.toContain(`${T.unassigned} `)
})
test('F-104: 日程の種類が設定に無いときは、休暇の種類が有休だけでも理由を出す', () => {
  const entry = { id: 'x', date: '2026-12-28', leaveTypeId: 'summer', amount: { unit: 'day' }, title: '' } as const
  const h = html(<EntrySheetBody input={{ ...SHEET, entries: [...SHEET.entries, entry] }} entry={entry} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(h).toContain(errorText('unknownLeaveType'))
  expect(h).toMatch(/<button[^>]*disabled=""[^>]*>保存する/)
})

test('F-208・§5.1: 引く休暇の初期値は、使える期間に入り、休む量ぶんの未割り当てがある休暇。無ければ有休', () => {
  const summer = { id: 'summer', name: '夏季休暇', days: 1, usable: { start: '07-01', end: '09-30' }, grantDay: null, together: false } as const
  const input = { ...SHEET, settings: { ...SHEET.settings, leaveTypes: [...SHEET.settings.leaveTypes, summer] } }
  const h = html(<AddSheetBody input={input} leaveDays={['2027-09-24']} onSubmit={noop} onClose={noop} />)
  expect(h).toMatch(/<option value="summer" selected="">/)
  expect(h).toContain('夏季休暇（残り 1 日）')
  expect(h).toContain('未定 1 日 → 0 日')
  const two = html(<AddSheetBody input={input} leaveDays={['2027-09-21', '2027-09-22']} onSubmit={noop} onClose={noop} />)
  expect(two).toMatch(/<option value="paid" selected="">/)
})

test('F-212・§3.7・§5.1: まとめて取る休暇の候補から開くと、引く休暇の初期値はその種類。ふつうの経路では有休のまま', () => {
  const free = { id: 'free', name: 'フリーバカンス', days: 5, usable: null, grantDay: '01-01', together: true } as const
  const input = { ...SHEET, settings: { ...SHEET.settings, leaveTypes: [...SHEET.settings.leaveTypes, free] } }
  const days = ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08']
  const h = html(<AddSheetBody input={input} leaveDays={days} initialLeaveTypeId="free" onSubmit={noop} onClose={noop} />)
  expect(h).toContain('<option value="free" selected="">フリーバカンス（残り 5 日）</option>')
  expect(h).toContain('未定 5 日 → 0 日') // 2027 年の付与年。持ち分 2400 分、日程なし
  expect(h).toContain('12/26〜1/11 の 17連休')
  const plain = html(<AddSheetBody input={input} leaveDays={days} onSubmit={noop} onClose={noop} />)
  expect(plain).toContain('<option value="paid" selected="">有休（残り 9 日と 2 時間）</option>') // 4440 分
})
test('F-307・§5.2: 日を足すモーダルの「期間で足す」。初めは外れていて終わりの日が無い。直すときはチェックも無い', () => {
  const add = html(<EntrySheetBody input={SHEET} entry={null} defaultDate="2026-11-16" onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(add).toContain(T.rangeToggleLabel)
  expect(add).toMatch(/<label[^>]*min-h-11[^>]*><input type="checkbox"[^>]*h-5 w-5 accent-primary[^>]*\/>期間で足す<\/label>/)
  expect(add).not.toMatch(/type="checkbox"[^>]*checked=""/)
  expect(add).not.toContain(T.endDateLabel)
  expect(add.match(/type="date"/g)).toHaveLength(1)
  expect(add).toContain(T.amountLabel) // 外れているあいだは量の欄がある
  const entry = SHEET.entries.find((e) => e.date === '2026-12-28')!
  const edit = html(<EntrySheetBody input={SHEET} entry={entry} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(edit).not.toContain(T.rangeToggleLabel)
  expect(edit).not.toContain('type="checkbox"')
  expect(edit).not.toContain(T.endDateLabel)
})
test('F-307・F-306・§5.2: 期間で足すときの行。足す日、知らせ、未割り当て。連休は出さない', () => {
  const h = html(<EntryRangeLines preview={previewRange(SHEET, '2026-12-28', '2027-01-04', 'paid')} workMinutes={480} lastAddable="2027-09-30" />)
  expect(h).toContain('12/28(月)・12/29(火)・1/4(月) の 3日ぶんを足します')
  expect(h).toContain(T.overOneDay)
  expect(h).toContain('未定 4 日と 2 時間 → 1 日と 2 時間')
  expect(h).not.toContain('連休')
  const big = html(<EntryRangeLines preview={previewRange(SHEET, '2026-12-21', '2027-01-08', 'paid')} workMinutes={480} lastAddable="2027-09-30" />)
  expect(big).toContain('不足 7 日と 6 時間') // 12 日 = 5760 分。2040 − 5760 = −3720 分
  const far = html(<EntryRangeLines preview={previewRange(SHEET, '2027-09-27', '2027-10-01', 'paid')} workMinutes={480} lastAddable="2027-09-30" />)
  expect(far).toContain('この日は、まだ入れられません。2027年9月30日までの日を入れてください')
  expect(far).not.toContain('ぶんを足します')
  expect(html(<EntryRangeLines preview={previewRange(SHEET, '2026-11-24', '2026-11-19', 'paid')} workMinutes={480} lastAddable="2027-09-30" />)).toContain(errorText('endBeforeStart'))
})

test('F-307・§5.1: 期間が過ぎた付与年にかかると、その行は「未定（前の年の分）」、今日が入る付与年の行は「未定（今の年の分）」', () => {
  // 今日 2026-11-15、付与日 05-01。2026-04-27〜2026-05-08 の営業日 6 日のうち、4/27・4/28・4/30 が 2025-05-01 の付与年、
  // 5/1・5/7・5/8 が 2026-05-01 の付与年。前: 0 → 0 − 3 日 = 不足 3 日。今: 2040 分（4 日と 2 時間）→ 2040 − 1440 = 600 分（1 日と 2 時間）
  const h = html(<EntryRangeLines preview={previewRange(SHEET, '2026-04-27', '2026-05-08', 'paid')} workMinutes={480} lastAddable="2027-09-30" />)
  expect(h).toContain('未定（前の年の分） 0 日 → 不足 3 日')
  expect(h).toContain('未定（今の年の分） 4 日と 2 時間 → 1 日と 2 時間')
  expect(h).not.toContain(T.nextGrantYearLabel)
})
test('§5.1: 未割り当ての行は 1 つの部品で描く。1 行なら「未定」、2 行なら付与年ごとの見出し', () => {
  const one = html(<UnassignedLines deltas={[{ grantYearStart: '2026-05-01', before: 2040, after: 1560, position: 'current' }]} workMinutes={480} />)
  expect(one).toContain('未定 4 日と 2 時間 → 3 日と 2 時間')
  const two = html(
    <UnassignedLines
      deltas={[
        { grantYearStart: '2026-05-01', before: 2040, after: 1560, position: 'current' },
        { grantYearStart: '2027-05-01', before: 480, after: -480, position: 'next' },
      ]}
      workMinutes={480}
    />,
  )
  expect(two).toContain('未定（今の年の分） 4 日と 2 時間 → 3 日と 2 時間')
  expect(two).toContain('未定（次の年の分） 1 日 → 不足 1 日')
  expect(two).toContain('text-warn-ink')
})

const MANY = Array.from({ length: 5000 }, (_, i) => ({ id: `e${i}`, date: '2026-05-15', leaveTypeId: 'paid', amount: { unit: 'day' }, title: '' }) as const)
test('D-10: 名前の欄は 100 文字まで。日程が上限のときは理由を出して保存できない', () => {
  const h = html(<EntrySheetBody input={{ ...SHEET, entries: MANY }} entry={null} defaultDate="2026-11-16" onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(h).toContain('maxLength="100"')
  expect(h).toContain('日程は 5,000件までです。古い日程を消してから足してください')
  expect(h).toMatch(/<button[^>]*disabled=""[^>]*>保存する/)
})
test('D-10: M-1 も、予定の名前は 100 文字まで。日程が上限のときは理由を出して入れられない', () => {
  const h = html(<AddSheetBody input={{ ...SHEET, entries: MANY }} leaveDays={['2026-11-16']} onSubmit={noop} onClose={noop} />)
  expect(h).toContain('maxLength="100"')
  expect(h).toContain('日程は 5,000件までです。古い日程を消してから足してください')
  expect(h).toMatch(/<button[^>]*disabled=""[^>]*>日程に入れる/)
})

test('F-506・§5.2: 直すときは、これからの予定にだけ「Google カレンダーに追加」を出し、別のタブで開く', () => {
  const entry = SHEET.entries.find((e) => e.date === '2026-12-28')!
  const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=%E5%B9%B4%E6%9C%AB%E5%B9%B4%E5%A7%8B&dates=20261228/20261229'
  const h = html(<EntrySheetBody input={SHEET} entry={entry} defaultDate="2026-11-16" editCalendarUrl={url} onSubmit={noop} onRemove={noop} onClose={noop} />)
  expect(h).toContain('href="https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=%E5%B9%B4%E6%9C%AB%E5%B9%B4%E5%A7%8B&amp;dates=20261228/20261229"')
  expect(h).toContain('target="_blank"')
  expect(h).toContain('rel="noopener noreferrer"')
  expect(h).toContain(T.addToGoogleCalendar)
  const past = SHEET.entries.find((e) => e.date === '2026-11-02')! // 取得済み
  expect(html(<EntrySheetBody input={SHEET} entry={past} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />)).not.toContain(T.addToGoogleCalendar)
})

const tagsOf = (h: string, re: RegExp) => h.match(re) ?? []
const classesOf = (tag: string) => (tag.match(/class="([^"]*)"/)?.[1] ?? '').split(' ')
test('画面定義書 §5: ボタンの並びは、中身が収まらないときもモーダルの下端に残る（sticky）。左に置くボタンも同じ並びに入る', () => {
  const entry = SHEET.entries.find((e) => e.date === '2026-12-28')!
  const h = html(<EntrySheetBody input={SHEET} entry={entry} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />)
  const row = h.match(/<div class="([^"]*sticky[^"]*)"><div><button[^>]*>([^<]*)</)
  expect(row).not.toBeNull()
  expect(row![1]).toContain('bottom-0')
  expect(row![1]).toContain('bg-white')
  expect(row![2]).toBe(T.remove)
})
test('画面定義書 §5・§7: 日付の欄は幅に収まり（min-w-0・appearance-none）、高さ 44px 以上。選択の欄は高さを 44px に決める', () => {
  const h = html(<EntrySheetBody input={SHEET} entry={null} defaultDate="2026-11-16" onSubmit={noop} onRemove={noop} onClose={noop} />)
  const dates = tagsOf(h, /<input type="date"[^>]*>/g)
  expect(dates).toHaveLength(1) // 終わりの日は「期間で足す」を入れるまで出ない
  for (const d of dates) for (const c of ['appearance-none', 'min-w-0', 'min-h-11']) expect(classesOf(d)).toContain(c)
  const g = html(<GrantSheetBody input={UNSET} grantYearStart={null} onSubmit={noop} onClose={noop} />)
  const selects = tagsOf(g, /<select[^>]*>/g)
  expect(selects.length).toBeGreaterThan(0)
  for (const s of selects) expect(classesOf(s)).toContain('h-11')
})
test('画面定義書 §7: 短い数の欄は決めた幅で出し、w-full を付けない（単位の文字が折れないように）', () => {
  const minutesEntry = SHEET.entries.find((e) => e.amount.unit === 'minutes')!
  const entry = html(<EntrySheetBody input={SHEET} entry={minutesEntry} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />)
  const grant = html(<GrantSheetBody input={UNSET} grantYearStart={null} onSubmit={noop} onClose={noop} />)
  const numbers = [...tagsOf(entry, /<input type="number"[^>]*>/g), ...tagsOf(grant, /<input type="number"[^>]*>/g)]
  expect(numbers).toHaveLength(5) // 時間・分、1 年に付与される日数、この年に使える日数の日・時間
  for (const n of numbers) {
    expect(classesOf(n)).not.toContain('w-full')
    expect(classesOf(n).some((c) => c === 'w-20' || c === 'w-24')).toBe(true)
  }
})
test('画面定義書 §5: 焦点が下の欄に移っても、張り付けたボタンの並びの下に潜らないよう、モーダルに scroll-padding-bottom を付ける', () => {
  const h = html(
    <Sheet title="t" onClose={noop}>
      <p />
    </Sheet>,
  )
  const dialog = h.match(/<dialog[^>]*>/)![0]
  expect(classesOf(dialog)).toContain('scroll-pb-20')
})
test('画面定義書 §5: 付与日の月・日の選択は w-20 で出し、w-full を付けない。高さは h-11', () => {
  const g = html(<GrantSheetBody input={UNSET} grantYearStart={null} onSubmit={noop} onClose={noop} />)
  const selects = tagsOf(g, /<select[^>]*>/g)
  expect(selects).toHaveLength(2)
  for (const s of selects) {
    expect(classesOf(s)).toEqual(expect.arrayContaining(['w-20', 'h-11']))
    expect(classesOf(s)).not.toContain('w-full')
  }
})
test('画面定義書 §5: 日付の欄は右端にカレンダーの印を重ねる。印は読み上げない（aria-hidden）', () => {
  const h = html(<EntrySheetBody input={SHEET} entry={null} defaultDate="2026-11-16" onSubmit={noop} onRemove={noop} onClose={noop} />)
  const fields = h.match(/<span class="[^"]*date-field[^"]*"><input type="date"[^>]*>(<svg[^>]*>)/g) ?? []
  expect(fields).toHaveLength(1)
  for (const f of fields) {
    const svg = f.match(/<svg[^>]*>/)![0]
    expect(svg).toContain('aria-hidden="true"')
    expect(classesOf(svg)).toEqual(expect.arrayContaining(['pointer-events-none', 'absolute']))
    expect(classesOf(f.match(/<input[^>]*>/)![0])).toContain('pr-10')
  }
})

const CAL = 'https://calendar.google.com/calendar/render'
const linkTag = (h: string) => h.match(/<a [^>]*>Google カレンダーに追加<\/a>/)?.[0]
test('F-506・§5.1: 候補から入れるモーダルにリンクを出す。最初の日から最後の日までの 1 件', () => {
  const tag = linkTag(html(<AddSheetBody input={SHEET} leaveDays={['2026-12-28', '2026-12-29']} onSubmit={noop} onClose={noop} />))!
  expect(tag).toContain(`href="${CAL}?action=TEMPLATE&amp;text=%E6%9C%89%E4%BC%91&amp;dates=20261228/20261230"`)
  expect(tag).toContain('target="_blank"')
  expect(tag).toContain('rel="noopener noreferrer"')
  expect(tag).not.toContain('aria-disabled')
})
test('F-506・§5.1: 最後の日が今日より前なら、リンクは消さずに押せない見た目（aria-disabled、href と tabindex が無い）', () => {
  const tag = linkTag(html(<AddSheetBody input={SHEET} leaveDays={['2026-11-10']} onSubmit={noop} onClose={noop} />))!
  expect(tag).toContain('aria-disabled="true"')
  expect(tag).not.toContain('href')
  expect(tag).not.toContain('tabindex')
})
test('F-506・§5.1: 「日程に入れる」が押せないあいだ（会社の休日と重なる）は、リンクも押せない見た目', () => {
  const input = { ...SHEET, settings: { ...SHEET.settings, companyHolidays: [...SHEET.settings.companyHolidays, { kind: 'once', start: '2026-11-20', end: '2026-11-20' } as const] } }
  const h = html(<AddSheetBody input={input} leaveDays={['2026-11-20']} onSubmit={noop} onClose={noop} />)
  expect(h).toMatch(/<button[^>]*disabled=""[^>]*>日程に入れる/)
  const tag = linkTag(h)!
  expect(tag).toContain('aria-disabled="true"')
  expect(tag).not.toContain('href')
})
test('F-506・§5.2: 日を足すモーダルにもリンクを出す。保存できない状態のときは押せない見た目', () => {
  const add = (date: string) => html(<EntrySheetBody input={SHEET} entry={null} defaultDate={date} onSubmit={noop} onRemove={noop} onClose={noop} />)
  const ok = linkTag(add('2026-11-20'))!
  expect(ok).toContain(`href="${CAL}?action=TEMPLATE`)
  expect(ok).toContain('dates=20261120/20261121')
  expect(ok).not.toContain('aria-disabled')
  const rest = linkTag(add('2026-11-21'))! // 土曜は休みの日で保存できない
  expect(rest).toContain('aria-disabled="true"')
  expect(rest).not.toContain('href')
  expect(rest).not.toContain('tabindex')
  expect(linkTag(add('2026-11-13'))).toContain('aria-disabled="true"') // 最後の日が今日より前
})
test('F-506・§5.2: 直すときの条件は変わらない（editCalendarUrl が null なら行を出さない）', () => {
  const entry = SHEET.entries.find((e) => e.date === '2026-11-02')!
  expect(html(<EntrySheetBody input={SHEET} entry={entry} defaultDate="2026-11-16" editCalendarUrl={null} onSubmit={noop} onRemove={noop} onClose={noop} />)).not.toContain(T.addToGoogleCalendar)
})
