import Link from 'next/link'
import holidays from '@/data/holidays.json'
import { T } from '@/app/texts'
import { PastScreen } from './PastScreen'

export const metadata = { title: T.pastPageTitle, robots: { index: false } }

/** 過ぎた四半期の画面（S-5、画面定義書 §2.3）。ページは静的で、記録は端末で読む */
export default function PastPage() {
  return (
    <div className="min-h-dvh">
      <header className="flex items-center gap-3 border-b border-line bg-white px-4 py-3">
        <Link href="/" className="inline-flex min-h-11 items-center text-primary">
          {T.backToMain}
        </Link>
        <h1 className="text-lg font-bold">{T.pastTitle}</h1>
      </header>
      <PastScreen holidays={holidays} />
    </div>
  )
}
