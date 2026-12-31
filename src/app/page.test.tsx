import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import Page from './page'

test('§4: 主な画面の本文の幅は最大 1200px で、画面の中央に置く', () => {
  const main = renderToStaticMarkup(<Page />).match(/<main class="([^"]*)"/)?.[1] ?? ''
  expect(main).toContain('max-w-[1200px]')
  expect(main).toContain('mx-auto')
})
