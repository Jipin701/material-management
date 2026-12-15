<template>
  <div class="stat-card main-card">
    <div class="stat-label">材料建置總數</div>
    <div class="stat-value">{{ total }}<span class="stat-unit">筆</span></div>
    <div class="stat-sub">廠內常用材料合計</div>
  </div>
</template>

<script setup>
defineProps({
  total: { type: Number, default: 0 },
})
</script>

<style scoped>
.stat-card {
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 18px;
  min-width: 170px;
}
.stat-label {
  font-size: 12.5px;
  color: var(--text-sub);
  white-space: nowrap;
}
.stat-value {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.25;
  color: var(--accent);
}
.stat-unit {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-dim);
  margin-left: 6px;
}
.stat-sub { font-size: 11.5px; color: var(--text-dim); }
</style>
