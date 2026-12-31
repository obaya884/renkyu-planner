import { type IsoDate, quarterStart } from '@/domain/shared/date'
import type { Candidate } from './findCandidates'

/** settled は日程を入れた組か（R-21） */
export type CandidateGroup = Readonly<{ core: IsoDate; quarterStart: IsoDate; settled: boolean; candidates: readonly Candidate[] }>

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/** 効率（並びの日数 ÷ 休む日数）の比較。大きいほうが負。分数のまま比べて誤差を避ける */
function byEfficiencyDesc(a: Candidate, b: Candidate): number {
  return b.run.days * a.leaveDays.length - a.run.days * b.leaveDays.length
}

/** 組の中で最も効率のよい候補。同じなら休む日数の少ないもの、さらに同じなら休む最初の日が早いもの（R-6） */
export function bestCandidate(group: Pick<CandidateGroup, 'candidates'>): Candidate {
  return [...group.candidates].sort(
    (a, b) => byEfficiencyDesc(a, b) || a.leaveDays.length - b.leaveDays.length || cmp(a.leaveDays[0], b.leaveDays[0]),
  )[0]
}

/**
 * R-5〜R-7・R-21: 核でまとめ、四半期の早い順に並べる。四半期の中は、日程を入れた組をそうでない組のあとに置き、それぞれの中は組の最良効率の大きい順。
 * isSettled は核が日程を入れた組のものか（R-21）。渡さなければ、どの組もそうでないとする
 */
export function groupCandidates(cands: readonly Candidate[], isSettled: (core: IsoDate) => boolean = () => false): CandidateGroup[] {
  const byCore = new Map<IsoDate, Candidate[]>()
  for (const c of cands) byCore.set(c.core, [...(byCore.get(c.core) ?? []), c])

  const groups = [...byCore].map(([core, list]) => {
    const best = bestCandidate({ candidates: list })
    const candidates = [...list].sort(
      (a, b) => a.leaveDays.length - b.leaveDays.length || b.run.days - a.run.days || cmp(a.leaveDays[0], b.leaveDays[0]),
    )
    return { group: { core, quarterStart: quarterStart(best.leaveDays[0]), settled: isSettled(core), candidates } as CandidateGroup, best }
  })

  return groups
    .sort(
      (a, b) =>
        cmp(a.group.quarterStart, b.group.quarterStart) ||
        Number(a.group.settled) - Number(b.group.settled) ||
        byEfficiencyDesc(a.best, b.best) ||
        cmp(a.group.core, b.group.core),
    )
    .map((g) => g.group)
}
