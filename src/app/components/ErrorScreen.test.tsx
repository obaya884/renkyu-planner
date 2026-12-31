import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { T } from '@/app/texts'
import { ErrorScreen } from './ErrorScreen'

test('N-11: エラー画面は、題と、もう一度試すボタンだけを出す', () => {
  const html = renderToStaticMarkup(<ErrorScreen onRetry={() => {}} />)
  expect(html).toContain(T.errorTitle)
  expect(html).toContain(`<button type="button"`)
  expect(html).toContain(T.errorRetry)
  expect(html).not.toContain('<a ')
})
