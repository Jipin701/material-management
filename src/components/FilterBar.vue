<template>
  <div class="filter-bar">
    <div class="fb-left">
      <input
        :value="keyword"
        class="fb-keyword"
        placeholder="搜尋材料代號 / 規格名稱"
        @input="$emit('update:keyword', $event.target.value)"
        @keyup.enter="$emit('search')"
      />
      <button class="btn primary" @click="$emit('search')">
        <Icon name="search" :size="14" />搜尋
      </button>
      <button class="btn ghost" :disabled="!hasActiveFilters" @click="$emit('clear')">
        清除篩選
      </button>
    </div>
    <div class="fb-right">
      <span class="fb-hint">拖曳表頭可調整欄位順序</span>
      <button class="btn ghost" @click="$emit('open-columns')">
        <Icon name="gear" :size="14" />欄位設定
      </button>
    </div>
  </div>
</template>

<script setup>
import Icon from './Icon.vue'

defineProps({
  keyword: { type: String, default: '' },
  hasActiveFilters: { type: Boolean, default: false },
})
defineEmits(['update:keyword', 'search', 'clear', 'open-columns'])
</script>

<style scoped>
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
.fb-left,
.fb-right {
  display: flex;
  align-items: center;
  gap: 10px;
}
.fb-keyword { width: 240px; }
.fb-hint { font-size: 12px; color: var(--text-dim); }
</style>
