'use client'

import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { moreBelowText } from '@/app/texts'
import { type ScrollHint, columnMinHeight, gutterGap, scrollHint } from '@/domain/view/scrollHint'

/** ボタンで 1 画面ぶん送るときに、前の画面と重ねる高さ（px）。下の端のぼかしに隠れていたカードが見える位置まで送る */
const PAGE_OVERLAP = 96

/** 出したままのスクロールバー（幅 8px）。この書き方ができるブラウザ（Chrome・Safari）にだけ効く */
const SCROLLBAR =
  'lg:[&::-webkit-scrollbar]:w-2 lg:[&::-webkit-scrollbar-track]:rounded-full lg:[&::-webkit-scrollbar-thumb]:rounded-full lg:[&::-webkit-scrollbar-thumb]:bg-scroll-thumb'
/** 溝の色。列の中に続きがあるあいだだけ付ける */
const SCROLLBAR_TRACK = 'lg:[&::-webkit-scrollbar-track]:bg-card'
/**
 * スクロールバーの場所をいつも空け（続きが無い四半期でもカードの幅を変えない）、枠を右へ 16px はみ出させてカードの外に置く
 * （はみ出した 16px ＝ カードとのすきま 8px ＋ スクロールバー 8px。カードの右の端が、ほかの節とそろう）。
 * すきまは、測ったスクロールバーの幅から決める（gutterGap）。iPad の Safari は、上の書き方ができると答えるのに
 * スクロールバーが場所を取らないので、8px と決め打ちにするとカードが 8px 右に出る。
 * 出したままにできないブラウザ（Firefox）では、枠を列の幅のままにして、ブラウザのスクロールバーに任せる
 */
const GUTTER =
  'lg:overflow-y-auto lg:right-0 supports-[selector(::-webkit-scrollbar)]:lg:overflow-y-scroll supports-[selector(::-webkit-scrollbar)]:lg:-right-4 supports-[selector(::-webkit-scrollbar)]:lg:pr-[var(--candidates-gutter,8px)]'

/**
 * §4・F-511 の「あと N 組 ↓」のボタン。Tab では止めない: 下まで送ると消えるので、止めるとキーボードの位置が失われる。
 * キーボードでは、列の中の「入れる」をたどれば列が送られる
 */
export function MoreBelowButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button type="button" tabIndex={-1} onClick={onClick} className="pointer-events-auto rounded-full border border-line bg-white px-4 py-1.5 text-xs font-bold text-primary shadow-md">
      {moreBelowText(count)}
    </button>
  )
}

/**
 * §4・F-511。PC の候補の列。列の高さを左の列に合わせ（下限は columnMinHeight。測る前は 480px）、
 * head（見出しと凡例）は動かさず、カードの並び（children）だけを列の中でスクロールする。スマホでは縦に流すだけ。
 * スクロールできることは、出したままのスクロールバー、「あと N 組 ↓」のボタン、上の影で伝える
 */
export function CandidateColumn({ head, children }: { head: ReactNode; children: ReactNode }) {
  const headRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const [hint, setHint] = useState<ScrollHint>({ below: 0, scrolled: false })
  const [minHeight, setMinHeight] = useState<number | null>(null)
  const [gutter, setGutter] = useState<number | null>(null)

  useLayoutEffect(() => {
    const headEl = headRef.current
    const scroll = scrollRef.current
    const cards = cardsRef.current
    if (headEl === null || scroll === null || cards === null) return
    const update = () => {
      setMinHeight(columnMinHeight(Math.ceil(headEl.offsetHeight + cards.offsetHeight)))
      setGutter(gutterGap(scroll.offsetWidth - scroll.clientWidth))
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

  // 中身が枠からはみ出していれば、下に続きがあるか、もう下に送ってあるかのどちらか
  const scrollable = hint.below > 0 || hint.scrolled
  const pageDown = () => {
    const scroll = scrollRef.current
    if (scroll !== null) scroll.scrollBy({ top: scroll.clientHeight - PAGE_OVERLAP })
  }

  return (
    <div
      className="lg:relative lg:min-h-[var(--candidates-min-height,480px)]"
      style={minHeight === null ? undefined : ({ '--candidates-min-height': `${minHeight}px` } as CSSProperties)}
    >
      <div className="lg:absolute lg:inset-0 lg:flex lg:flex-col">
        <div ref={headRef}>{head}</div>
        <div className="lg:relative lg:min-h-0 lg:flex-1">
          <div
            ref={scrollRef}
            data-scroll="candidates"
            style={gutter === null ? undefined : ({ '--candidates-gutter': `${gutter}px` } as CSSProperties)}
            className={`lg:absolute lg:inset-y-0 lg:left-0 ${GUTTER} lg:scroll-pb-16 motion-safe:lg:scroll-smooth ${SCROLLBAR}${scrollable ? ` ${SCROLLBAR_TRACK}` : ''}`}
          >
            <div ref={cardsRef} className="space-y-3.5">
              {children}
            </div>
          </div>
          {hint.scrolled && <div aria-hidden data-scroll-shadow className="pointer-events-none absolute inset-x-0 top-0 hidden h-3 bg-gradient-to-b from-black/10 lg:block" />}
          {hint.below > 0 && (
            // 高さ 64px のぼかし。キーボードでたどった先がこの下に隠れないよう、枠に同じ高さの scroll-padding を付けてある
            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-16 items-end justify-center bg-gradient-to-t from-white via-white/90 pb-2 lg:flex">
              <MoreBelowButton count={hint.below} onClick={pageDown} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
