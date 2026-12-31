import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { APP_THEME_COLOR } from './appIcon'

const css = readFileSync(join(__dirname, 'globals.css'), 'utf8')
const tokens = Object.fromEntries([...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]))

/** WCAG の相対輝度 */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const WHITE = '#ffffff'

test('§7: 色の値は、画面定義書の表のとおり', () => {
  expect(tokens).toMatchObject({
    primary: '#0f766e',
    ink: '#1f2937',
    'card-head-ink': '#374151',
    sub: '#636b77',
    line: '#e5e7eb',
    card: '#f3f4f6',
    'rest-bg': '#fef2f2',
    'rest-ink': '#b91c1c',
    'company-bg': '#eef2ff',
    'company-ink': '#3730a3',
    'candidate-line': '#d97706',
    'candidate-bg': '#fef3c7',
    'has-bg': '#d1fae5',
    'has-ink': '#065f46',
    'warn-bg': '#fef3c7',
    'warn-ink': '#92400e',
    'none-bg': '#f3f4f6',
    'none-ink': '#636b77',
    'long-bg': '#ede9fe',
    'long-ink': '#5b21b6',
    'long-line': '#7c3aed',
    danger: '#b91c1c',
  })
})

test('§7: 文字と地のコントラスト比は 4.5 以上。主色は、白の上の文字にも、白い文字を載せる地にも使える', () => {
  const pairs: [string, string][] = [
    [tokens.primary, WHITE],
    [tokens.primary, tokens.card],
    [tokens.primary, tokens['primary-soft']],
    [tokens.ink, WHITE],
    [tokens.sub, WHITE],
    [tokens.sub, tokens.card],
    [tokens['card-head-ink'], tokens.card],
    [tokens['rest-ink'], tokens['rest-bg']],
    [tokens['company-ink'], tokens['company-bg']],
    [tokens.ink, tokens['candidate-bg']],
    [tokens['has-ink'], tokens['has-bg']],
    [tokens['warn-ink'], tokens['warn-bg']],
    [tokens['warn-ink'], tokens.card],
    [tokens['none-ink'], tokens['none-bg']],
    [tokens['long-ink'], tokens['long-bg']],
    [tokens['long-ink'], WHITE],
    [tokens.danger, WHITE],
  ]
  for (const [fg, bg] of pairs) expect(contrast(fg, bg), `${fg} / ${bg}`).toBeGreaterThanOrEqual(4.5)
})

test('§7: 枠は、まわりの地（白）とのコントラスト比を 3 以上にする（候補の枠、付与日の枠）', () => {
  // 候補の日は、枠と地の両方でまわりの白と分ける。枠と、枠の内側の地との比は問わない
  expect(contrast(tokens['candidate-line'], WHITE)).toBeGreaterThanOrEqual(3)
  expect(contrast(tokens['long-line'], WHITE)).toBeGreaterThanOrEqual(3)
})

test('§7: アイコンの地は主色', () => {
  expect(APP_THEME_COLOR).toBe(tokens.primary)
})
