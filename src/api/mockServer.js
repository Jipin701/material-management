/**
 * Mock 後端：以 localStorage 持久化，Promise + 延遲模擬網路請求。
 * 日後接真實後端時，只需將 materialApi / materialDbApi 內部改呼叫 HTTP，介面維持不變。
 */
import { seedDbMaterials, seedFactoryMaterials } from '../data/seed'

const DB_KEY = 'matmgmt_db_v1'
const FM_KEY = 'matmgmt_factory_v2'
const LATENCY = 180

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const data = JSON.parse(raw)
    return Array.isArray(data) ? data : fallback
  } catch {
    return fallback
  }
}

function writeStore(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

function ensureSeeded() {
  let db = readStore(DB_KEY, [])
  if (!db.length) {
    db = seedDbMaterials()
    writeStore(DB_KEY, db)
  }
  let fm = readStore(FM_KEY, [])
  if (!fm.length) {
    fm = seedFactoryMaterials(db)
    writeStore(FM_KEY, fm)
  }
  return { db, fm }
}

/** 模擬網路延遲 + 錯誤傳遞 */
export function callApi(handler) {
  const wait = LATENCY + Math.random() * 140
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(handler())
      } catch (e) {
        reject(e)
      }
    }, wait)
  })
}

export const store = {
  getDb() {
    return ensureSeeded().db
  },
  getFactory() {
    return ensureSeeded().fm
  },
  setDb(list) {
    writeStore(DB_KEY, list)
  },
  setFactory(list) {
    writeStore(FM_KEY, list)
  },
}

/* ===== 查詢：排序欄位對應 ===== */
export const SORT_FIELD = {
  code: 'code',
  brand: 'brand',
  type: 'type',
  name: 'name',
  moldTemp: 'moldTempMin',
  meltTemp: 'meltTempMin',
  density: 'solidDensity',
  mi: 'mi',
  createdAt: 'createdAt',
}

function num(v) {
  if (v === '' || v == null) return null
  const n = Number(v)
  return Number.isNaN(n) ? null : n
}

function between(value, range) {
  const min = num(range?.min)
  const max = num(range?.max)
  if (value == null) return min == null && max == null
  if (min != null && value < min) return false
  if (max != null && value > max) return false
  return true
}

/** 溫度範圍篩選：材料的 [min,max] 與篩選區間有交集 */
function rangeOverlap(matMin, matMax, range) {
  const min = num(range?.min)
  const max = num(range?.max)
  if (min == null && max == null) return true
  const a = matMin == null ? -Infinity : matMin
  const b = matMax == null ? Infinity : matMax
  return b >= (min == null ? -Infinity : min) && a <= (max == null ? Infinity : max)
}

export function applyFilters(rows, f = {}, keyword = '') {
  let out = rows
  const kw = String(keyword || '').trim().toLowerCase()
  if (kw) {
    out = out.filter(
      (r) =>
        String(r.code || '').toLowerCase().includes(kw) ||
        String(r.name || '').toLowerCase().includes(kw)
    )
  }
  if (f.code) {
    const k = String(f.code).toLowerCase()
    out = out.filter((r) => String(r.code || '').toLowerCase().includes(k))
  }
  if (f.name) {
    const k = String(f.name).toLowerCase()
    out = out.filter((r) => String(r.name || '').toLowerCase().includes(k))
  }
  if (Array.isArray(f.brand) && f.brand.length) {
    out = out.filter((r) => f.brand.includes(r.brand))
  }
  if (Array.isArray(f.type) && f.type.length) {
    out = out.filter((r) => f.type.includes(r.type))
  }
  out = out.filter(
    (r) =>
      rangeOverlap(r.moldTempMin, r.moldTempMax, f.moldTemp) &&
      rangeOverlap(r.meltTempMin, r.meltTempMax, f.meltTemp) &&
      between(r.solidDensity, f.density) &&
      between(r.mi, f.mi)
  )
  return out
}

export function sortRows(rows, sortKey = 'createdAt', sortOrder = 'desc') {
  const field = SORT_FIELD[sortKey] || 'createdAt'
  const dir = sortOrder === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    const va = a[field]
    const vb = b[field]
    if (va == null && vb == null) return 0
    if (va == null) return 1
    if (vb == null) return -1
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
    return String(va).localeCompare(String(vb), 'zh-Hant') * dir
  })
}

export function buildStats(rows) {
  const byTypeMap = new Map()
  for (const r of rows) {
    const t = r.type || '未分類'
    byTypeMap.set(t, (byTypeMap.get(t) || 0) + 1)
  }
  const byType = [...byTypeMap.entries()]
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type, 'zh-Hant'))
  return { total: rows.length, byType }
}

/** 新材料申請狀態統計 */
export function buildRequestCounts(rows) {
  const counts = { 待建立: 0, 進行中: 0, 已完成: 0 }
  for (const r of rows) {
    if (counts[r.requestStatus] != null) counts[r.requestStatus]++
  }
  return counts
}

export function assertUniqueCode(list, code, excludeId = null) {
  const c = String(code || '').trim().toLowerCase()
  if (!c) throw new Error('材料代號為必填欄位')
  const dup = list.find((r) => String(r.code).toLowerCase() === c && r.id !== excludeId)
  if (dup) throw new Error(`材料代號「${dup.code}」已存在，請使用其他代號`)
}
