import type { Finding } from './check'

/**
 * 求人票の簡易チェック。ブラウザだけで動く即時チェック（LPのデモ・AIへのヒント）に使う。
 * 根拠：労働施策総合推進法9条（年齢制限の禁止）、男女雇用機会均等法5条、
 * 職業安定法5条の3・同施行規則4条の2（労働条件の明示。2024年4月から「変更の範囲」等が追加）、
 * 青少年の雇用の促進等に関する法律の指針（固定残業代の明示）、健康増進法（受動喫煙対策の明示）。
 */
export type Employment = 'regular' | 'part' | 'contract'

export const EMPLOYMENT_LABEL: Record<Employment, string> = {
  regular: '正社員',
  part: 'パート・アルバイト',
  contract: '契約社員・その他',
}

interface Rule {
  pattern: RegExp
  level: Finding['level']
  category: string
  reason: string
  suggestion: string
}

const RULES: Rule[] = [
  { pattern: /(\d{2})\s*(歳|才)\s*(まで|以下|未満|位まで|くらいまで)|(\d{2})\s*[〜~～-]\s*(\d{2})\s*(歳|才)(の方)?|(20|30|40)代(の方|まで|中心|活躍|歓迎)?|若手|若年層?|若い方|ヤング/g, level: 'ng', category: '年齢制限', reason: '募集・採用で年齢を制限することは原則禁止です（労働施策総合推進法9条）。長期キャリア形成のための若年者募集など例外に当たる場合は、その事由の明示が必要です。', suggestion: '「年齢不問」とし、求める経験・スキルで表現する（例外に当たる場合は「長期勤続によるキャリア形成のため35歳未満（例外事由3号イ）」のように事由を併記）' },
  { pattern: /男性(のみ|限定|歓迎|募集|優遇|向け)|女性(のみ|限定|歓迎|募集|優遇|向け|スタッフ募集)|主婦(さん)?(歓迎|限定|向け)?|ママさん|OL|営業マン|セールスマン|ガードマン|カメラマン|ウェイトレス|ウエイトレス|ウェイター|看護婦|保母|スチュワーデス|キッチンレディ|フロアレディ|男子|女子/g, level: 'ng', category: '性別の限定', reason: '性別を限定したり、一方の性を想定させる職種名を使ったりすることは原則禁止です（男女雇用機会均等法5条）。', suggestion: '性別を問わない表現に（例：「営業職」「警備スタッフ」「ホールスタッフ」「看護師」、「主婦歓迎」→「家事と両立しやすい」）' },
  { pattern: /日本人(のみ|限定)|外国人(不可|お断り|NG)|ネイティブ(のみ|限定)/g, level: 'caution', category: '国籍などによる限定', reason: '国籍で応募を制限することは、公正な採用選考の観点から避けるべきとされています。業務に必要な語学力などで表現してください。', suggestion: '「日本語での電話応対ができる方」など、業務上必要な能力で記載' },
  { pattern: /体力に自信のある男性|容姿端麗|美人|イケメン|未婚|独身(の方|者)/g, level: 'ng', category: '不適切な応募条件', reason: '業務に関係のない容姿・婚姻状況などを条件にする表現は不適切です。', suggestion: '削除するか、業務上必要な条件（例：「10kg程度の荷物を運ぶ作業あり」）に置き換え' },
  { pattern: /固定残業(代|手当)?|みなし残業(代|手当)?|定額残業(代)?/g, level: 'caution', category: '固定残業代', reason: '固定残業代を含む場合は「固定残業代を除いた基本給の額」「固定残業代の時間数と金額」「超過分を追加で支払う旨」の3点をすべて明示する必要があります。', suggestion: '「月給25万円（固定残業代：月20時間分 3万円を含む。超過分は別途支給）」' },
  { pattern: /(アットホーム|家族のような).{0,8}(職場|会社)|残業(ほぼ|ほとんど)?(なし|ゼロ)|ノルマ(なし|ゼロ)/g, level: 'caution', category: '実態との相違に注意', reason: '実態と異なる表示は職業安定法5条の4（的確な表示）に反するおそれがあります。実態どおりなら問題ありません。', suggestion: '可能なら数値で（例：「月平均残業5時間（2025年実績）」）' },
]

/** 明示が必要な主な項目（本文に見当たらなければ書き漏れの可能性として示す） */
const REQUIRED: { label: string; any: RegExp; reason: string; suggestion: string }[] = [
  { label: '業務内容の変更の範囲', any: /変更の範囲|業務の変更|(業務|仕事)内容.{0,10}変更/, reason: '2024年4月から、求人では「従事すべき業務の変更の範囲」の明示が必要です。', suggestion: '「（変更の範囲）会社の定める業務」' },
  { label: '就業場所の変更の範囲', any: /変更の範囲|勤務地.{0,10}変更|就業場所.{0,10}変更|転勤/, reason: '2024年4月から、求人では「就業場所の変更の範囲」の明示が必要です。', suggestion: '「（変更の範囲）本社および全国の営業所」「変更なし」' },
  { label: '賃金', any: /給与|月給|時給|日給|年俸|賃金|基本給/, reason: '賃金の明示は必須です。', suggestion: '「月給22万円〜28万円（経験・能力により決定）」' },
  { label: '就業時間・休憩', any: /勤務時間|就業時間|就労時間|休憩|\d{1,2}[:：]\d{2}\s*[〜~～-]/, reason: '始業・終業の時刻と休憩時間の明示が必要です。', suggestion: '「9:00〜18:00（休憩60分）」' },
  { label: '休日', any: /休日|休暇|週休|シフト制/, reason: '休日の明示が必要です。', suggestion: '「完全週休2日制（土日祝）、年間休日120日」' },
  { label: '時間外労働の有無', any: /残業|時間外/, reason: '時間外労働の有無の明示が必要です。', suggestion: '「時間外労働あり（月平均10時間）」' },
  { label: '加入保険', any: /社会保険|社保|雇用保険|健康保険|厚生年金|労災/, reason: '雇用保険・健康保険・厚生年金・労災保険の適用の明示が必要です。', suggestion: '「雇用保険・労災保険・健康保険・厚生年金」' },
  { label: '契約期間・試用期間', any: /試用期間|契約期間|期間の定め|雇用期間|無期/, reason: '契約期間（期間の定めの有無）と試用期間の明示が必要です。', suggestion: '「期間の定めなし。試用期間3か月（条件変更なし）」' },
  { label: '受動喫煙防止措置', any: /喫煙|禁煙|分煙/, reason: '就業場所の受動喫煙を防止するための措置の明示が必要です。', suggestion: '「屋内禁煙（屋外に喫煙所あり）」' },
]

export function quickCheck(text: string): Finding[] {
  const out: Finding[] = []
  const seen = new Set<string>()
  for (const r of RULES) {
    for (const m of text.matchAll(r.pattern)) {
      const quote = m[0]
      const key = `${r.category}:${quote}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push({ quote, level: r.level, category: r.category, reason: r.reason, suggestion: r.suggestion })
    }
  }
  for (const q of REQUIRED) {
    if (!q.any.test(text)) out.push({ quote: '', level: 'missing', category: q.label, reason: q.reason, suggestion: q.suggestion })
  }
  return out
}
