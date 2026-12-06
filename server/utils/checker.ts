import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import type { H3Event } from 'h3'
import { z } from 'zod'
import type { CheckResult } from '~~/shared/check'
import { EMPLOYMENT_LABEL, quickCheck, type Employment } from '~~/shared/rules'

const ResultSchema = z.object({
  summary: z.string().describe('全体の所見を日本語2〜3文で。法令上の問題の有無を最初に'),
  findings: z.array(
    z.object({
      quote: z.string().describe('問題のある箇所を入力文からそのまま抜き出した文字列（改変しない・短く）。書き漏れ（missing）の場合は空文字'),
      level: z.enum(['ng', 'caution', 'missing']).describe('ng=法令上問題がある表現／caution=誤解・トラブルのおそれ／missing=明示が必要な項目の書き漏れ'),
      category: z.string().describe('分類（例：年齢制限、性別の限定、固定残業代、労働条件の明示。書き漏れのときは項目名だけ：賃金、就業場所の変更の範囲 など）'),
      reason: z.string().describe('なぜ問題か。根拠となる法令名を含めて1〜2文'),
      suggestion: z.string().describe('具体的な修正案または記載例'),
    }),
  ),
  rewrite: z.string().describe('問題箇所を直した求人票の全文。元の事実（給与額・時間・場所など）は変えず、不明な項目は【要記入：○○】と書く'),
})

const SYSTEM = `あなたは日本の求人票・求人広告の法令チェックに詳しい担当者です。中小企業が自分で書いた求人票を確認します。

確認の基準:
- 年齢制限の禁止（労働施策総合推進法9条）。例外事由（定年、長期キャリア形成のための若年者募集〔35歳未満等〕、法令による制限など）に当たる場合は事由の明示が必要。
- 性別による差別の禁止（男女雇用機会均等法5条）。「営業マン」「ウェイトレス」「看護婦」など一方の性を想定させる職種名、「女性歓迎」「主婦歓迎」なども原則不可。
- 労働条件の明示（職業安定法5条の3、同施行規則4条の2）：業務内容、契約期間、試用期間、就業場所、始業・終業・休憩・休日、時間外労働、賃金、加入保険、募集者の名称、受動喫煙防止措置。2024年4月から「従事すべき業務の変更の範囲」「就業場所の変更の範囲」、有期の場合は「更新上限の有無と内容」も必要。
- 固定残業代は「除いた基本給」「時間数と金額」「超過分の追加支払い」の3点を明示。
- 的確な表示（職業安定法5条の4）：虚偽・誤解を生む表示をしない。
- 最低賃金を明らかに下回る時給などは caution として指摘する（地域別最低賃金は地域・時期で異なるため、確認を促す）。

書き方:
- 問題がない箇所を無理に指摘しない。quote は必ず入力文に含まれる文字列にする（missing のときは空文字）。
- 法的な断定は避け、「〜とされています」「〜が必要です」と書く。
- 雇用形態に関係しない項目（正社員の更新上限など）は指摘しない。`

export async function checkJob(event: H3Event, text: string, employment: Employment): Promise<CheckResult> {
  const hints = quickCheck(text)
  if (import.meta.dev && !useRuntimeConfig(event).anthropicApiKey) {
    return {
      summary: '【開発モード】APIキー未設定のため、簡易ルールのみの結果です。本番ではAIが文脈を読んで判定し、直した求人票の全文を作ります。',
      findings: hints,
      rewrite: '（開発モードでは書き換え案は作成されません）',
    }
  }
  const res = await callAi(() =>
    useAnthropic(event).beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      output_config: { format: betaZodOutputFormat(ResultSchema), effort: 'medium' },
      messages: [
        {
          role: 'user',
          content: `# 雇用形態\n${EMPLOYMENT_LABEL[employment]}\n\n# 簡易ルールの結果（参考。誤検知もあり得る）\n${
            hints.map((h) => `- ${h.quote || '（書き漏れ）'}：${h.category}`).join('\n') || 'なし'
          }\n\n# 求人票\n<job>\n${text}\n</job>`,
        },
      ],
      ...FALLBACK,
    }),
  )
  if (res.stop_reason === 'refusal' || !res.parsed_output) {
    throw createError({ statusCode: 422, message: 'この文章はチェックできませんでした。内容を見直して再度お試しください。' })
  }
  const out = res.parsed_output
  return {
    ...out,
    findings: out.findings
      .map((f) => (f.level === 'missing' ? { ...f, quote: '' } : f))
      .filter((f) => f.level === 'missing' || (f.quote && text.includes(f.quote))),
  }
}
