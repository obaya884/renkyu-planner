/**
 * アクセスの計測（Vercel の Web Analytics）の部品を置くかどうか（N-05、N-12）。
 * 本番のビルドでは、自分のサイトの `/_vercel/insights/` からスクリプトを読み込む。
 * 開発のときは、部品が外のドメイン（va.vercel-scripts.com）のデバッグ用スクリプトを読み込もうとするので、置かない。
 */
export function analyticsEnabled(nodeEnv: string | undefined): boolean {
  return nodeEnv === 'production'
}
