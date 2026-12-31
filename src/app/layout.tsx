import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { analyticsEnabled } from './analytics'
import { APP_DESCRIPTION, APP_TITLE } from './site'
import './globals.css'

export const metadata: Metadata = {
  title: APP_TITLE,
  description: APP_DESCRIPTION,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body>
        {children}
        {/* アクセスの計測（N-05）。記録の中身は送らない */}
        {analyticsEnabled(process.env.NODE_ENV) && <Analytics />}
      </body>
    </html>
  )
}
