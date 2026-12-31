type Env = Readonly<{ isDev: boolean }>
type Header = Readonly<{ key: string; value: string }>

/**
 * CSP の値を作る（N-12、要件定義書 §2.1）。読み込み元と通信の相手を、自分のサイトに限る。
 * 全ページを静的に生成したままにするので、nonce は使わない。
 * 開発のときは、React が使う eval を許し、https への書き換えを付けない（LAN の http で実機から見るため）。
 */
export function contentSecurityPolicy({ isDev }: Env): string {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]
  if (!isDev) directives.push('upgrade-insecure-requests')
  return directives.join('; ')
}

/** 全ページに付けるヘッダー（N-12） */
export function securityHeaders(env: Env): readonly Header[] {
  return [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy(env) },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ]
}
