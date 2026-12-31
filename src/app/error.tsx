'use client'

import { ErrorScreen } from '@/app/components/ErrorScreen'

/** 画面を描く途中の例外を受けて、エラー画面（S-3）を出す（N-11）。例外の中身は画面に出さない */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen onRetry={retry} />
}
