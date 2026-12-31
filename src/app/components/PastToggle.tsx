import { T } from '@/app/texts'

/** PC の過ぎた四半期の入口（§4）。押すと、すぐ下に過ぎた四半期の節を並べる。開いているあいだは、閉じるボタンになる */
export function PastToggle({ open, onToggle }: Readonly<{ open: boolean; onToggle: () => void }>) {
  return (
    <button type="button" aria-expanded={open} onClick={onToggle} className="hidden min-h-11 shrink-0 text-sm text-primary lg:block">
      {open ? T.hidePast : T.viewPast}
    </button>
  )
}
