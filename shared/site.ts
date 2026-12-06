/** サービスごとに変える設定はここに集約する */
export const SITE = {
  /** 計測・識別用のID（リポジトリ名と同じ） */
  id: 'kyujin-check',
  name: '求人票チェック',
  shortName: '求人票チェック',
  description: '求人票・求人原稿を貼るだけで、年齢・性別の制限、固定残業代の書き方、2024年4月から必要になった「変更の範囲」などの書き漏れをAIが指摘し、直した原稿を作ります。',
  priceMonthly: 980,
  priceYearly: 9800,
  /** 1か月あたりのAIチェック回数（無料・有料） */
  limits: { free: 3, paid: 100 },
  serviceSummary:
    '本サービスは、利用者が入力した求人票・求人広告の文章を、AIおよび簡易ルールにより職業安定法、労働施策総合推進法、男女雇用機会均等法等の公開されている基準に照らして確認し、注意が必要な表現・記載漏れの可能性と修正案を提示するものです。',
  disclaimer:
    '本サービスの指摘は参考情報であり、法的な判断を示すものではありません。AIの出力には誤りや見落としが含まれる可能性があります。求人内容の最終的な判断と責任は利用者にあり、判断に迷う場合はハローワーク、労働局、社会保険労務士等にご確認ください。',
  extraTokushoho: [] as [string, string][],
  dataHandling: '入力された求人票はAIでのチェックのために送信し、結果とともに最大90日保存します（管理画面から削除できます）。',
} as const

export const yen = (n: number) => `${n.toLocaleString('ja-JP')}円`
export const priceLabel = `月額${yen(SITE.priceMonthly)}（税込）／年額${yen(SITE.priceYearly)}（税込）`
