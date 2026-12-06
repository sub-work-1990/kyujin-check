<script setup lang="ts">
import { SITE } from '~~/shared/site'
import { quickCheck } from '~~/shared/rules'
useHead({ title: `${SITE.name}｜求人票の年齢・性別表現と書き漏れをAIがチェック` })

const SAMPLE = `【営業マン募集】20代活躍中の若い職場です！
アットホームな職場で、主婦歓迎のパートも同時募集。
月給25万円（固定残業代含む）
勤務時間 9:00〜18:00
勤務地：本社（東京都新宿区）
社会保険完備・交通費支給`
const text = ref(SAMPLE)
const findings = computed(() => quickCheck(text.value))
let demoTracked = false
watch(text, () => {
  if (demoTracked) return
  demoTracked = true
  track('demo_use')
})

const faqs = [
  ['社労士や弁護士の判断と同じですか？', 'いいえ。法令や厚生労働省の公開資料に照らして、注意が必要な表現と書き漏れの可能性を洗い出す参考ツールです。判断に迷う点は、ハローワーク・労働局・社会保険労務士にご確認ください。'],
  ['どの求人媒体の原稿に使えますか？', 'ハローワークの求人票、Indeed・求人ボックスなどの求人サイト、自社の採用ページ、求人誌、店頭の貼り紙など、文章であれば何でも使えます。1回6,000文字まで。'],
  ['「変更の範囲」とは何ですか？', '2024年4月から、求人を出すときに「将来、担当する業務や勤務地がどこまで変わり得るか」を書くことが必要になりました。古い求人票を使い回していると抜けていることが多い項目です。'],
  ['入力した文章はどう扱われますか？', 'チェックのためにAI（Anthropic社のClaude）へ送信し、結果とともに90日間保存します。管理画面からいつでも削除できます。AIの学習には使われません。'],
  ['解約はどうすればいいですか？', '管理画面の「支払い方法・解約」からいつでも手続きできます。次回更新日以降の請求は発生しません。'],
]
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <span class="eyebrow">2024年4月の労働条件明示ルール改正に対応</span>
          <h1>その求人票、そのまま出して大丈夫ですか。</h1>
          <p class="lead">求人原稿を貼るだけ。年齢・性別の制限、固定残業代の書き方、法律で必要な項目の書き漏れをAIが指摘し、直した原稿まで作ります。</p>
          <div class="row">
            <NuxtLink to="/login" class="btn lg arrow" data-track="hero">無料でチェックする</NuxtLink>
            <a href="#demo" class="btn lg secondary" data-track="hero_demo">登録せずに試す</a>
          </div>
          <p class="note">無料プランは月{{ SITE.limits.free }}回まで。クレジットカード登録は不要です。</p>
        </div>
        <div class="preview" aria-hidden="true">
          <div class="bar"><span>チェック結果の例</span><span><span class="tag ng">要修正 2</span> <span class="tag">書き漏れ 3</span></span></div>
          <p style="line-height:2;margin:0 0 14px">【<span class="ng-mark">営業マン</span>募集】<span class="ng-mark">20代</span>活躍中！月給25万円（固定残業代含む）</p>
          <div style="border-top:1px dashed var(--line);padding-top:12px" class="stack">
            <div><span class="tag ng">要修正</span> <strong>「20代」</strong><div class="small muted">年齢を限定する表現は原則として使えません。</div><div class="small" style="color:var(--primary)">言い換え：年齢不問。営業経験1年以上</div></div>
            <div><span class="tag">書き漏れ</span> <strong>業務内容の変更の範囲</strong><div class="small muted">2024年4月から明示が必要です。</div><div class="small" style="color:var(--primary)">記載例：（変更の範囲）会社の定める業務</div></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section line">
      <div class="wrap grid2" style="align-items:center">
        <div>
          <span class="eyebrow">Background</span>
          <h2>何気ない一言が、法律違反になることがあります。</h2>
          <p class="lead">年齢や性別を限定する表現は、法律で原則禁止です。さらに2024年4月からは、業務内容や勤務地が将来どこまで変わり得るかを、求人の時点で書くことが必要になりました。</p>
          <p class="muted">根拠：労働施策総合推進法9条、男女雇用機会均等法5条、職業安定法5条の3・同施行規則</p>
        </div>
        <div class="card">
          <table>
            <thead><tr><th>よく見かける表現</th><th>分類</th></tr></thead>
            <tbody>
              <tr><td>20代活躍中・35歳まで</td><td><span class="tag ng">年齢制限</span></td></tr>
              <tr><td>営業マン・ウェイトレス・主婦歓迎</td><td><span class="tag ng">性別の限定</span></td></tr>
              <tr><td>月給25万円（固定残業代含む）</td><td><span class="tag warn">明示が不十分</span></td></tr>
              <tr><td>業務・勤務地の「変更の範囲」がない</td><td><span class="tag">書き漏れ</span></td></tr>
              <tr><td>受動喫煙対策の記載がない</td><td><span class="tag">書き漏れ</span></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="demo" class="section tint">
      <div class="wrap">
        <span class="eyebrow">Try it</span>
        <h2>登録せずに、いますぐ試せます</h2>
        <p class="lead">サンプルを書き換えたり、自社の求人票を貼ったりしてみてください。ここではブラウザ内の簡易チェックだけが動きます。</p>
        <div class="card" style="margin-top:24px">
          <textarea v-model="text" rows="7" aria-label="求人票" />
        </div>
        <div style="margin-top:20px"><CheckResultView :text="text" :findings="findings" :limit="6" /></div>
        <div class="notice" style="margin-top:20px">登録後のチェックでは、AIが文脈まで読んで判定します（例：最低賃金を下回っていないか、有期契約の更新上限が書かれているか）。指摘ごとの修正案と、直した求人票の全文も作ります。</div>
      </div>
    </section>

    <section id="how" class="section">
      <div class="wrap">
        <span class="eyebrow">How it works</span>
        <h2>使い方は3ステップ</h2>
        <div class="steps" style="margin-top:32px">
          <div><h3>メールで登録</h3><p>メールアドレスに届くリンクを開くだけ。パスワードは不要です。</p></div>
          <div><h3>求人票を貼る</h3><p>雇用形態を選んで、出す予定の原稿を貼り付けます。</p></div>
          <div><h3>指摘と修正版を確認</h3><p>問題の箇所に印が付き、理由と修正案が出ます。直した全文はコピーしてそのまま使えます。</p></div>
        </div>
      </div>
    </section>

    <section class="section line">
      <div class="wrap">
        <span class="eyebrow">What we check</span>
        <h2>確認するポイント</h2>
        <div class="grid3" style="margin-top:28px">
          <div class="card"><h3>年齢の制限</h3><p class="small muted">「◯歳まで」「20代」「若手」など。例外に当たる場合の書き方も提案します</p></div>
          <div class="card"><h3>性別の限定</h3><p class="small muted">「営業マン」「ウェイトレス」「女性歓迎」「主婦歓迎」など</p></div>
          <div class="card"><h3>固定残業代</h3><p class="small muted">基本給・時間数と金額・超過分の支払いの3点がそろっているか</p></div>
          <div class="card"><h3>必要な項目の書き漏れ</h3><p class="small muted">賃金、就業時間、休日、保険、試用期間、受動喫煙対策など</p></div>
          <div class="card"><h3>2024年4月の改正点</h3><p class="small muted">業務内容・就業場所の変更の範囲、有期契約の更新上限</p></div>
          <div class="card"><h3>誤解を生む表現</h3><p class="small muted">実態と食い違いやすい「残業なし」「ノルマなし」など</p></div>
        </div>
      </div>
    </section>

    <PricingSection
      :free-items="[`AIチェック 月${SITE.limits.free}回`, '指摘ごとの修正案', '直した求人票の作成', '履歴の保存（90日）']"
      :paid-items="[`AIチェック 月${SITE.limits.paid}回まで`, '職種・媒体ごとの原稿をまとめて確認', '指摘ごとの修正案と全文の作成', '履歴の保存（90日）']"
    />

    <section id="faq" class="section line">
      <div class="wrap mid">
        <span class="eyebrow">FAQ</span>
        <h2>よくある質問</h2>
        <details v-for="[q, a] in faqs" :key="q"><summary>{{ q }}</summary><p>{{ a }}</p></details>
      </div>
    </section>

    <section class="section tint center">
      <div class="wrap mid">
        <h2>次に出す求人票を、まず1回チェックしてみてください。</h2>
        <p class="lead">登録はメールアドレスだけ。無料プランのまま使い続けることもできます。</p>
        <NuxtLink to="/login" class="btn lg arrow" data-track="footer">無料でチェックする</NuxtLink>
      </div>
    </section>
  </div>
</template>
