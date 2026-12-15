/**
 * 材料庫比對評分（模擬版本，日後可改為後端 API 計算）
 * 評分組成：
 * - 相同廠牌 +30
 * - 相同類型 +25／類型家族相近 +12
 * - 名稱相似度（bigram Dice）最高 +15
 * - 模溫／料溫中間溫／密度／MI值 接近度 合計最高 +15
 */

function bigrams(str) {
  const s = String(str || '').toLowerCase().replace(/\s+/g, '')
  const set = new Set()
  for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2))
  return set
}

export function stringSimilarity(a, b) {
  if (!a || !b) return 0
  if (a.toLowerCase() === b.toLowerCase()) return 1
  const A = bigrams(a)
  const B = bigrams(b)
  if (!A.size || !B.size) return 0
  let inter = 0
  A.forEach((x) => { if (B.has(x)) inter++ })
  return (2 * inter) / (A.size + B.size)
}

/** 類型家族：PC+GF30% → PC */
function typeFamily(t) {
  return String(t || '').split('+')[0].replace(/[^A-Za-z]/g, '').toUpperCase()
}

function closeness(a, b) {
  if (a == null || b == null || a === '' || b === '') return 0
  const na = Number(a)
  const nb = Number(b)
  if (Number.isNaN(na) || Number.isNaN(nb)) return 0
  const denom = Math.max(Math.abs(na), Math.abs(nb), 1)
  return Math.max(0, 1 - Math.abs(na - nb) / denom)
}

export function scoreMatch(criteria, m) {
  let score = 0
  const reasons = []
  if (criteria.brand && m.brand === criteria.brand) {
    score += 30
    reasons.push('相同廠牌')
  }
  if (criteria.type && m.type === criteria.type) {
    score += 25
    reasons.push('相同類型')
  } else if (criteria.type && typeFamily(criteria.type) && typeFamily(criteria.type) === typeFamily(m.type)) {
    score += 12
    reasons.push('類型相近')
  }
  const ns = stringSimilarity(criteria.name, m.name)
  score += ns * 15
  if (ns >= 0.6) reasons.push('名稱相似')

  const pairs = [
    [criteria.moldTempMin, m.moldTempMin, 4, '模溫接近'],
    [criteria.meltTempMid, m.meltTempMid, 4, '料溫接近'],
    [criteria.solidDensity, m.solidDensity, 3, '密度接近'],
    [criteria.mi, m.mi, 4, 'MI值接近'],
  ]
  for (const [a, b, w, tag] of pairs) {
    const c = closeness(a, b)
    score += c * w
    if (c >= 0.9) reasons.push(tag)
  }
  return { score: Math.round(Math.min(100, score)), reasons: [...new Set(reasons)] }
}
