/**
 * 廠內材料 API（目前對接 mockServer，日後抽換為 HTTP 即可）
 */
import {
  callApi,
  store,
  applyFilters,
  sortRows,
  buildStats,
  buildRequestCounts,
  assertUniqueCode,
} from './mockServer'

/** 新材料申請狀態（僅呈現；進度與完成時間由系統商端 API 提供） */
export const REQUEST_STATUSES = ['待建立', '進行中', '已完成']

function requestLastTime(r) {
  const tl = r.requestTimeline || []
  return tl.length ? tl[tl.length - 1].time : r.createdAt || 0
}

/** 分頁查詢 + 排序 + 篩選 + 統計 */
export function fetchMaterials({
  page = 1,
  pageSize = 20,
  sortKey = 'createdAt',
  sortOrder = 'desc',
  keyword = '',
  filters = {},
}) {
  return callApi(() => {
    const all = store.getFactory()
    const filtered = applyFilters(all, filters, keyword)
    const sorted = sortRows(filtered, sortKey, sortOrder)
    const stats = buildStats(all)
    const requests = buildRequestCounts(all)
    if (pageSize === 'all') {
      return { rows: sorted, total: sorted.length, page: 1, pageSize: sorted.length || 1, stats, requests }
    }
    const ps = Math.max(1, Number(pageSize) || 20)
    const totalPages = Math.max(1, Math.ceil(sorted.length / ps))
    const p = Math.min(Math.max(1, Number(page) || 1), totalPages)
    const start = (p - 1) * ps
    return {
      rows: sorted.slice(start, start + ps),
      total: sorted.length,
      page: p,
      pageSize: ps,
      stats,
      requests,
    }
  })
}

/** 某狀態的新材料申請清單（最新在前） */
export function fetchRequests(status) {
  return callApi(() => {
    const rows = store.getFactory().filter((r) => r.requestStatus === status)
    return [...rows].sort((a, b) => requestLastTime(b) - requestLastTime(a))
  })
}

/** 下拉選項（廠牌 / 類型：廠內材料 + 材料庫聯集） */
export function fetchOptions() {
  return callApi(() => {
    const brands = new Set()
    const types = new Set()
    for (const r of store.getFactory()) {
      if (r.brand) brands.add(r.brand)
      if (r.type) types.add(r.type)
    }
    for (const r of store.getDb()) {
      if (r.brand) brands.add(r.brand)
      if (r.type) types.add(r.type)
    }
    const cmp = (a, b) => a.localeCompare(b, 'zh-Hant')
    return { brands: [...brands].sort(cmp), types: [...types].sort(cmp) }
  })
}

/**
 * 新增材料
 * payload:
 *  - { mode:'db', dbId, code }                  由材料庫選取建立（完整參數帶入；搜尋流程用）
 *  - { mode:'db', dbId, code, criteria }        由比對建議選取建立，並以比對輸入資料覆蓋（使用者填寫值優先）
 *  - { mode:'custom', data, code }              自行輸入資訊建立 → 視為新材料申請（狀態：待建立，通知系統商客制）
 */
export function createMaterial(payload) {
  return callApi(() => {
    const list = store.getFactory()
    const code = String(payload.code || '').trim()
    assertUniqueCode(list, code)

    let base = {}
    let dbId = null
    if (payload.mode === 'db') {
      const dbItem = store.getDb().find((d) => d.id === payload.dbId)
      if (!dbItem) throw new Error('找不到所選的材料庫資料，請重新搜尋')
      const { id: _ignore, ...snapshot } = dbItem
      base = snapshot
      dbId = payload.dbId
    } else {
      base = payload.data || {}
    }

    // 將材料庫比對時填寫的輸入資料更新至新建資料（有填寫的欄位優先覆蓋）
    const criteria = payload.criteria || {}
    for (const [k, v] of Object.entries(criteria)) {
      if (v !== '' && v != null) base[k] = v
    }

    const now = Date.now()
    const row = {
      id: `FM-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4).toString(36)}`,
      code,
      dbId,
      ...base,
      createdAt: now,
      updatedAt: now,
    }

    if (payload.mode === 'custom') {
      row.requestStatus = '待建立'
      row.requestTimeline = [{ status: '待建立', time: now }]
    }

    store.setFactory([...list, row])
    return row
  })
}

/** 編輯：僅允許變更材料代號 / 廠牌 / 類型 / 規格名稱 */
export function updateMaterial(id, patch) {
  return callApi(() => {
    const list = store.getFactory()
    const idx = list.findIndex((r) => r.id === id)
    if (idx === -1) throw new Error('找不到該筆材料')
    assertUniqueCode(list, patch.code, id)
    const updated = {
      ...list[idx],
      code: String(patch.code || '').trim(),
      brand: String(patch.brand || '').trim(),
      type: String(patch.type || '').trim(),
      name: String(patch.name || '').trim(),
      updatedAt: Date.now(),
    }
    const next = [...list]
    next[idx] = updated
    store.setFactory(next)
    return updated
  })
}

/** 刪除：僅自廠內常用清單移除，不影響系統材料庫 */
export function deleteMaterial(id) {
  return callApi(() => {
    const list = store.getFactory()
    const target = list.find((r) => r.id === id)
    if (!target) throw new Error('找不到該筆材料')
    store.setFactory(list.filter((r) => r.id !== id))
    return target
  })
}
