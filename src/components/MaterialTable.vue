<template>
  <div class="table-wrap">
    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :class="{ 'drag-over': dragOverKey === col.key, dragging: dragKey === col.key }"
              :draggable="true"
              @dragstart="onDragStart(col, $event)"
              @dragover.prevent="dragOverKey = col.key"
              @dragleave="dragOverKey === col.key && (dragOverKey = null)"
              @drop.prevent="onDrop(col)"
              @dragend="onDragEnd"
              @click="col.sortable && $emit('sort', col.key)"
            >
              <span class="th-inner">
                <Icon name="grip" :size="13" class="grip" />
                <span class="th-label">{{ col.label }}</span>
                <span v-if="sortKey === col.key" class="sort-arrow">
                  {{ sortOrder === 'asc' ? '▲' : '▼' }}
                </span>
                <button
                  v-if="col.type !== 'none'"
                  class="funnel-btn"
                  :class="{ on: isFilterActive(col) }"
                  :title="`篩選：${col.label}`"
                  @click.stop="toggleFilter(col, $event)"
                >
                  <Icon name="funnel" :size="12" />
                </button>
              </span>
            </th>
            <th class="op-col">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="columns.length + 1" class="empty-cell">
              <div class="loading-block"><div class="spinner" />載入中…</div>
            </td>
          </tr>
          <template v-else>
            <tr
              v-for="row in rows"
              :key="row.id"
              class="data-row"
              @click="$emit('row-click', row)"
            >
              <td v-for="col in columns" :key="col.key" :class="`cell-${col.key}`">
                <template v-if="col.key === 'code'">
                  <span class="code-text">{{ row.code }}</span>
                  <span
                    v-if="row.requestStatus"
                    class="status-badge"
                    :class="statusCls(row.requestStatus)"
                  >{{ row.requestStatus }}</span>
                </template>
                <template v-else-if="col.key === 'type'">
                  <span class="type-badge">{{ row.type || '—' }}</span>
                </template>
                <template v-else-if="col.key === 'brand'">{{ row.brand || '—' }}</template>
                <template v-else-if="col.key === 'name'">{{ row.name || '—' }}</template>
                <template v-else-if="col.key === 'moldTemp'">
                  {{ fmtRange(row.moldTempMin, row.moldTempMax, '°C') }}
                </template>
                <template v-else-if="col.key === 'meltTemp'">
                  {{ fmtRange(row.meltTempMin, row.meltTempMax, '°C') }}
                </template>
                <template v-else-if="col.key === 'density'">
                  {{ fmtDensity(row.solidDensity) }}
                </template>
                <template v-else-if="col.key === 'mi'">{{ fmtNum(row.mi, 'g/10min') }}</template>
                <template v-else-if="col.key === 'createdAt'">
                  {{ fmtDateTime(row.createdAt) }}
                </template>
                <template v-else>{{ row[col.key] ?? '—' }}</template>
              </td>
              <td class="op-col" @click.stop>
                <button class="btn-mini edit" @click="$emit('edit', row)">
                  <Icon name="pencil" :size="12" />編輯
                </button>
                <button class="btn-mini del" @click="$emit('delete', row)">
                  <Icon name="trash" :size="12" />刪除
                </button>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td :colspan="columns.length + 1" class="empty-cell">查無符合條件的材料</td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- 表頭欄位篩選彈出框（Teleport 至 body，避免被表格捲動裁切） -->
    <Teleport to="body">
      <div
        v-if="filterCol"
        ref="popoverRef"
        class="filter-popover"
        :style="popoverStyle"
        @click.stop
      >
        <div class="fp-title">篩選：{{ filterCol.label }}</div>

        <template v-if="filterCol.type === 'text'">
          <input
            v-model="draftText"
            class="fp-input"
            :placeholder="`輸入${filterCol.label}關鍵字`"
            @keyup.enter="applyFilter"
          />
        </template>

        <template v-else-if="filterCol.type === 'select'">
          <div class="fp-options">
            <label v-for="opt in optionsFor(filterCol.key)" :key="opt">
              <input v-model="draftSelect" type="checkbox" :value="opt" />
              <span>{{ opt }}</span>
            </label>
            <div v-if="!optionsFor(filterCol.key).length" class="fp-empty">無可用選項</div>
          </div>
        </template>

        <template v-else-if="filterCol.type === 'range'">
          <div class="fp-range">
            <input v-model="draftRange.min" type="number" placeholder="最小值" />
            <span>~</span>
            <input v-model="draftRange.max" type="number" placeholder="最大值" />
          </div>
        </template>

        <div class="fp-actions">
          <button class="btn ghost sm" @click="clearFilter">清除</button>
          <button class="btn primary sm" @click="applyFilter">套用</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'
import Icon from './Icon.vue'
import { fmtRange, fmtDensity, fmtNum, fmtDateTime } from '../utils/format'

const props = defineProps({
  rows: { type: Array, default: () => [] },
  columns: { type: Array, required: true },
  sortKey: { type: String, default: 'createdAt' },
  sortOrder: { type: String, default: 'desc' },
  filters: { type: Object, required: true },
  columnOptions: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['sort', 'filter-change', 'reorder', 'row-click', 'edit', 'delete'])

/* 新材料申請狀態徽章樣式 */
const STATUS_CLS_MAP = { 待建立: 'st-pending', 進行中: 'st-progress', 已完成: 'st-done' }
function statusCls(s) {
  return STATUS_CLS_MAP[s] || 'st-pending'
}

/* ===== 欄位拖曳排序 ===== */
const dragKey = ref(null)
const dragOverKey = ref(null)

function onDragStart(col, e) {
  dragKey.value = col.key
  e.dataTransfer.effectAllowed = 'move'
  try {
    e.dataTransfer.setData('text/plain', col.key)
  } catch { /* ignore */ }
}
function onDrop(col) {
  if (dragKey.value && dragKey.value !== col.key) {
    emit('reorder', { from: dragKey.value, to: col.key })
  }
  dragOverKey.value = null
}
function onDragEnd() {
  dragKey.value = null
  dragOverKey.value = null
}

/* ===== 表頭篩選 ===== */
const filterCol = ref(null)
const popoverRef = ref(null)
const popoverStyle = ref({})
const draftText = ref('')
const draftSelect = ref([])
const draftRange = ref({ min: '', max: '' })

/* 欄位 key（單數）對應到選項來源 key（複數） */
const OPTION_KEY_MAP = { brand: 'brands', type: 'types' }

function optionsFor(key) {
  const optKey = OPTION_KEY_MAP[key] || key
  return props.columnOptions[optKey] || []
}

function isFilterActive(col) {
  const v = props.filters[col.key]
  if (col.type === 'text') return !!v
  if (col.type === 'select') return Array.isArray(v) && v.length > 0
  if (col.type === 'range') return !!(v && (v.min !== '' || v.max !== ''))
  return false
}

function toggleFilter(col, e) {
  if (filterCol.value?.key === col.key) {
    closeFilter()
    return
  }
  const rect = e.currentTarget.getBoundingClientRect()
  const width = 264
  const left = Math.min(rect.left, window.innerWidth - width - 12)
  popoverStyle.value = {
    top: `${rect.bottom + 6}px`,
    left: `${Math.max(8, left)}px`,
    width: `${width}px`,
  }
  filterCol.value = col
  initDraft(col)
  nextTick(() => document.addEventListener('click', onDocClick))
}

function initDraft(col) {
  const v = props.filters[col.key]
  draftText.value = col.type === 'text' ? String(v || '') : ''
  draftSelect.value = col.type === 'select' ? [...(v || [])] : []
  draftRange.value = col.type === 'range' ? { ...(v || { min: '', max: '' }) } : { min: '', max: '' }
}

function onDocClick(e) {
  if (popoverRef.value && !popoverRef.value.contains(e.target)) closeFilter()
}

function closeFilter() {
  filterCol.value = null
  document.removeEventListener('click', onDocClick)
}

function applyFilter() {
  const col = filterCol.value
  if (!col) return
  let value
  if (col.type === 'text') value = draftText.value.trim()
  else if (col.type === 'select') value = [...draftSelect.value]
  else value = { ...draftRange.value }
  emit('filter-change', { key: col.key, value })
  closeFilter()
}

function clearFilter() {
  const col = filterCol.value
  if (!col) return
  let value
  if (col.type === 'text') value = ''
  else if (col.type === 'select') value = []
  else value = { min: '', max: '' }
  emit('filter-change', { key: col.key, value })
  closeFilter()
}

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
})
</script>

<style scoped>
.table-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
}
.table-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.data-table { min-width: 100%; }
.data-table th {
  position: sticky;
  top: 0;
  z-index: 5;
  cursor: default;
}
.data-table th[draggable='true'] { cursor: grab; }
.data-table th.dragging { opacity: 0.5; }
.data-table th.drag-over {
  border-left: 2px solid var(--accent);
  background: var(--bg-hover);
}
.th-inner {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.grip { color: var(--text-dim); flex: 0 0 auto; }
.th-label { font-weight: 600; }
.sort-arrow { color: var(--accent); font-size: 10px; }
.funnel-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-dim);
  cursor: pointer;
  transition: color 0.15s, background 0.15s;
}
.funnel-btn:hover { color: var(--text); background: var(--bg-hover); }
.funnel-btn.on { color: #6fc4ef; background: var(--accent-soft); }

.data-row { cursor: pointer; transition: background 0.12s; }
.data-row:hover { background: var(--bg-hover); }
.data-table td { color: var(--text); }
.cell-code, .cell-brand, .cell-name, .cell-type { min-width: 110px; }
.cell-moldTemp, .cell-meltTemp, .cell-density, .cell-mi, .cell-createdAt { min-width: 120px; }
.op-col {
  text-align: center;
  min-width: 150px;
  position: sticky;
  right: 0;
  background: var(--bg-panel);
  box-shadow: -8px 0 12px -8px rgba(0, 0, 0, 0.4);
}
th.op-col { background: var(--bg-card); cursor: default; }
.op-col .btn-mini + .btn-mini { margin-left: 6px; }

.loading-block {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-sub);
}
.fp-empty { color: var(--text-dim); font-size: 12.5px; padding: 6px 4px; }
</style>
