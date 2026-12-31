'use client'

import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { moreBelowText } from '@/app/texts'
import { type ScrollHint, scrollHint } from '@/domain/view/scrollHint'

/** ボタンで 1 画面ぶん送るときに、前の画面と重ねる高さ（px）。下の端のぼかしに隠れていたカードが見える位置まで送る */
const PAGE_OVERLAP = 96

const SCROLLBAR =
  'lg:[&::-webkit-scrollbar]:w-2 lg:[&::-webkit-scrollbar-track]:rounded-full lg:[&::-webkit-scrollbar-track]:bg-card lg:[&::-webkit-scrollbar-thumb]:rounded-full lg:[&::-webkit-scrollbar-thumb]:bg-scroll-thumb'

/**
 * §4・F-511。PC の候補の列。列の高さを左の列に合わせ（480px を下回らない。候補の全部がそれより短ければ候補の高さまで）、
 * head（見出しと凡例）は動かさず、カードの並び（children）だけを列の中でスクロールする。スマホでは縦に流すだけ。
 * スクロールできることは、出したままのスクロールバー、「あと N 組 ↓」のボタン、上の影で伝える
 */
export function CandidateColumn({ head, children }: { head: ReactNode; children: ReactNode }) {
  const headRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const [hint, setHint] = useState<ScrollHint>({ below: 0, scrolled: false })
  const [height, setHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    const headEl = headRef.current
    const scroll = scrollRef.current
    const cards = cardsRef.current
    if (headEl === null || scroll === null || cards === null) return
    const update = () => {
      setHeight(Math.ceil(headEl.offsetHeight + cards.offsetHeight))
      setHint(
        scrollHint({
          scrollTop: scroll.scrollTop,
          scrollHeight: scroll.scrollHeight,
          clientHeight: scroll.clientHeight,
          viewBottom: scroll.getBoundingClientRect().bottom,
          cardBottoms: [...cards.querySelectorAll('[data-card]')].map((c) => c.getBoundingClientRect().bottom),
        }),
      )
    }
    update()
    scroll.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    for (const el of [headEl, scroll, cards]) observer.observe(el)
    return () => {
      scroll.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])

  const pageDown = () => {
    const scroll = scrollRef.current
    if (scroll !== null) scroll.scrollBy({ top: scroll.clientHeight - PAGE_OVERLAP })
  }

  return (
    <div
      className="lg:relative lg:min-h-[min(480px,var(--candidates-height,480px))]"
      style={height === null ? undefined : ({ '--candidates-height': `${height}px` } as CSSProperties)}
    >
      <div className="lg:absolute lg:inset-0 lg:flex lg:flex-col">
        <div ref={headRef}>{head}</div>
        <div className="lg:relative lg:min-h-0 lg:flex-1">
          {/* 右へ 16px はみ出させ、スクロールバーをカードの外に置く（カードの右の端を、ほかの節とそろえる） */}
          <div
            ref={scrollRef}
            data-scroll="candidates"
            className={`lg:absolute lg:inset-y-0 lg:left-0 lg:-right-4 lg:overflow-y-auto lg:pr-2 motion-safe:lg:scroll-smooth ${SCROLLBAR}`}
          >
            <div ref={cardsRef} className="space-y-3.5">
              {children}
            </div>
          </div>
          {hint.scrolled && <div aria-hidden data-scroll-shadow className="pointer-events-none absolute inset-x-0 top-0 hidden h-3 bg-gradient-to-b from-black/10 lg:block" />}
          {hint.below > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-16 items-end justify-center bg-gradient-to-t from-white via-white/90 pb-2 lg:flex">
              <button type="button" onClick={pageDown} className="pointer-events-auto rounded-full border border-line bg-white px-4 py-1.5 text-xs font-bold text-primary shadow-md">
                {moreBelowText(hint.below)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
