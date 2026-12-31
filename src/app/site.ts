import type { Metadata } from 'next'

export const APP_NAME = '連休プランナー'
export const APP_TITLE = '連休プランナー｜有給管理もできる休暇計画サービス'
export const APP_DESCRIPTION =
  '有給と祝日と会社の休みを組み合わせて、連休を計画できます。登録なしで使えます。'

/**
 * 題・説明文と、共有したときに出す内容（N-04）。layout.tsx がそのまま metadata にする。
 * 共有用の画像は opengraph-image.png（画面定義書 §7）で、Next.js が画像のタグを足す。X でも大きく出るよう、カードの種類を指定する
 */
export const siteMetadata: Metadata = {
  title: APP_TITLE,
  description: APP_DESCRIPTION,
  openGraph: { title: APP_TITLE, description: APP_DESCRIPTION, siteName: APP_NAME, locale: 'ja_JP', type: 'website' },
  twitter: { card: 'summary_large_image' },
}
