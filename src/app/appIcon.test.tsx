import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { APP_THEME_COLOR, AppIconArt } from './appIcon'

test('§7: アイコンは、主色の地に白いカレンダー。上の段は薄い緑のマスが 3 つ、下の段は 1 本の帯で、まん中が候補の色', () => {
  const h = renderToStaticMarkup(<AppIconArt size={160} />)
  expect(h).toContain(`background:${APP_THEME_COLOR}`)
  expect(h.match(/background:#99f6e4/g)).toHaveLength(3)
  // 帯は 3 つの部分をすきまなく並べる。両端が主色、まん中が候補の色
  const bar = h.match(/<div data-bar="" style="([^"]*)">(.*?)<\/div><\/div>/)
  expect(bar).not.toBeNull()
  expect(bar?.[1]).not.toContain('gap')
  expect([...(bar?.[2] ?? '').matchAll(/background:(#[0-9a-f]{6})/g)].map((m) => m[1])).toEqual([APP_THEME_COLOR, '#f59e0b', APP_THEME_COLOR])
  // 文字は入れない
  expect(h.replace(/<[^>]+>/g, '')).toBe('')
})
