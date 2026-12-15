<template>
  <Teleport to="body">
    <div v-if="modelValue" class="dialog-overlay" @click.self="close">
      <div class="dialog-panel req-dialog">
        <div class="dp-head">
          <div class="dp-title">
            新材料申請 — <span class="status-badge" :class="cls(status)">{{ status }}</span>
          </div>
          <button class="icon-btn" @click="close"><Icon name="x" :size="16" /></button>
        </div>
        <div class="dp-body">
          <div v-if="!items.length" class="req-empty">
            目前沒有「{{ status }}」狀態的申請項目
          </div>
          <div v-else class="req-list">
            <div v-for="(m, idx) in items" :key="m.id" class="req-item">
              <div class="req-item-head">
                <span class="req-no">{{ idx + 1 }}</span>
                <span class="code-text">{{ m.code }}</span>
                <span class="status-badge" :class="cls(m.requestStatus)">{{ m.requestStatus }}</span>
                <span class="req-meta">申請時間：{{ fmtDateTime(m.createdAt) }}</span>
              </div>
              <div class="req-item-info">{{ m.brand }} ／ {{ m.type }} ／ {{ m.name }}</div>
              <div class="req-timeline">
                <template v-for="(t, i) in m.requestTimeline || []" :key="i">
                  <span class="tl-step" :class="cls(t.status)">
                    <span class="tl-status">{{ t.status }}</span>
                    <span class="tl-time">{{ fmtDateTime(t.time) }}</span>
                  </span>
                  <span
                    v-if="i < (m.requestTimeline || []).length - 1"
                    class="tl-arrow"
                  >→</span>
                </template>
              </div>
            </div>
          </div>
          <p class="req-note">進度與完成時間由系統商端更新。</p>
        </div>
        <div class="dp-foot">
          <span class="sel-label">共 {{ items.length }} 筆・最新在前</span>
          <button class="btn ghost" @click="close">關閉</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import Icon from './Icon.vue'
import { fmtDateTime } from '../utils/format'

defineProps({
  modelValue: { type: Boolean, default: false },
  status: { type: String, default: '待建立' },
  items: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:modelValue'])

const CLS_MAP = { 待建立: 'st-pending', 進行中: 'st-progress', 已完成: 'st-done' }
function cls(s) {
  return CLS_MAP[s] || 'st-pending'
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.req-dialog { width: 640px; }
.req-empty {
  padding: 30px;
  text-align: center;
  color: var(--text-dim);
}
.req-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.req-item {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
}
.req-item-head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.req-no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--bg-elev);
  border: 1px solid var(--border-light);
  color: var(--text-sub);
  font-size: 12px;
  font-weight: 700;
}
.req-meta { font-size: 12px; color: var(--text-dim); }
.req-item-info {
  margin-top: 6px;
  font-size: 13px;
  color: var(--text-sub);
}
.req-timeline {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.tl-step {
  display: inline-flex;
  flex-direction: column;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 4px 10px;
}
.tl-status { font-size: 12px; font-weight: 600; }
.tl-time { font-size: 11px; color: var(--text-dim); }
.tl-step.st-pending .tl-status { color: #f2b95c; }
.tl-step.st-progress .tl-status { color: #7ecdf1; }
.tl-step.st-done .tl-status { color: #6fd398; }
.tl-arrow { color: var(--text-dim); font-size: 13px; }
.req-note {
  margin: 14px 0 0;
  font-size: 12px;
  color: var(--text-dim);
}
.sel-label { font-size: 12.5px; color: var(--text-sub); }
</style>
