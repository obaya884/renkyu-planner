import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { APP_DESCRIPTION, APP_NAME, APP_TITLE, siteMetadata } from './site'

test('N-04: 題と説明文。共有したときも同じ題と説明文を出し、画像は大きく出す', () => {
  expect(siteMetadata.title).toBe(APP_TITLE)
  expect(siteMetadata.description).toBe(APP_DESCRIPTION)
  expect(siteMetadata.openGraph).toMatchObject({ title: APP_TITLE, description: APP_DESCRIPTION, siteName: APP_NAME, locale: 'ja_JP', type: 'website' })
  expect(siteMetadata.twitter).toMatchObject({ card: 'summary_large_image' })
})

test('N-04・§7: 共有用の画像は 1200×630 の PNG。代わりの文を添える', () => {
  const png = readFileSync(join(__dirname, 'opengraph-image.png'))
  expect(png.subarray(1, 4).toString('latin1')).toBe('PNG')
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  // ファイルの中身がそのままタグの値になるので、終わりに改行を入れない
  expect(readFileSync(join(__dirname, 'opengraph-image.alt.txt'), 'utf8')).toBe('連休プランナー。有給と祝日と会社の休みで、連休を計画')
})
