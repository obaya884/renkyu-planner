'use client'

import { useSyncExternalStore } from 'react'
import { isIosBrowser } from '@/domain/view/lossNotice'

// D-16 (1)・(2)。iPhone・iPad のブラウザで開いているか。サーバーの描画とハイドレーションでは false を使い、
// 記録が消えることの 1 行（§3.12）を最初の HTML に入れない。開いているあいだに変わるものではないので、知らせない
const subscribeNothing = () => () => {}
const onClient = () => {
  const nav = navigator as Navigator & { standalone?: boolean }
  return isIosBrowser({
    userAgent: nav.userAgent,
    maxTouchPoints: nav.maxTouchPoints ?? 0,
    standalone: nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true,
  })
}
const onServer = () => false

export function useIosBrowser(): boolean {
  return useSyncExternalStore(subscribeNothing, onClient, onServer)
}
