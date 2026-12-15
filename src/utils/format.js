/* 顯示格式工具 */

/** 數值範圍顯示：min ~ max 單位 */
export function fmtRange(min, max, unit = '') {
  if (min == null && max == null) return '—'
  const parts = []
  if (min != null) parts.push(min)
  else parts.push('—')
  if (max != null) parts.push(max)
  return parts.join(' ~ ') + (unit ? ` ${unit}` : '')
}

/** 密度顯示（去除尾端多餘 0，最多 4 位） */
export function fmtDensity(v) {
  if (v == null || v === '') return '—'
  const n = Number(v)
  if (Number.isNaN(n)) return '—'
  return String(parseFloat(n.toFixed(4))) + ' g/cm³'
}

/** 數字 + 單位 */
export function fmtNum(v, unit = '') {
  if (v == null || v === '') return '—'
  const n = Number(v)
  if (Number.isNaN(n)) return '—'
  return String(parseFloat(n.toFixed(4))) + (unit ? ` ${unit}` : '')
}

function pad(n) {
  return String(n).padStart(2, '0')
}

/** 時間戳 → YYYY-MM-DD HH:mm */
export function fmtDateTime(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return '—'
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 時間戳 → YYYYMMDD（檔名用） */
export function fmtDateCompact(ts = Date.now()) {
  const d = new Date(ts)
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
}
