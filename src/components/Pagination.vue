<template>
  <div class="pagination">
    <div class="pg-left">
      <span class="pg-label">每頁</span>
      <select :value="pageSize" class="pg-size" @change="onSizeChange">
        <option v-for="s in sizeOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <span class="pg-label">筆 ・ 篩選結果共 {{ total }} 筆</span>
    </div>
    <div class="pg-right">
      <span class="pg-label">跳至</span>
      <input
        v-model="jumpInput"
        class="pg-jump"
        type="number"
        min="1"
        :max="totalPages"
        @keyup.enter="goJump"
      />
      <span class="pg-label">頁</span>
      <button class="btn ghost sm" :disabled="!jumpValid || totalPages <= 1" @click="goJump">
        前往
      </button>
      <button
        class="pg-btn nav"
        :disabled="page <= 1"
        aria-label="上一頁"
        @click="$emit('update:page', page - 1)"
      >
        <Icon name="chevron-left" :size="14" />
      </button>
      <template v-for="(p, i) in pageItems" :key="`${p}-${i}`">
        <span v-if="p === '…'" class="pg-ellipsis">…</span>
        <button
          v-else
          class="pg-btn"
          :class="{ current: p === page }"
          @click="$emit('update:page', p)"
        >
          {{ p }}
        </button>
      </template>
      <button
        class="pg-btn nav"
        :disabled="page >= totalPages"
        aria-label="下一頁"
        @click="$emit('update:page', page + 1)"
      >
        <Icon name="chevron-right" :size="14" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import Icon from './Icon.vue'

const props = defineProps({
  page: { type: Number, required: true },
  pageSize: { type: Number, required: true },
  total: { type: Number, default: 0 },
})
const emit = defineEmits(['update:page', 'update:pageSize'])

const sizeOptions = [10, 20, 50]
const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

function onSizeChange(e) {
  emit('update:pageSize', Number(e.target.value))
}

/* 頁碼視窗：目前頁前後各 1 頁，首尾固定，其餘以 … 表示 */
const pageItems = computed(() => {
  const tp = totalPages.value
  const cur = props.page
  if (tp <= 7) return Array.from({ length: tp }, (_, i) => i + 1)
  const set = new Set([1, tp, cur, cur - 1, cur + 1])
  const sorted = [...set].filter((p) => p >= 1 && p <= tp).sort((a, b) => a - b)
  const out = []
  let prev = 0
  for (const p of sorted) {
    if (p - prev > 1) out.push('…')
    out.push(p)
    prev = p
  }
  return out
})

const jumpInput = ref(String(props.page))
watch(
  () => props.page,
  (p) => { jumpInput.value = String(p) }
)

const jumpValid = computed(() => {
  const n = Number(jumpInput.value)
  return Number.isInteger(n) && n >= 1 && n <= totalPages.value && n !== props.page
})

function goJump() {
  if (!jumpValid.value) return
  emit('update:page', Number(jumpInput.value))
}
</script>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 4px 2px;
}
.pg-left,
.pg-right {
  display: flex;
  align-items: center;
  gap: 9px;
}
.pg-label { font-size: 13px; color: var(--text-sub); }
.pg-size { width: 70px; }
.pg-jump { width: 62px; text-align: center; }
.pg-jump::-webkit-outer-spin-button,
.pg-jump::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }

.pg-btn {
  min-width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-light);
  border-radius: 7px;
  background: transparent;
  color: var(--text-sub);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}
.pg-btn:hover:not(:disabled) { background: var(--bg-hover); color: var(--text); }
.pg-btn.current {
  background: var(--accent-strong);
  border-color: var(--accent-strong);
  color: #fff;
  font-weight: 700;
}
.pg-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.pg-ellipsis { color: var(--text-dim); padding: 0 2px; }
</style>
