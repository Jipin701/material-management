<template>
  <div class="req-group">
    <div class="req-group-title">新材料申請</div>
    <div class="req-bar">
      <button
        v-for="s in STATUSES"
        :key="s.key"
        class="req-box"
        :class="[s.cls, { nonzero: (counts[s.key] || 0) > 0 }]"
        :title="`查看「${s.key}」狀態的新材料申請清單`"
        @click="$emit('open', s.key)"
      >
        <span class="req-label">{{ s.key }}</span>
        <span class="req-count">{{ counts[s.key] || 0 }}</span>
        <span class="req-sub">{{ s.sub }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  counts: { type: Object, default: () => ({}) },
})
defineEmits(['open'])

const STATUSES = [
  { key: '待建立', cls: 'st-pending', sub: '待系統商客制' },
  { key: '進行中', cls: 'st-progress', sub: '系統商處理中' },
  { key: '已完成', cls: 'st-done', sub: '客制已完成' },
]
</script>

<style scoped>
.req-group {
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 10px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.req-group-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text-sub);
  letter-spacing: 0.5px;
}
.req-bar {
  display: flex;
  gap: 10px;
}
.req-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  min-width: 108px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 8px 12px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s, transform 0.12s;
}
.req-box:hover { transform: translateY(-1px); }
.req-label { font-size: 12px; font-weight: 600; }
.req-count { font-size: 20px; font-weight: 700; line-height: 1.2; }
.req-sub { font-size: 10.5px; color: var(--text-dim); }

/* 各狀態色系 */
.req-box.st-pending .req-label { color: #f2b95c; }
.req-box.st-pending .req-count { color: #f2b95c; }
.req-box.st-progress .req-label { color: #7ecdf1; }
.req-box.st-progress .req-count { color: #7ecdf1; }
.req-box.st-done .req-label { color: #6fd398; }
.req-box.st-done .req-count { color: #6fd398; }

.req-box.st-pending.nonzero { border-color: rgba(232, 163, 61, 0.6); background: rgba(232, 163, 61, 0.1); }
.req-box.st-progress.nonzero { border-color: rgba(42, 165, 224, 0.55); background: var(--accent-soft); }
.req-box.st-done.nonzero { border-color: rgba(46, 158, 91, 0.55); background: rgba(46, 158, 91, 0.1); }
</style>
