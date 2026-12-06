<script setup lang="ts">
import { EMPLOYMENT_LABEL, type Employment } from '~~/shared/rules'
definePageMeta({ middleware: 'auth' })
useHead({ title: 'チェック結果' })
const route = useRoute()
const { data } = await useFetch(`/api/checks/${route.params.id}`)
const copied = ref(false)
async function copy() {
  if (!data.value) return
  await navigator.clipboard.writeText(data.value.result.rewrite)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>
<template>
  <div class="page">
    <div v-if="data" class="wrap">
      <NuxtLink to="/dashboard" class="small">← 管理画面へ</NuxtLink>
      <div class="dash-head" style="margin-top:12px">
        <div>
          <span class="eyebrow">Result</span>
          <h1 style="font-size:26px;margin:0">チェック結果</h1>
          <div class="muted">{{ EMPLOYMENT_LABEL[data.kind as Employment] }}・{{ new Date(data.createdAt).toLocaleString('ja-JP') }}</div>
        </div>
      </div>
      <div class="notice" style="margin-bottom:20px">{{ data.result.summary }}</div>
      <CheckResultView :text="data.input" :findings="data.result.findings" />
      <h2 style="font-size:18px;margin-top:40px">書き換え案</h2>
      <div class="card">
        <p style="white-space:pre-wrap;margin:0">{{ data.result.rewrite }}</p>
        <div class="row" style="margin-top:16px"><button class="secondary sm" @click="copy">{{ copied ? 'コピーしました' : '全文をコピー' }}</button></div>
      </div>
      <p class="muted" style="margin-top:16px">指摘は参考情報です。判断に迷う場合は、ハローワーク・労働局・社会保険労務士にご確認ください。</p>
    </div>
  </div>
</template>
