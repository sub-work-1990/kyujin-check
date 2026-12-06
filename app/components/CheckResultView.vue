<script setup lang="ts">
import { segmentText, type Finding } from '~~/shared/check'
const props = defineProps<{ text: string; findings: Finding[]; limit?: number }>()
const segments = computed(() => segmentText(props.text, props.findings))
const active = ref<number | null>(null)
const shown = computed(() => (props.limit ? props.findings.slice(0, props.limit) : props.findings))
const counts = computed(() => ({
  ng: props.findings.filter((f) => f.level === 'ng').length,
  caution: props.findings.filter((f) => f.level === 'caution').length,
  missing: props.findings.filter((f) => f.level === 'missing').length,
}))
const TAG = { ng: ['ng', '要修正'], caution: ['warn', '要確認'], missing: ['', '書き漏れ'] } as const
</script>
<template>
  <div class="cr">
    <div class="row" style="margin-bottom:12px">
      <span class="tag ng">要修正 {{ counts.ng }}</span>
      <span class="tag warn">要確認 {{ counts.caution }}</span>
      <span v-if="counts.missing" class="tag">書き漏れ {{ counts.missing }}</span>
    </div>
    <div class="cr-grid">
      <div class="cr-text card">
        <div class="muted" style="margin-bottom:8px">本文（指摘箇所に印）</div>
        <p class="cr-body"><template v-for="(s, i) in segments" :key="i"><span
          v-if="s.level"
          :class="['hl', s.level, { on: active === s.index }]"
          @mouseenter="active = s.index ?? null"
          @mouseleave="active = null"
        >{{ s.text }}<sup>{{ (s.index ?? 0) + 1 }}</sup></span><template v-else>{{ s.text }}</template></template></p>
      </div>
      <ol class="cr-list">
        <li v-for="(f, i) in shown" :key="i" :class="{ on: active === i }" @mouseenter="active = i" @mouseleave="active = null">
          <div class="row" style="gap:8px">
            <span class="num">{{ i + 1 }}</span>
            <span :class="['tag', TAG[f.level][0]]">{{ TAG[f.level][1] }}</span>
            <span class="muted">{{ f.category }}</span>
          </div>
          <p v-if="f.quote" class="q">「{{ f.quote }}」</p>
          <div v-else style="height:8px" />
          <p class="small" style="margin:0 0 6px">{{ f.reason }}</p>
          <p class="small sug">{{ f.level === 'missing' ? '記載例' : '言い換え' }}：{{ f.suggestion }}</p>
        </li>
        <li v-if="limit && findings.length > limit" class="muted center">ほか {{ findings.length - limit }} 件の指摘があります</li>
        <li v-if="!findings.length" class="muted">指摘はありませんでした。</li>
      </ol>
    </div>
  </div>
</template>
<style scoped>
.cr-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 20px; align-items: start; }
@media (max-width: 820px) { .cr-grid { grid-template-columns: 1fr; } }
.cr-text { position: sticky; top: 76px; }
@media (max-width: 820px) { .cr-text { position: static; } }
.cr-body { white-space: pre-wrap; margin: 0; line-height: 2; }
.hl { border-radius: 3px; padding: 1px 0; cursor: default; transition: background .15s; }
.hl.ng { background: linear-gradient(transparent 55%, rgba(226, 132, 132, .45) 55%); }
.hl.caution { background: linear-gradient(transparent 55%, rgba(233, 190, 120, .5) 55%); }
.hl.on { background: rgba(143, 208, 236, .5); }
.hl sup { font-size: 10px; color: var(--muted); margin-left: 1px; }
.cr-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.cr-list li { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 14px 16px; transition: border-color .15s; }
.cr-list li.on { border-color: var(--sky); }
.num { font-size: 12px; font-weight: 700; color: var(--primary); width: 20px; }
.q { font-weight: 700; margin: 8px 0 4px; }
.sug { color: var(--primary); margin: 0; }
</style>
