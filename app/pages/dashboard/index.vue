<script setup lang="ts">
import { EMPLOYMENT_LABEL, type Employment } from '~~/shared/rules'
definePageMeta({ middleware: 'auth' })
useHead({ title: '管理画面' })
const route = useRoute()
const { data: me, refresh: refreshMe } = await useFetch('/api/me')
const { data: history, refresh: refreshHistory } = await useFetch('/api/checks')
const employment = ref<Employment>('regular')
const text = ref('')
const busy = ref(false)
const error = ref('')
async function run() {
  error.value = ''
  busy.value = true
  try {
    track('feature_use', { feature: 'check' })
    const { id } = await $fetch('/api/checks', { method: 'POST', body: { text: text.value, employment: employment.value } })
    await navigateTo(`/dashboard/checks/${id}`)
  } catch (e) {
    error.value = apiError(e)
    await refreshMe()
  } finally {
    busy.value = false
  }
}
async function remove(id: string) {
  await $fetch(`/api/checks/${id}`, { method: 'DELETE' })
  await refreshHistory()
}
const fmt = (d: string | Date) => new Date(d).toLocaleString('ja-JP', { dateStyle: 'short', timeStyle: 'short' })
</script>
<template>
  <div class="page">
    <div class="wrap">
      <div class="dash-head">
        <div>
          <span class="eyebrow">Dashboard</span>
          <h1 style="font-size:26px;margin:0">求人票をチェック</h1>
        </div>
        <span class="muted">{{ me?.email }}</span>
      </div>
      <div v-if="route.query.billing === 'success'" class="notice" style="margin-bottom:16px">お申し込みありがとうございます。有料プランが有効になりました（反映まで数秒かかることがあります）。</div>
      <BillingCard v-if="me" :me="me" />
      <div class="card" style="margin-top:16px">
        <label>雇用形態</label>
        <div class="row" style="gap:20px">
          <label v-for="(label, key) in EMPLOYMENT_LABEL" :key="key" style="display:flex;gap:8px;align-items:center;margin:0;font-weight:500">
            <input v-model="employment" type="radio" name="employment" :value="key">{{ label }}
          </label>
        </div>
        <label for="ad">求人票・求人原稿</label>
        <textarea id="ad" v-model="text" rows="10" placeholder="ハローワーク、Indeed、自社採用ページ、求人誌などに載せる原稿をそのまま貼り付けてください。" />
        <div class="hint">{{ text.length.toLocaleString() }} / 6,000文字。会社名や住所はそのままで構いません。</div>
        <p v-if="error" class="err">{{ error }}</p>
        <div class="row" style="margin-top:16px">
          <button :disabled="busy || text.trim().length < 10" @click="run">{{ busy ? 'AIが確認しています（20〜40秒）…' : 'チェックする' }}</button>
        </div>
      </div>
      <h2 style="font-size:18px;margin-top:40px">履歴</h2>
      <div class="card" style="padding:8px 20px">
        <table v-if="history?.length">
          <tbody>
            <tr v-for="h in history" :key="h.id">
              <td style="width:130px" class="muted">{{ fmt(h.createdAt) }}</td>
              <td><NuxtLink :to="`/dashboard/checks/${h.id}`">{{ h.input }}…</NuxtLink></td>
              <td style="width:80px;text-align:right"><button class="quiet sm" @click="remove(h.id)">削除</button></td>
            </tr>
          </tbody>
        </table>
        <p v-else class="muted" style="margin:12px 0">まだチェックした求人票はありません。履歴は90日間保存されます。</p>
      </div>
    </div>
  </div>
</template>
