import Link from 'next/link'
import { T } from '@/app/texts'

export const metadata = { title: T.notFoundPageTitle }

/** 見つからないページ（S-4、画面定義書 §2.2）。無いアドレスを開いたときに出す */
export default function NotFound() {
  return (
    <main className="mx-auto max-w-[640px] space-y-4 px-4 py-8">
      <h1 className="text-lg font-bold">{T.notFoundTitle}</h1>
      <Link href="/" className="inline-flex min-h-11 items-center text-primary">
        {T.notFoundToMain}
      </Link>
    </main>
  )
}
