import Link from 'next/link'
import { T } from '@/app/texts'

/** 過ぎた四半期の画面（S-5）への入口（§3.10）。祝日の 1 行と同じ段の右端に置く。幅が足りないときは、下の行の右端に出る */
export function PastLink() {
  return (
    <Link href="/past" className="ml-auto inline-flex min-h-11 shrink-0 items-center text-sm text-primary">
      {T.viewPast}
    </Link>
  )
}
