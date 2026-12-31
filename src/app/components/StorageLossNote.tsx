import Link from 'next/link'
import { T } from '@/app/texts'

/** F-509・§3.12。記録が消えることの 1 行。出すかどうかは呼ぶ側が決める（D-16） */
export function StorageLossNote() {
  return (
    <p className="text-sm text-sub">
      {T.storageLossNote}
      <Link href="/settings#transfer" className="ml-1 inline-flex min-h-11 items-center text-primary">
        {T.storageLossGo}
      </Link>
    </p>
  )
}
