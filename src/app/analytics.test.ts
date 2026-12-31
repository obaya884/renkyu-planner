import { expect, test } from 'vitest'
import { analyticsEnabled } from './analytics'

test('N-05・N-12: 計測の部品は、本番のビルドでだけ置く（開発のときは、外のドメインのスクリプトを読み込ませない）', () => {
  expect(analyticsEnabled('production')).toBe(true)
  expect(analyticsEnabled('development')).toBe(false)
  expect(analyticsEnabled('test')).toBe(false)
  expect(analyticsEnabled(undefined)).toBe(false)
})
