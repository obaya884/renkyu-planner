import { T } from '@/app/texts'

/** エラー画面（S-3、画面定義書 §2.1）。題と「もう一度試す」だけを出す */
export function ErrorScreen({ onRetry }: Readonly<{ onRetry: () => void }>) {
  return (
    <main className="mx-auto max-w-[640px] space-y-4 px-4 py-8">
      <h1 className="text-lg font-bold">{T.errorTitle}</h1>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-11 rounded-md border border-line bg-white px-3 py-2"
      >
        {T.errorRetry}
      </button>
    </main>
  )
}
