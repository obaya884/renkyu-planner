'use client'

import { useSyncExternalStore } from 'react'
import { isIosDevice } from '@/domain/view/lossNotice'

// D-16 (1)。iPhone・iPad で開いているか。サーバーの描画とハイドレーションでは false を使い、
// 記録が消えることの 1 行（§3.12）を最初の HTML に入れない。開いているあいだに変わるものではないので、知らせない
const subscribeNothing = () => () => {}
const onClient = () => isIosDevice({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints ?? 0 })
const onServer = () => false

export function useIosDevice(): boolean {
  return useSyncExternalStore(subscribeNothing, onClient, onServer)
}
