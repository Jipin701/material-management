<template>
  <Teleport to="body">
    <div v-if="modelValue" class="dialog-overlay" @click.self="close">
      <div class="dialog-panel col-panel">
        <div class="dp-head">
          <div class="dp-title">欄位設定</div>
          <button class="icon-btn" @click="close"><Icon name="x" :size="16" /></button>
        </div>
        <div class="dp-body">
          <p class="col-hint">
            勾選要顯示的欄位，並使用上下按鈕調整欄位順序。「操作」欄固定於最右側。
          </p>
          <div class="col-list">
            <div v-for="(col, i) in draft" :key="col.key" class="col-item">
              <label class="col-check">
                <input v-model="col.visible" type="checkbox" />
                <span>{{ labelOf(col.key) }}</span>
              </label>
              <div class="col-move">
                <button
                  class="move-btn"
                  :disabled="i === 0"
                  title="上移"
                  @click="move(i, -1)"
                >▲</button>
                <button
                  class="move-btn"
                  :disabled="i === draft.length - 1"
                  title="下移"
                  @click="move(i, 1)"
                >▼</button>
              </div>
            </div>
          </div>
          <div class="col-warning" v-if="visibleCount === 0">至少需顯示一個欄位</div>
        </div>
        <div class="dp-foot">
          <button class="btn ghost" @click="resetDefault">回復預設</button>
          <div class="foot-spacer" />
          <button class="btn ghost" @click="close">取消</button>
          <button class="btn primary" :disabled="visibleCount === 0" @click="apply">套用</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import Icon from './Icon.vue'
import { COLUMN_DEFS, DEFAULT_COLUMN_STATE } from '../data/columns'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  columnState: { type: Array, required: true },
})
const emit = defineEmits(['update:modelValue', 'apply'])

const draft = ref([])

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      draft.value = props.columnState.map((c) => ({ ...c }))
    }
  }
)

function labelOf(key) {
  return COLUMN_DEFS.find((d) => d.key === key)?.label || key
}

function move(idx, dir) {
  const target = idx + dir
  if (target < 0 || target >= draft.value.length) return
  const arr = draft.value
  const [item] = arr.splice(idx, 1)
  arr.splice(target, 0, item)
}

const visibleCount = computed(() => draft.value.filter((c) => c.visible).length)

function resetDefault() {
  draft.value = DEFAULT_COLUMN_STATE.map((d) => ({ ...d }))
}

function apply() {
  emit('apply', draft.value.map((c) => ({ ...c })))
  close()
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.col-panel { width: 420px; }
.col-hint {
  margin: 0 0 12px;
  font-size: 12.5px;
  color: var(--text-sub);
}
.col-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.col-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 8px 12px;
}
.col-check {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 13.5px;
}
.col-move { display: flex; gap: 5px; }
.move-btn {
  width: 26px;
  height: 24px;
  border: 1px solid var(--border-light);
  border-radius: 5px;
  background: transparent;
  color: var(--text-sub);
  font-size: 10px;
  cursor: pointer;
}
.move-btn:hover:not(:disabled) { background: var(--bg-hover); color: var(--text); }
.move-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.col-warning {
  margin-top: 10px;
  color: var(--orange);
  font-size: 12.5px;
}
.foot-spacer { flex: 1; }
</style>
