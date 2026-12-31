import { expect, test } from 'vitest'
import { contentSecurityPolicy, securityHeaders } from './securityHeaders'

test('N-12: 本番の CSP は、読み込み元と通信の相手を自分のサイトに限る', () => {
  expect(contentSecurityPolicy({ isDev: false })).toBe(
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  )
})

test('N-12: 開発のときは eval を許し、https への書き換えを付けない（LAN の http で実機から見るため）', () => {
  const csp = contentSecurityPolicy({ isDev: true })
  expect(csp).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'")
  expect(csp).not.toContain('upgrade-insecure-requests')
})

test('N-12: CSP のほかに、4 つのヘッダーを付ける', () => {
  const keys = securityHeaders({ isDev: false }).map((h) => h.key)
  expect(keys).toEqual(['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy'])
})

test('N-12: ヘッダーの値に改行を入れない', () => {
  for (const h of securityHeaders({ isDev: false })) expect(h.value).not.toMatch(/[\r\n]/)
})

test('N-12: カメラ、マイク、位置情報を使わないと伝える', () => {
  const policy = securityHeaders({ isDev: false }).find((h) => h.key === 'Permissions-Policy')
  expect(policy?.value).toBe('camera=(), microphone=(), geolocation=()')
})
