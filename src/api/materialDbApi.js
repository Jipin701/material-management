/**
 * 系統材料資料庫 API（搜尋 / 比對建議）— 目前對接 mockServer
 */
import { callApi, store } from './mockServer'
import { scoreMatch } from '../utils/match'

/** 依 廠牌 / 類型 / 規格名稱關鍵字 搜尋材料庫 */
export function searchMaterialDb({ brand = '', type = '', nameKeyword = '' }) {
  return callApi(() => {
    let rows = store.getDb()
    if (brand) rows = rows.filter((r) => r.brand === brand)
    if (type) rows = rows.filter((r) => r.type === type)
    const kw = String(nameKeyword || '').trim().toLowerCase()
    if (kw) {
      rows = rows.filter((r) => String(r.name || '').toLowerCase().includes(kw))
    }
    return rows
  })
}

/** 材料比對：回傳建議適配材料（依相似度由高至低） */
export function matchMaterialDb(criteria) {
  return callApi(() => {
    const all = store.getDb()
    return all
      .map((m) => {
        const { score, reasons } = scoreMatch(criteria, m)
        return { material: m, score, reasons }
      })
      .filter((x) => x.score >= 20)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
  })
}
