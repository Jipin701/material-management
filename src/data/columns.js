/**
 * 表格欄位定義
 * type: 'text' 文字包含篩選 / 'select' 多選篩選 / 'range' 數值區間篩選 / 'none' 不提供篩選
 */
export const COLUMN_DEFS = [
  { key: 'code', label: '材料代號', type: 'text', defaultVisible: true, sortable: true },
  { key: 'brand', label: '材料廠牌', type: 'select', defaultVisible: false, sortable: true },
  { key: 'type', label: '材料類型', type: 'select', defaultVisible: true, sortable: true },
  { key: 'name', label: '材料規格/名稱', type: 'text', defaultVisible: false, sortable: true },
  { key: 'moldTemp', label: '模具溫度', type: 'range', defaultVisible: true, sortable: true },
  { key: 'meltTemp', label: '料溫範圍', type: 'range', defaultVisible: true, sortable: true },
  { key: 'density', label: '密度', type: 'range', defaultVisible: true, sortable: true },
  { key: 'mi', label: 'MI值', type: 'range', defaultVisible: false, sortable: true },
  { key: 'createdAt', label: '建立時間', type: 'none', defaultVisible: false, sortable: true },
]

export const DEFAULT_COLUMN_STATE = COLUMN_DEFS.map((d) => ({
  key: d.key,
  visible: d.defaultVisible,
}))

const COLUMN_STATE_KEY = 'matmgmt_columns_v1'

export function loadColumnState() {
  try {
    const raw = localStorage.getItem(COLUMN_STATE_KEY)
    if (raw) {
      const arr = JSON.parse(raw)
      if (Array.isArray(arr) && arr.length) {
        // 過濾無效 key 並補齊新增欄位
        const keys = new Set(COLUMN_DEFS.map((d) => d.key))
        const valid = arr.filter((c) => keys.has(c.key))
        for (const d of COLUMN_DEFS) {
          if (!valid.some((c) => c.key === d.key)) {
            valid.push({ key: d.key, visible: d.defaultVisible })
          }
        }
        return valid.map((c) => ({ key: c.key, visible: !!c.visible }))
      }
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_COLUMN_STATE.map((d) => ({ ...d }))
}

export function saveColumnState(state) {
  localStorage.setItem(COLUMN_STATE_KEY, JSON.stringify(state))
}
