<template>
  <div class="page">
    <header class="page-head">
      <div class="page-title">材料管理</div>
      <div class="page-actions">
        <button class="btn ghost" :disabled="exporting" @click="onExport">
          <Icon name="download" :size="15" />{{ exporting ? '匯出中…' : '匯出 Excel' }}
        </button>
        <button class="btn primary" @click="showAdd = true">
          <Icon name="plus" :size="15" />新增材料
        </button>
      </div>
    </header>

    <div class="top-row">
      <StatCards :total="stats.total" />
      <RequestStatusBar :counts="requestCounts" @open="openRequestList" />
    </div>
    <FilterBar
      v-model:keyword="keywordInput"
      :has-active-filters="hasActiveFilters"
      @search="applyKeyword"
      @clear="clearAllFilters"
      @open-columns="showColumns = true"
    />

    <div v-if="activeChips.length" class="chips-row">
      <span v-for="(chip, i) in activeChips" :key="i" class="chip">
        {{ chip.label }}
        <button @click="chip.clear()"><Icon name="x" :size="11" /></button>
      </span>
      <button class="chip-clear" @click="clearAllFilters">清除全部</button>
    </div>

    <MaterialTable
      :rows="rows"
      :columns="visibleColumns"
      :sort-key="query.sortKey"
      :sort-order="query.sortOrder"
      :filters="query.filters"
      :column-options="columnOptions"
      :loading="loading"
      @sort="onSort"
      @filter-change="onFilterChange"
      @reorder="onReorder"
      @row-click="openDetail"
      @edit="openEdit"
      @delete="askDelete"
    />

    <Pagination
      v-model:page="query.page"
      v-model:page-size="query.pageSize"
      :total="total"
    />

    <!-- 新增：材料庫搜尋 -->
    <MaterialDbSearchDialog
      v-model="showAdd"
      :db-options="columnOptions"
      :creating="creating"
      @create="onCreate"
      @open-match="openMatch"
    />

    <!-- 新增：材料比對建議 -->
    <MaterialMatchDialog
      v-model="showMatch"
      :db-options="columnOptions"
      :initial="matchInitial"
      :creating="creating"
      @create="onCreate"
    />

    <!-- 檢視（唯讀） -->
    <MaterialDetailDialog
      :material="detailMaterial"
      @update:material="detailMaterial = $event"
    />

    <!-- 編輯 -->
    <MaterialEditDialog
      v-model="showEdit"
      :material="editMaterial"
      :options="columnOptions"
      :saving="saving"
      @save="onSaveEdit"
    />

    <!-- 刪除確認 -->
    <ConfirmDialog
      v-model="showDelete"
      title="刪除材料"
      :message="deleteMessage"
      confirm-text="刪除"
      @confirm="onConfirmDelete"
      @cancel="showDelete = false"
    />

    <!-- 欄位設定 -->
    <ColumnSettings
      v-model="showColumns"
      :column-state="columnState"
      @apply="onApplyColumns"
    />

    <!-- 新材料申請狀態清單（僅呈現，進度由系統商端更新） -->
    <RequestStatusDialog
      v-model="reqDialog.open"
      :status="reqDialog.status"
      :items="reqDialog.items"
    />

    <div v-if="toastMsg" class="toast" :class="toastMsg.type">{{ toastMsg.text }}</div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import Icon from './components/Icon.vue'
import StatCards from './components/StatCards.vue'
import RequestStatusBar from './components/RequestStatusBar.vue'
import RequestStatusDialog from './components/RequestStatusDialog.vue'
import FilterBar from './components/FilterBar.vue'
import MaterialTable from './components/MaterialTable.vue'
import Pagination from './components/Pagination.vue'
import ColumnSettings from './components/ColumnSettings.vue'
import MaterialDbSearchDialog from './components/dialogs/MaterialDbSearchDialog.vue'
import MaterialMatchDialog from './components/dialogs/MaterialMatchDialog.vue'
import MaterialDetailDialog from './components/dialogs/MaterialDetailDialog.vue'
import MaterialEditDialog from './components/dialogs/MaterialEditDialog.vue'
import ConfirmDialog from './components/dialogs/ConfirmDialog.vue'
import {
  fetchMaterials,
  fetchOptions,
  fetchRequests,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from './api/materialApi'
import {
  COLUMN_DEFS,
  loadColumnState,
  saveColumnState,
} from './data/columns'
import { exportMaterialsExcel } from './utils/excelExport'

/* ===== 清單狀態 ===== */
const loading = ref(false)
const rows = ref([])
const total = ref(0)
const stats = ref({ total: 0, byType: [] })
const requestCounts = ref({ 待建立: 0, 進行中: 0, 已完成: 0 })
const columnOptions = ref({ brands: [], types: [] })

const keywordInput = ref('')
const query = reactive({
  page: 1,
  pageSize: 20,
  sortKey: 'createdAt',   // 初始排序：依時間，最新在前
  sortOrder: 'desc',
  keyword: '',
  filters: defaultFilters(),
})

function defaultFilters() {
  return {
    code: '',
    brand: [],
    type: [],
    name: '',
    moldTemp: { min: '', max: '' },
    meltTemp: { min: '', max: '' },
    density: { min: '', max: '' },
    mi: { min: '', max: '' },
  }
}

async function load() {
  loading.value = true
  try {
    const res = await fetchMaterials({ ...query })
    rows.value = res.rows
    total.value = res.total
    stats.value = res.stats
    requestCounts.value = res.requests
    // 頁數超出範圍時自動導回有效頁（watch 會再觸發一次 load）
    if (res.page !== query.page) {
      query.page = res.page
    }
  } catch (e) {
    showToast(e.message || '載入失敗', 'error')
  } finally {
    loading.value = false
  }
}

watch(query, load, { deep: true })
onMounted(async () => {
  await load()
  columnOptions.value = await fetchOptions()
})

/* ===== 搜尋與篩選 ===== */
function applyKeyword() {
  query.keyword = keywordInput.value
  query.page = 1
}

function onFilterChange({ key, value }) {
  query.filters[key] = value
  query.page = 1
}

function clearAllFilters() {
  keywordInput.value = ''
  query.keyword = ''
  query.filters = defaultFilters()
  query.page = 1
}

const hasActiveFilters = computed(() => {
  const f = query.filters
  if (query.keyword) return true
  return (
    f.code || f.name ||
    f.brand.length > 0 || f.type.length > 0 ||
    f.moldTemp.min !== '' || f.moldTemp.max !== '' ||
    f.meltTemp.min !== '' || f.meltTemp.max !== '' ||
    f.density.min !== '' || f.density.max !== '' ||
    f.mi.min !== '' || f.mi.max !== ''
  )
})

const activeChips = computed(() => {
  const chips = []
  const f = query.filters
  const clear = (fn) => () => { fn(); query.page = 1 }
  if (query.keyword) {
    chips.push({ label: `關鍵字：${query.keyword}`, clear: clear(() => { query.keyword = ''; keywordInput.value = '' }) })
  }
  if (f.code) chips.push({ label: `代號：${f.code}`, clear: clear(() => (f.code = '')) })
  if (f.name) chips.push({ label: `名稱：${f.name}`, clear: clear(() => (f.name = '')) })
  for (const b of f.brand) chips.push({ label: `廠牌：${b}`, clear: clear(() => (f.brand = f.brand.filter((x) => x !== b))) })
  for (const t of f.type) chips.push({ label: `類型：${t}`, clear: clear(() => (f.type = f.type.filter((x) => x !== t))) })
  const rangeChips = [
    ['moldTemp', '模具溫度'], ['meltTemp', '料溫'], ['density', '密度'], ['mi', 'MI值'],
  ]
  for (const [key, label] of rangeChips) {
    const r = f[key]
    if (r.min !== '' || r.max !== '') {
      const text = `${r.min !== '' ? r.min : '∞'} ~ ${r.max !== '' ? r.max : '∞'}`
      chips.push({ label: `${label}：${text}`, clear: clear(() => (f[key] = { min: '', max: '' })) })
    }
  }
  return chips
})

/* ===== 排序 ===== */
function onSort(key) {
  if (query.sortKey === key) {
    query.sortOrder = query.sortOrder === 'asc' ? 'desc' : 'asc'
  } else {
    query.sortKey = key
    query.sortOrder = 'asc'
  }
  query.page = 1
}

/* ===== 欄位自訂 ===== */
const columnState = ref(loadColumnState())
const showColumns = ref(false)

const visibleColumns = computed(() =>
  columnState.value
    .filter((c) => c.visible)
    .map((c) => COLUMN_DEFS.find((d) => d.key === c.key))
    .filter(Boolean)
)

function onReorder({ from, to }) {
  const arr = columnState.value
  const fromIdx = arr.findIndex((c) => c.key === from)
  const toIdx = arr.findIndex((c) => c.key === to)
  if (fromIdx === -1 || toIdx === -1) return
  const [item] = arr.splice(fromIdx, 1)
  arr.splice(toIdx, 0, item)
  saveColumnState(columnState.value)
}

function onApplyColumns(state) {
  columnState.value = state
  saveColumnState(state)
}

/* ===== 新材料申請狀態 ===== */
const reqDialog = reactive({ open: false, status: '待建立', items: [] })

async function openRequestList(status) {
  reqDialog.status = status
  reqDialog.open = true
  try {
    reqDialog.items = await fetchRequests(status)
  } catch (e) {
    showToast(e.message || '載入申請清單失敗', 'error')
  }
}

/* ===== 新增材料 ===== */
const showAdd = ref(false)
const showMatch = ref(false)
const matchInitial = ref({})
const creating = ref(false)

function openMatch(prefill) {
  showAdd.value = false
  matchInitial.value = prefill || {}
  showMatch.value = true
}

async function onCreate(payload) {
  creating.value = true
  try {
    await createMaterial(payload)
    showAdd.value = false
    showMatch.value = false
    query.page = 1
    query.sortKey = 'createdAt'
    query.sortOrder = 'desc'
    await load()
    columnOptions.value = await fetchOptions()
    if (payload.mode === 'custom') {
      showToast(`新材料申請「${payload.code}」已送出，已通知系統商客制（狀態：待建立）`, 'success')
    } else if (payload.criteria) {
      showToast(`材料「${payload.code}」建立成功（已套用比對輸入資料）`, 'success')
    } else {
      showToast(`材料「${payload.code}」建立成功`, 'success')
    }
  } catch (e) {
    showToast(e.message || '建立失敗', 'error')
  } finally {
    creating.value = false
  }
}

/* ===== 檢視 ===== */
const detailMaterial = ref(null)
function openDetail(row) {
  detailMaterial.value = row
}

/* ===== 編輯 ===== */
const showEdit = ref(false)
const editMaterial = ref(null)
const saving = ref(false)

function openEdit(row) {
  editMaterial.value = row
  showEdit.value = true
}

async function onSaveEdit(patch) {
  saving.value = true
  try {
    await updateMaterial(editMaterial.value.id, patch)
    showEdit.value = false
    await load()
    columnOptions.value = await fetchOptions()
    showToast(`材料「${patch.code}」已更新`, 'success')
  } catch (e) {
    showToast(e.message || '更新失敗', 'error')
  } finally {
    saving.value = false
  }
}

/* ===== 刪除 ===== */
const showDelete = ref(false)
const deleteTarget = ref(null)

const deleteMessage = computed(() =>
  deleteTarget.value
    ? `確定要刪除材料「${deleteTarget.value.code}」（${deleteTarget.value.brand} / ${deleteTarget.value.type} / ${deleteTarget.value.name}）嗎？\n刪除後僅自常用材料清單移除，系統材料資料庫不受影響。`
    : ''
)

function askDelete(row) {
  deleteTarget.value = row
  showDelete.value = true
}

async function onConfirmDelete() {
  const target = deleteTarget.value
  showDelete.value = false
  if (!target) return
  try {
    await deleteMaterial(target.id)
    await load()
    columnOptions.value = await fetchOptions()
    showToast(`材料「${target.code}」已刪除`, 'success')
  } catch (e) {
    showToast(e.message || '刪除失敗', 'error')
  } finally {
    deleteTarget.value = null
  }
}

/* ===== 匯出 Excel ===== */
const exporting = ref(false)

async function onExport() {
  exporting.value = true
  try {
    const res = await fetchMaterials({ ...query, page: 1, pageSize: 'all' })
    if (!res.rows.length) {
      showToast('目前篩選條件下沒有可匯出的資料', 'info')
      return
    }
    exportMaterialsExcel(res.rows)
    showToast(`已匯出 ${res.rows.length} 筆資料至 Excel`, 'success')
  } catch (e) {
    showToast(e.message || '匯出失敗', 'error')
  } finally {
    exporting.value = false
  }
}

/* ===== Toast ===== */
const toastMsg = ref(null)
let toastTimer = null

function showToast(text, type = 'info') {
  toastMsg.value = { text, type }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toastMsg.value = null), 2600)
}
</script>

<style scoped>
.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 22px 14px;
  box-sizing: border-box;
}
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.top-row {
  display: flex;
  align-items: stretch;
  gap: 12px;
  flex-wrap: wrap;
}
.page-title { font-size: 22px; font-weight: 700; letter-spacing: 1px; }
.page-actions { display: flex; align-items: center; gap: 10px; }
</style>
