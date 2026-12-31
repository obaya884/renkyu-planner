import Link from 'next/link'
import { T } from '@/app/texts'

/** F-509・§3.12。記録が消えることの 1 行。出すかどうかは呼ぶ側が決める（D-16）。リンクの押せる高さの取り方は、祝日の 1 行（HolidayNote）と同じ */
export function StorageLossNote() {
  return (
    <p className="text-sm text-sub">
      {T.storageLossNote}
      <Link href="/settings#transfer" className="ml-1 py-3.5 text-primary">
        {T.storageLossGo}
      </Link>
    </p>
  )
}
