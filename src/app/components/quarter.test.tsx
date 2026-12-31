import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { planningQuarters } from '@/domain/quarters/quarters'
import { SHEET, UNSET } from '@/domain/view/fixture'
import { buildQuarterViews } from '@/domain/view/quarterView'
import { buildSummary } from '@/domain/view/summary'
import { T } from '@/app/texts'
import { MoreBelowButton } from './CandidateColumn'
import { CandidateList } from './CandidateList'
import { EntryList } from './EntryList'
import { MonthCalendar } from './MonthCalendar'
import { PastLink } from './PastLink'
import { QuarterSection } from './QuarterSection'
import { QuarterTabs } from './QuarterTabs'
import { StaticCandidates } from './StaticCandidates'
import { StickySummary } from './StickySummary'
import { TogetherList } from './TogetherList'

const qs = planningQuarters('2026-11-15')
const [q4, , q2] = buildQuarterViews(SHEET, qs)
const noop = () => {}
const html = (el: React.ReactElement) => renderToStaticMarkup(el)

test('F-502・F-108: 月カレンダーは月曜始まりで、印を data-mark に持つ。設定で日曜始まりになる', () => {
  const h = html(<MonthCalendar month={q4.months[1]} />)
  expect(h.replace(/<[^>]+>/g, '')).toContain('月火水木金土日')
  const sunday = buildQuarterViews({ ...SHEET, settings: { ...SHEET.settings, weekStart: 'sunday' } }, qs)[0].months[1]
  expect(html(<MonthCalendar month={sunday} />).replace(/<[^>]+>/g, '')).toContain('日月火水木金土')
  expect(h).toContain('11月')
  expect(h).toMatch(/data-mark="done"[^>]*>2</)
  expect(h).toMatch(/data-mark="candidate"[^>]*>20</)
  expect(h).not.toContain('<button')
})
const text = (h: string) => h.replace(/<[^>]+>/g, '')
const headings = (h: string) => [...h.matchAll(/<h4[^>]*>([^<]*)<\/h4>/g)].map((m) => m[1])
/** 「〜を休む」を含む候補 1 件の行（li）の HTML */
const rowOf = (h: string, take: string) => h.split('<li').find((x) => x.includes(`>${take}<`)) ?? ''
const kindsOf = (row: string) => [...row.matchAll(/data-kind="([a-z]+)"/g)].map((m) => m[1])
const candidateList = (v: typeof q4) => html(<CandidateList groups={v.groups} monthGaps={v.monthGaps} workMinutes={480} onAdd={noop} />)

test('F-203・§3.7: 組ごとに見出しつきのカード。最良の候補は 1 件 1 行、残りはカードのいちばん下の開く行', () => {
  const h = candidateList(q4)
  // q4 の組は 11/23（1 日で 4 連休）と 12/30（12/28・29 に日程があるので、あとに並ぶ。R-21）。SHEET の会社の休日には名前が無い
  expect(headings(h)).toEqual(['11/23(月) 勤労感謝の日 のまわり', '会社の休日（12/30〜1/3）のまわり'])
  expect(h).toContain('>11/20(金) を休む<')
  expect(h).toContain('>11/24(火) を休む<')
  expect(h).toContain('もっと多く休む取り方（7）')
  // 11/23 の組の残りは 5 連休以上を含む（長めの色）。最長の日数を「最長 N連休」で出す
  expect(h).toMatch(/<span[^>]*bg-long-bg[^>]*text-long-ink[^>]*>最長 \d+連休<\/span>/)
  expect(h).toContain('<details')
  expect(h.indexOf('>11/20(金) を休む<')).toBeLessThan(h.indexOf('>12/25(金) を休む<')) // 組の順（R-7・R-21）のまま描く
  expect(h.indexOf('もっと多く休む取り方')).toBeGreaterThan(h.indexOf('>11/24(火) を休む<')) // カードのいちばん下
})
test('§3.7・F-204: 上の行の右に連休の日数。5 連休以上は長めの色の文字で、「長め」の札は付けない', () => {
  const h = candidateList(q4)
  expect(rowOf(h, '11/20(金) を休む')).toMatch(/<b[^>]*>4連休<\/b>/)
  expect(rowOf(h, '11/20(金) を休む')).not.toContain('text-long-ink')
  expect(rowOf(h, '12/25(金) を休む')).toMatch(/<b[^>]*text-long-ink[^>]*>10連休<\/b>/)
  expect(text(h)).not.toContain('長め')
})
test('§3.7・F-202: 日の並び。休む日、土日・祝日、会社の休日、予定を data-kind に持ち、期間の文字は出さない', () => {
  const h = candidateList(q4)
  // 11/20(金) 休む日、11/21(土)・11/22(日) 土日、11/23(月) 勤労感謝の日
  const nov = rowOf(h, '11/20(金) を休む')
  expect(kindsOf(nov)).toEqual(['take', 'off', 'off', 'off'])
  expect(nov).toContain('data-strip="normal"')
  expect(nov).toContain('w-[min(26px,') // 9 日以下も 26px を上限に行の幅に合わせて縮める
  // 12/25(金) 休む日、12/26・12/27 土日、12/28・12/29 予定、12/30〜1/3 会社の休日。10 日なので小さいマス
  const dec = rowOf(h, '12/25(金) を休む')
  expect(kindsOf(dec)).toEqual(['take', 'off', 'off', 'planned', 'planned', 'company', 'company', 'company', 'company', 'company'])
  expect(dec).toContain('data-strip="small"')
  expect(dec).toContain('--days:10')
  expect(text(nov)).toContain('金20土21日22月23')
  expect(text(h)).not.toContain('11/20〜11/23')
})
test('§3.7・F-212: まとめて取る休暇の日の並びは、行の連休の日', () => {
  const h = html(<TogetherList blocks={f4.together} onAdd={noop} />)
  // 12/19(土)〜1/3 の 16 日。休む日 5、土日 4、予定 2（12/28・12/29）、会社の休日 5（12/30〜1/3）
  const kinds = kindsOf(rowOf(h, '12/21(月)〜12/25(金) を休む'))
  expect(kinds).toHaveLength(16)
  expect(kinds.filter((k) => k === 'take')).toHaveLength(5)
  expect(kinds.filter((k) => k === 'off')).toHaveLength(4)
  expect(kinds.filter((k) => k === 'planned')).toHaveLength(2)
  expect(kinds.filter((k) => k === 'company')).toHaveLength(5)
})
test('§3.7: 日の並びは 1 つにまとめて読ませ、「入れる」はどの候補かを読ませる', () => {
  const nov = rowOf(candidateList(q4), '11/20(金) を休む')
  expect(nov).toContain('role="img" aria-label="11/20〜11/23 の 4連休。休む日は 11/20(金)"')
  expect(nov).toMatch(/aria-hidden="true"[^>]*data-strip/)
  expect(nov).toContain('aria-label="11/20(金) を休む 4連休 を日程に入れる"')
  expect(nov).toContain(`>${T.insert}</button>`)
  const free = rowOf(html(<TogetherList blocks={f4.together} onAdd={noop} />), '12/21(月)〜12/25(金) を休む')
  expect(free).toContain('aria-label="12/19〜1/3 の 16連休。休む日は 12/21(月)〜12/25(金)"')
  expect(free).toContain('aria-label="12/21(月)〜12/25(金) を休む 16連休 を日程に入れる"')
})
test('F-205・§3.7: 祝日のない月は、組のカードの下に「祝日のない月」のカード 1 枚。月ごとの開く行', () => {
  const [u4] = buildQuarterViews(UNSET, qs)
  const h = candidateList(u4)
  // UNSET の q4 の組は 11/23 と 1/1（12/31 を休む候補の四半期に置く。R-6）。12 月は祝日も会社の休日も無い（R-8）
  expect(headings(h)).toEqual(['11/23(月) 勤労感謝の日 のまわり', '1/1(金) 元日 のまわり', T.noHolidayMonths])
  expect(h).toContain('12月 金曜か月曜を休むと 3連休（8）')
  expect(h).toContain('>12/4(金) を休む<')
  // 12/4(金) を休むと 12/4〜12/6 の 3 連休（12/5・12/6 は土日）
  expect(rowOf(h, '12/4(金) を休む')).toMatch(/<b[^>]*>3連休<\/b>/)
  expect(h.indexOf('12月 金曜か月曜を休むと')).toBeLessThan(h.indexOf('>12/4(金) を休む<')) // 開く行の中
})
test('F-209・F-211・§3.7: 補足は並びの下。次の年の分を使う・足りない', () => {
  expect(candidateList(q2)).toContain(T.nextGrantYear)
  const tight = { ...SHEET, settings: { ...SHEET.settings, grantYears: { '2026-05-01': { grantDays: 10, entitlementMinutes: null } } } }
  const [t4] = buildQuarterViews(tight, qs)
  const nov = rowOf(candidateList(t4), '11/20(金) を休む')
  expect(nov).toContain('有休が 6 時間足りません')
  expect(nov.indexOf('有休が 6 時間足りません')).toBeGreaterThan(nov.indexOf('data-strip'))
})
test('F-304・F-305・R-17: 日程の行。連休の見出し、取得済み・予定、重なり', () => {
  const h = html(<EntryList blocks={q4.entries} workMinutes={480} onOpen={noop} onAddDay={noop} />)
  expect(h.split('12/26〜1/3 の ')).toHaveLength(2) // §3.8: 見出しだけ。各行の 2 行目には出さない
  expect(h).toContain('12/26〜1/3 の <span class="text-long-ink">9連休</span>')
  expect(h).toMatch(/10\/31〜11\/3 の 4連休/)
  expect(text(h)).not.toContain('長め') // §3.8: 「長め」の札は付けない
  expect(h).toContain('12/28(月)')
  expect(h).toContain('年末年始')
  expect(h).toContain('10/31〜11/3 の 4連休')
  const entries = [...SHEET.entries, { id: 'x', date: '2026-11-13', leaveTypeId: 'paid', amount: { unit: 'half' }, title: '通院' } as const, { id: 'y', date: '2026-11-23', leaveTypeId: 'paid', amount: { unit: 'day' }, title: '' } as const]
  const [v] = buildQuarterViews({ ...SHEET, entries }, qs)
  const h2 = html(<EntryList blocks={v.entries} workMinutes={480} onOpen={noop} onAddDay={noop} />)
  // §3.8: 過ぎた日（11/13）の行は、警告もボタンも無い、ふつうの取得済みの行。11/23 は予定
  const row = (day: string) => h2.slice(h2.indexOf(day), h2.indexOf('</li>', h2.indexOf(day)))
  expect(row('11/13(金)')).toContain(T.done)
  expect(row('11/13(金)')).not.toContain('text-warn-ink')
  expect(row('11/13(金)')).toContain('›')
  expect(row('11/23(月)')).toContain(T.planned)
  expect(h2).not.toContain('日付を過ぎています')
  expect(h2).not.toContain('取得済みにする')
  expect(h2).toContain(T.overlap)
})
test('F-403・F-508: 節の見出しと長めの休暇。過ぎた四半期は候補の欄を描かない', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const h = html(<QuarterSection view={q4} {...props} />)
  expect(h).toContain('2026年 10〜12月')
  expect(h).toContain('12/26〜1/3（9連休）')
  const [past] = buildQuarterViews(SHEET, planningQuarters('2026-11-15', -1))
  const hp = html(<QuarterSection view={past} {...props} />)
  expect(hp).not.toContain(T.candidates)
  expect(hp).toContain(T.addDay)
  expect(html(<QuarterSection view={q2} {...props} />)).toContain('前の年と同じ 14日で計算中')
})
test('§3.5・§4: 日程は候補の上（左の列のカレンダーの下）。過ぎた四半期でも日程が出る', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const h = html(<QuarterSection view={q4} {...props} />)
  const at = (label: string) => h.indexOf(`>${label}</h3>`)
  expect(at(T.entries)).toBeGreaterThan(-1)
  expect(at(T.candidates)).toBeGreaterThan(at(T.entries))
  expect(h.indexOf(T.addDay)).toBeLessThan(at(T.candidates))
  const [past] = buildQuarterViews(SHEET, planningQuarters('2026-11-15', -1))
  const hp = html(<QuarterSection view={past} {...props} />)
  expect(hp).toContain(`>${T.entries}<`)
})
test('§3.5・F-403: 長めの休暇の行は、どの状態でもラベル、札、期間の順。あり・まだ・なし', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const line = (view: typeof q4) => {
    const h = html(<QuarterSection view={view} {...props} />)
    return h.slice(h.indexOf('長めの休暇'), h.indexOf('</p>', h.indexOf('長めの休暇')))
  }
  const has = line(q4)
  expect(has).toMatch(/^長めの休暇<span[^>]*bg-has-bg[^>]*>あり<\/span>[^<]*12\/26〜1\/3（9連休）$/)
  const [, q1] = buildQuarterViews(SHEET, qs)
  expect(line(q1)).toMatch(/^長めの休暇<span[^>]*bg-warn-bg[^>]*>まだ<\/span>$/)
  const [none] = buildQuarterViews(SHEET, planningQuarters('2026-11-15', -3))
  expect(line(none)).toMatch(/^長めの休暇<span[^>]*bg-none-bg[^>]*text-none-ink[^>]*>なし<\/span>$/)
  const [pastHas] = buildQuarterViews(SHEET, planningQuarters('2026-11-15', -2))
  expect(line(pastHas)).toMatch(/^長めの休暇<span[^>]*bg-has-bg[^>]*>あり<\/span>[^<]*（\d+連休）$/)
  expect(html(<QuarterSection view={q1} {...props} />)).not.toContain('まだない')
})
test('§3.6: 付与日の 1 行。入力済みなら有休の日数を出す', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  expect(html(<QuarterSection view={q2} {...props} />)).toContain(T.enterGrant)
  const entered = { ...SHEET, settings: { ...SHEET.settings, grantYears: { ...SHEET.settings.grantYears, '2027-05-01': { grantDays: 16, entitlementMinutes: null } } } }
  const [, , e2] = buildQuarterViews(entered, qs)
  const h = html(<QuarterSection view={e2} {...props} />)
  expect(h).toContain('5/1 から次の年の分（有休 16日）')
  expect(h).not.toContain(T.enterGrant)
})
test('F-507・§3.4: タブ。年と月の 2 行。並びを動かすボタンは置かない', () => {
  const h = html(<QuarterTabs quarters={qs} selected={qs[0].start} onSelect={noop} />)
  expect(h).toContain('2026年')
  expect(h).toContain('10〜12月')
  expect(h).toContain('aria-selected="true"')
  expect(h.match(/<button/g)).toHaveLength(4)
})
test('§3.10: 過ぎた四半期の画面への入口は、/past へのリンク。スマホでも PC でも出す', () => {
  const h = html(<PastLink />)
  expect(h).toContain('href="/past"')
  expect(h).toContain(T.viewPast)
  expect(h).not.toMatch(/class="[^"]*\bhidden\b/)
})
test('§2.3: 過ぎた四半期の節は、PC で左にカレンダー、右に日程の 2 列。日程は右の列に入る', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  // 凡例（左の列の終わり）から日程の見出しまでのあいだで、左の列を閉じて次の列を開いているか
  const between = (h: string) => h.slice(h.indexOf('</ul>'), h.indexOf(`>${T.entries}</h3>`))
  const [past] = buildQuarterViews(SHEET, planningQuarters('2026-11-15', -1))
  expect(between(html(<QuarterSection view={past} {...props} />))).toContain('</div><div')
  expect(between(html(<QuarterSection view={q4} {...props} />))).not.toContain('</div><div')
})
test('§2.3・F-507: 過ぎた四半期の画面では、節の見出しがスマホでも張り付く。持ち分の 1 行は流れの中に張り付ける', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const [past] = buildQuarterViews(SHEET, planningQuarters('2026-11-15', -1))
  const h2 = (h: string) => /<h2 class="([^"]*)"/.exec(h)?.[1].split(' ') ?? []
  expect(h2(html(<QuarterSection view={past} {...props} />))).not.toContain('sticky')
  const always = h2(html(<QuarterSection view={past} {...props} stickyHeading belowSummary />))
  expect(always).toContain('sticky')
  expect(always).toContain('top-7')
  expect(h2(html(<QuarterSection view={past} {...props} stickyHeading />))).toContain('top-0')
  const line = html(<StickySummary summary={buildSummary(SHEET)} workMinutes={480} inFlow />)
  expect(line).toMatch(/class="[^"]*\bsticky\b/)
  expect(line).not.toContain('fixed')
})
test('§3.4: 持ち分の 1 行は不足のとき警告の色', () => {
  const s = buildSummary({ ...SHEET, settings: { ...SHEET.settings, grantYears: { '2026-05-01': { grantDays: 9, entitlementMinutes: null } } } })
  expect(html(<StickySummary summary={s} workMinutes={480} />)).toContain('text-warn-ink')
  expect(html(<StickySummary summary={buildSummary(SHEET)} workMinutes={480} />)).not.toContain('text-warn-ink')
})
test('F-401: 持ち分の 1 行は有休だけ。不足なら不足と出す。設定なしは出さない', () => {
  expect(html(<StickySummary summary={buildSummary(SHEET)} workMinutes={480} />)).toContain('有休 残り 9 日と 2 時間・未定 4 日と 2 時間')
  const s = buildSummary({ ...SHEET, settings: { ...SHEET.settings, grantYears: { '2026-05-01': { grantDays: 9, entitlementMinutes: null } } } })
  expect(html(<StickySummary summary={s} workMinutes={480} />)).toContain('不足 6 時間')
  expect(html(<StickySummary summary={buildSummary(UNSET)} workMinutes={480} />)).toBe('')
})
test('§3.4・§4・F-401: 持ち分の 1 行は PC でも隠さず、流れの外（fixed）に置く。節の見出しは、1 行が出ているあいだその下に張り付く', () => {
  const line = html(<StickySummary summary={buildSummary(SHEET)} workMinutes={480} />)
  expect(line).not.toContain('lg:hidden')
  expect(line).toContain('fixed')
  expect(line).toContain('h-7')
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  expect(html(<QuarterSection view={q4} {...props} belowSummary />)).toContain('lg:top-7')
  const top = html(<QuarterSection view={q4} {...props} belowSummary={false} />)
  expect(top).toContain('lg:top-0')
  expect(top).not.toContain('lg:top-7')
})

const freeType = { id: 'free', name: 'フリーバカンス', days: 5, usable: null, grantDay: '01-01', together: true } as const
const withFree = { ...SHEET, settings: { ...SHEET.settings, leaveTypes: [...SHEET.settings.leaveTypes, freeType] } }
const [f4, f1] = buildQuarterViews(withFree, qs)

test('F-212・§3.7: まとめて取る休暇の組。見出しつきのカード、先頭の 1 件、残りの開く行', () => {
  const h = html(<TogetherList blocks={f4.together} onAdd={noop} />)
  expect(headings(h)).toEqual(['フリーバカンス（5日）をまとめて取る'])
  expect(rowOf(h, '12/21(月)〜12/25(金) を休む')).toMatch(/<b[^>]*text-long-ink[^>]*>16連休<\/b>/)
  expect(text(h)).not.toContain('12/19〜1/3')
  expect(h).toContain('ほかの取り方（4）')
  expect(h).toContain('<details')
  expect(h).not.toContain(T.nextGrantYear)
  expect(h.indexOf('12/21(月)〜12/25(金)')).toBeLessThan(h.indexOf('ほかの取り方（4）'))
  expect(h.indexOf('ほかの取り方（4）')).toBeLessThan(h.indexOf('>11/16(月)〜11/20(金) を休む<'))
  expect(rowOf(h, '11/16(月)〜11/20(金) を休む')).toMatch(/>10連休<\/b>/)
  const n = html(<TogetherList blocks={f1.together} onAdd={noop} />)
  const jan = rowOf(n, '1/4(月)〜1/8(金) を休む')
  expect(jan).toMatch(/>17連休<\/b>/)
  expect(text(jan)).toContain(T.nextGrantYear)
})
test('§3.7: まとめて取る休暇の組は、ふつうの候補と祝日のない月の候補の下。種類が無ければ出さない', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const h = html(<QuarterSection view={f4} {...props} />)
  const heading = h.indexOf('フリーバカンス（5日）をまとめて取る')
  expect(heading).toBeGreaterThan(h.indexOf('>11/20(金) を休む<'))
  expect(heading).toBeGreaterThan(h.lastIndexOf('もっと多く休む取り方'))
  // 祝日のない月の候補は CandidateList の中の最後に出るので、組はその下になる（この fixture の 12 月には 1 日分の日程があり、祝日のない月の行は出ない）
  expect(html(<QuarterSection view={q4} {...props} />)).not.toContain('をまとめて取る')
})
test('§3.7: 候補の見出しのすぐ下に凡例。候補が無い四半期には出さない', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const h = html(<QuarterSection view={q4} {...props} />)
  const legend = h.indexOf('data-legend="candidates"')
  expect(legend).toBeGreaterThan(h.indexOf(`>${T.candidates}</h3>`))
  expect(legend).toBeLessThan(h.indexOf('<h4'))
  expect(text(h.slice(h.indexOf('>', legend) + 1, h.indexOf('<h4')))).toBe(`${T.restDays}${T.legendOff}${T.legendCompany}`)
  const none = html(<QuarterSection view={{ ...q4, groups: [], monthGaps: [], together: [], noCandidates: true }} {...props} />)
  expect(none).toContain(T.noCandidates)
  expect(none).not.toContain('data-legend="candidates"')
})

test('§3.7・F-204: 開く行の札。最長が 5 連休に届かないときも「最長 4連休」を灰色（なしの色）で出す', () => {
  const group = { ...q4.groups[0], restLongest: { days: 4, long: false } }
  const h = html(<CandidateList groups={[group]} monthGaps={[]} workMinutes={480} onAdd={noop} />)
  expect(h).toMatch(/<span[^>]*bg-none-bg[^>]*text-none-ink[^>]*>最長 4連休<\/span>/)
  expect(h).not.toContain('bg-long-bg')
})
test('§3.5・N-04: 最初の HTML の候補の一覧に「長め」の札は無い。5 連休以上は日数の文字が長めの色', () => {
  const cand = (days: number, leaveDay: string) => ({ leaveDays: [leaveDay], run: { start: leaveDay, end: leaveDay, days }, long: days >= 5, unconfirmed: false, core: leaveDay })
  const groups = [
    { core: '2026-11-20', quarterStart: '2026-10-01', settled: false, candidates: [cand(4, '2026-11-20')] },
    { core: '2026-12-25', quarterStart: '2026-10-01', settled: false, candidates: [cand(10, '2026-12-25')] },
  ]
  const h = html(<StaticCandidates groups={groups} confirmedUntil="2027-12-31" />)
  expect(text(h)).not.toContain('長め')
  expect(h).not.toContain('bg-long-bg')
  expect(h).toMatch(/4 連休/)
  expect(h).not.toMatch(/text-long-ink[^>]*>4 連休/)
  expect(h).toMatch(/text-long-ink[^>]*>10 連休/)
})

test('§3.6・§4: 月カレンダーの 1 マスは、スマホでは 18px まで・日付の字 11px、PC では 30px まで・日付の字 14px・曜日の字 12px', () => {
  const h = html(<MonthCalendar month={q4.months[1]} />)
  const cell = h.match(/<span class="([^"]*)"[^>]*>2</)?.[1] ?? ''
  expect(cell).toContain('max-w-[18px]')
  expect(cell).toContain('text-[11px]')
  expect(cell).toContain('lg:max-w-[30px]')
  expect(cell).toContain('lg:text-sm')
  const weekday = h.match(/<th class="([^"]*)"/)?.[1] ?? ''
  expect(weekday).toContain('text-[11px]')
  expect(weekday).toContain('lg:text-xs')
})
test('§4: PC では、四半期の節の左右の幅の比を 3：2 にする。過ぎた四半期の節も同じ（§2.3）', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const [past] = buildQuarterViews(SHEET, planningQuarters('2026-11-15', -1))
  for (const view of [q4, past]) {
    const h = html(<QuarterSection view={view} {...props} />)
    expect(h).toContain('lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]')
    expect(h).not.toContain('lg:grid-cols-2')
  }
})
test('§4: 張り付く持ち分の 1 行は、本文と同じ幅（最大 1200px）にそろえる', () => {
  const line = html(<StickySummary summary={buildSummary(SHEET)} workMinutes={480} />)
  expect(line).toContain('max-w-[1200px]')
  expect(line).not.toContain('max-w-[960px]')
})
test('§3.6: 3 つの月は上の端をそろえて並べ、月の高さを引き伸ばさない（週と週のあいだをどの月でも同じにする）', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const months = html(<QuarterSection view={q4} {...props} />).match(/<div class="([^"]*)"><table/)?.[1] ?? ''
  expect(months).toContain('grid-cols-3')
  expect(months).toContain('items-start')
})

test('F-213・§3.7: 日程を入れた組は、帯のすぐ下に「この連休を伸ばす取り方（N）」の開く行だけを置く。そうでない組のあとに並ぶ', () => {
  const h = candidateList(q4)
  // q4 の 12/30 の組は 12/28・29 に日程がある。11/23 の組には無い
  expect(headings(h)).toEqual(['11/23(月) 勤労感謝の日 のまわり', '会社の休日（12/30〜1/3）のまわり'])
  const card = h.slice(h.indexOf('会社の休日（12/30〜1/3）のまわり'))
  expect(card).toMatch(/^[^<]*<\/h4><details/) // 帯のすぐ下。開かずに見せる候補は無い
  expect(card).toContain('この連休を伸ばす取り方（9）')
  expect(card).toMatch(/<span[^>]*bg-long-bg[^>]*text-long-ink[^>]*>最長 12連休<\/span>/)
  expect(card).not.toContain('もっと多く休む取り方')
  // 候補の全部が開く行の中に、休む日数の少ない順で入る
  expect(card.indexOf('>12/25(金) を休む<')).toBeGreaterThan(card.indexOf('<summary'))
  expect(card.indexOf('>12/25(金) を休む<')).toBeLessThan(card.indexOf('>12/24(木)・12/25(金) を休む<'))
  expect([...card.matchAll(/<li/g)]).toHaveLength(9)
  // 日程を入れていない組は、今までどおり
  const nov = h.slice(0, h.indexOf('会社の休日（12/30〜1/3）のまわり'))
  expect(nov).toContain('もっと多く休む取り方（7）')
  expect(nov).not.toContain('この連休を伸ばす取り方')
})
test('F-511・§4: PC では候補の列を左の列の高さに合わせ、カードの並びだけを列の中でスクロールする。見出しと凡例は動かさない', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const h = html(<QuarterSection view={q4} {...props} />)
  const at = h.indexOf('data-scroll="candidates"')
  const scroll = h.match(/<div[^>]*data-scroll="candidates"[^>]*>/)?.[0] ?? ''
  expect(scroll).toContain('lg:absolute')
  expect(scroll).toContain('lg:overflow-y-auto')
  // 見出しと凡例は枠の前、カードは枠の中
  expect(h.indexOf(`>${T.candidates}</h3>`)).toBeLessThan(at)
  expect(h.indexOf('data-legend="candidates"')).toBeLessThan(at)
  expect(h.indexOf('<h4')).toBeGreaterThan(at)
  // 列の高さは 480px を下回らない。測ったあとは、計算した高さ（columnMinHeight）を当てる
  expect(h).toContain('lg:min-h-[var(--candidates-min-height,480px)]')
  // スマホでは今までどおり縦に流す（当てるクラスは全部 lg: 付き）
  expect(scroll.match(/class="([^"]*)"/)?.[1].split(' ').filter((c) => !c.includes('lg:'))).toEqual([])
})
test('F-511・§4: スクロールバーを出したままにし、動きを減らす設定の端末では動きを付けずに送る', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const scroll = html(<QuarterSection view={q4} {...props} />).match(/<div[^>]*data-scroll="candidates"[^>]*>/)?.[0] ?? ''
  expect(scroll).toContain('lg:[&amp;::-webkit-scrollbar]:w-2')
  expect(scroll).toContain('lg:[&amp;::-webkit-scrollbar-thumb]:bg-scroll-thumb')
  // スクロールバーの場所（8px）をいつも空け、カードの外に置く。続きが無い四半期でもカードの幅が変わらない。この出し方ができるブラウザにだけ当てる
  const can = 'supports-[selector(::-webkit-scrollbar)]:'
  expect(scroll).toContain(`${can}lg:overflow-y-scroll`)
  expect(scroll).toContain(`${can}lg:-right-4`)
  // カードとのすきまは、測ったスクロールバーの幅から決める（gutterGap）。測る前は 8px
  expect(scroll).toContain(`${can}lg:pr-[var(--candidates-gutter,8px)]`)
  expect(scroll).not.toContain('lg:pr-2')
  expect(scroll.match(/class="([^"]*)"/)?.[1].split(' ')).not.toContain('lg:-right-4')
  // 溝の色は、続きがあると分かってから付ける（最初の描画では付けない）
  expect(scroll).not.toContain('scrollbar-track]:bg-card')
  expect(scroll).toContain('motion-safe:lg:scroll-smooth')
})
test('F-511・§4: 最初の描画では、「あと N 組 ↓」のボタンと上の影を出さない（測ってから出す）', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const h = html(<QuarterSection view={q4} {...props} />)
  expect(text(h)).not.toMatch(/あと \d+ 組/)
  expect(h).not.toContain('data-scroll-shadow')
})
test('§4: 候補が無い四半期と、過ぎた四半期の節には、スクロールの枠を置かない', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const none = html(<QuarterSection view={{ ...q4, groups: [], monthGaps: [], together: [], noCandidates: true }} {...props} />)
  expect(none).not.toContain('data-scroll="candidates"')
  const [past] = buildQuarterViews(SHEET, planningQuarters('2026-11-15', -1))
  expect(past.past).toBe(true)
  expect(html(<QuarterSection view={past} {...props} />)).not.toContain('data-scroll="candidates"')
})

test('F-511・§4: 「あと 4 組 ↓」のボタン。Tab では止まらない（下まで送ると消えるので。キーボードでは、中の「入れる」をたどれば列が送られる）', () => {
  const h = html(<MoreBelowButton count={4} onClick={noop} />)
  expect(text(h)).toBe('あと 4 組 ↓')
  expect(h).toMatch(/<button[^>]*type="button"/)
  expect(h).toMatch(/<button[^>]*tabindex="-1"/)
})
test('F-511・§4: キーボードで列の中をたどるとき、下の端のぼかし（64px）に隠れない位置まで送る', () => {
  const props = { workMinutes: 480, onAdd: noop, onAddTogether: noop, onOpen: noop, onAddDay: noop, onEnterGrant: noop }
  const scroll = html(<QuarterSection view={q4} {...props} />).match(/<div[^>]*data-scroll="candidates"[^>]*>/)?.[0] ?? ''
  expect(scroll).toContain('lg:scroll-pb-16')
})
