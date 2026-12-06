import { describe, expect, it } from 'vitest'
import { quickCheck } from '../shared/rules'
import { segmentText } from '../shared/check'

describe('quickCheck（求人票）', () => {
  it('年齢・性別の限定を拾う', () => {
    const cats = quickCheck('営業マン募集。35歳まで。20代活躍中').map((f) => f.category)
    expect(cats).toContain('年齢制限')
    expect(cats).toContain('性別の限定')
  })
  it('時刻を年齢と誤認しない', () => {
    expect(quickCheck('勤務時間 9:00〜18:00').some((f) => f.category === '年齢制限')).toBe(false)
  })
  it('必要項目がそろっていれば書き漏れを出さない', () => {
    const full = `業務内容：一般事務（変更の範囲：会社の定める業務）。勤務地：本社（変更の範囲：本社および各営業所）。
月給22万円。勤務時間 9:00〜18:00（休憩60分）。完全週休2日制。残業 月10時間程度。
雇用保険・健康保険・厚生年金・労災保険。期間の定めなし、試用期間3か月。屋内禁煙。`
    expect(quickCheck(full).filter((f) => f.level === 'missing')).toEqual([])
  })
  it('書き漏れはハイライト対象にしない', () => {
    const f = quickCheck('月給20万円')
    expect(f.some((x) => x.level === 'missing')).toBe(true)
    expect(segmentText('月給20万円', f).every((s) => !s.level)).toBe(true)
  })
})
