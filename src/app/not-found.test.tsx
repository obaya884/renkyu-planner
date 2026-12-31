import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { T } from '@/app/texts'
import NotFound, { metadata } from './not-found'

test('§2.2: 見つからないページは、題と、主な画面へのリンクを出す', () => {
  const html = renderToStaticMarkup(<NotFound />)
  expect(html).toContain(T.notFoundTitle)
  expect(html).toContain('href="/"')
  expect(html).toContain(T.notFoundToMain)
  expect(metadata.title).toBe(T.notFoundPageTitle)
})
