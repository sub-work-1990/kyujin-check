/** チェック結果の共通型と、本文中の指摘箇所を色付けするための分割処理 */
/** ng=要修正、caution=要確認、missing=書き漏れ（本文に該当箇所がない） */
export type Level = 'ng' | 'caution' | 'missing'

export interface Finding {
  quote: string
  level: Level
  category: string
  reason: string
  suggestion: string
}

export interface CheckResult {
  summary: string
  findings: Finding[]
  rewrite: string
}

export interface Segment {
  text: string
  level?: Level
  index?: number
}

/** 本文を指摘箇所ごとに区切る（重なる指摘は先に出たものを優先） */
export function segmentText(text: string, findings: Pick<Finding, 'quote' | 'level'>[]): Segment[] {
  const ranges: { start: number; end: number; level: Level; index: number }[] = []
  findings.forEach((f, index) => {
    const q = f.quote.trim()
    if (!q || f.level === 'missing') return
    let from = 0
    while (true) {
      const start = text.indexOf(q, from)
      if (start < 0) break
      const end = start + q.length
      if (!ranges.some((r) => start < r.end && end > r.start)) ranges.push({ start, end, level: f.level, index })
      from = end
    }
  })
  ranges.sort((a, b) => a.start - b.start)
  const out: Segment[] = []
  let pos = 0
  for (const r of ranges) {
    if (r.start > pos) out.push({ text: text.slice(pos, r.start) })
    out.push({ text: text.slice(r.start, r.end), level: r.level, index: r.index })
    pos = r.end
  }
  if (pos < text.length) out.push({ text: text.slice(pos) })
  return out
}
