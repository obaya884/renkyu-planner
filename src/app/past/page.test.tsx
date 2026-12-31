import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { T } from '@/app/texts'
import PastPage, { metadata } from './page'

test('§2.3: 過ぎた四半期の画面は、主な画面へ戻るリンクと題を出す。検索に載せない', () => {
  const html = renderToStaticMarkup(<PastPage />)
  expect(html).toContain('href="/"')
  expect(html).toContain(T.backToMain)
  expect(html).toContain(`>${T.pastTitle}</h1>`)
  expect(metadata.title).toBe(T.pastPageTitle)
  expect(metadata.robots).toEqual({ index: false })
})

test('§2.3: 記録を読み終えるまでは、節を出さない', () => {
  const html = renderToStaticMarkup(<PastPage />)
  expect(html).not.toContain('<section')
  expect(html).not.toContain(T.pastEmpty)
})
