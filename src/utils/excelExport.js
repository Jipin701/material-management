/**
 * Excel 匯出（固定格式欄位，僅匯出目前篩選後的資料）
 */
import * as XLSX from 'xlsx'
import { fmtDateCompact } from './format'

const HEADER = [
  '材料代號', '材料廠牌', '材料類型', '材料規格/名稱',
  '模具溫度-最低(°C)', '模具溫度-最高(°C)',
  '料溫-最低(°C)', '料溫-中間(°C)', '料溫-最高(°C)',
  '密度(g/cm³)', 'MI值(g/10min)', '建立時間',
]

function pad(n) {
  return String(n).padStart(2, '0')
}

function fmtTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function exportMaterialsExcel(rows) {
  const data = rows.map((r) => [
    r.code ?? '',
    r.brand ?? '',
    r.type ?? '',
    r.name ?? '',
    r.moldTempMin ?? '',
    r.moldTempMax ?? '',
    r.meltTempMin ?? '',
    r.meltTempMid ?? '',
    r.meltTempMax ?? '',
    r.solidDensity ?? '',
    r.mi ?? '',
    fmtTime(r.createdAt),
  ])
  const ws = XLSX.utils.aoa_to_sheet([HEADER, ...data])
  ws['!cols'] = [
    { wch: 14 }, { wch: 18 }, { wch: 14 }, { wch: 16 },
    { wch: 16 }, { wch: 16 },
    { wch: 14 }, { wch: 14 }, { wch: 14 },
    { wch: 12 }, { wch: 14 }, { wch: 18 },
  ]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '材料清單')
  XLSX.writeFile(wb, `材料清單_${fmtDateCompact()}.xlsx`)
}
