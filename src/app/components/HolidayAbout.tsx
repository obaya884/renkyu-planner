import { SECTION_CLASS, SECTION_HEADING_CLASS } from '@/app/components/SettingsRow'
import { HOLIDAY_LICENSE_URL, HOLIDAY_SOURCE_PARTS, HOLIDAY_SOURCE_URL, T, holidayAboutParts } from '@/app/texts'
import type { IsoDate } from '@/domain/shared/date'

/** §6 の「祝日について」。設定画面のいちばん下。サーバーで描き、最初の HTML に入れる */
export function HolidayAbout({ confirmedUntil }: { confirmedUntil: IsoDate }) {
  const text = holidayAboutParts(confirmedUntil)
  return (
    <section id="holidays" className={SECTION_CLASS}>
      <h2 className={SECTION_HEADING_CLASS}>{T.aboutHolidays}</h2>
      <p className="text-sm text-sub">
        {text.before}
        <a href={HOLIDAY_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline">
          {text.link}
        </a>
        {text.after}
      </p>
      {/* §6: 出典と、加工した旨（祝日データの利用規約 PDL1.0 が求める） */}
      <p className="mt-1 text-sm text-sub">
        {HOLIDAY_SOURCE_PARTS.before}
        <a href={HOLIDAY_LICENSE_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline">
          {HOLIDAY_SOURCE_PARTS.link}
        </a>
        {HOLIDAY_SOURCE_PARTS.after}
      </p>
    </section>
  )
}
