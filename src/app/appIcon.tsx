/**
 * アプリのアイコン（画面定義書 §7）。主色の地に、白いカレンダーの形。
 * カレンダーの中は 2 段。上の段はマスが 3 つ、下の段は 1 本の帯（両端が主色、まん中が候補の色）で、1 日休むと連休がつながることを表す。
 * ImageResponse の同梱の字体には日本語が無く、日本語を出すとビルドのときに Google Fonts から取りに行くので、文字は入れない
 */
/** globals.css の主色と同じ値（ImageResponse では CSS の変数を使えないので、ここにも持つ。tokens.test.ts が同じ値か確かめる） */
export const APP_THEME_COLOR = '#0f766e'
const CANDIDATE_COLOR = '#f59e0b'

/** 一辺 size の正方形のアイコンの中身。icon.tsx と apple-icon.tsx が ImageResponse に渡す */
export function AppIconArt({ size }: { size: number }) {
  const u = size / 16
  const radius = u * 0.3
  const cell = { width: u * 2, height: u * 1.6, borderRadius: radius, background: '#99f6e4' }
  // 帯の幅は、上の段（マス 3 つとすきま 2 つ）と同じ
  const part = { width: (u * 7.6) / 3, height: u * 1.6 }
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: APP_THEME_COLOR }}>
      <div style={{ width: u * 10, height: u * 9.5, display: 'flex', flexDirection: 'column', borderRadius: u * 1.2, background: '#ffffff', overflow: 'hidden' }}>
        <div style={{ height: u * 2.2, background: '#115e59' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: u * 0.8 }}>
          <div style={{ display: 'flex', gap: u * 0.8 }}>
            <div style={cell} />
            <div style={cell} />
            <div style={cell} />
          </div>
          <div data-bar="" style={{ display: 'flex' }}>
            <div style={{ ...part, background: APP_THEME_COLOR, borderRadius: `${radius}px 0 0 ${radius}px` }} />
            <div style={{ ...part, background: CANDIDATE_COLOR }} />
            <div style={{ ...part, background: APP_THEME_COLOR, borderRadius: `0 ${radius}px ${radius}px 0` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
