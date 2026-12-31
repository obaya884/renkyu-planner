'use client'

import { ErrorScreen } from '@/app/components/ErrorScreen'
import { APP_TITLE } from './site'
import './globals.css'

/** ルートのレイアウトの例外を受ける（N-11）。レイアウトの代わりに、自分で html と body を持つ */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ja">
      <body>
        <title>{APP_TITLE}</title>
        <ErrorScreen onRetry={retry} />
      </body>
    </html>
  )
}
