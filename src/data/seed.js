/**
 * 種子資料產生器
 * - 系統材料庫（模擬既有材料資料庫）
 * - 廠內常用材料（模擬已建立的材料清單）
 * 使用固定種子的隨機數，確保每次產生內容一致。
 */

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(0x5eed1234)
const ri = (min, max) => Math.floor(rand() * (max - min + 1)) + min
const rf = (min, max, d = 2) => Number((rand() * (max - min) + min).toFixed(d))
const pick = (arr) => arr[Math.floor(rand() * arr.length)]

const BRANDS = [
  'Covestro', 'BASF', 'SABIC', 'LG Chem', '奇美實業', '台塑 Formosa',
  'Toray', 'Teijin', 'Sumitomo', 'Mitsubishi Engineering', '金發科技',
  '錦湖日麗', 'Trinseo', 'Lanxess', 'Asahi Kasei', 'General',
  '金塑國際實業', 'DuPont',
]

const TYPES = [
  'PC', 'ABS', 'PC+ABS', 'PC+GF30%', 'PA6', 'PA66', 'PA66+GF30%',
  'POM', 'PMMA', 'PBT', 'PBT+GF30%', 'PP', 'HDPE', 'TPU',
  'PPS+GF40%', 'LCP', 'SAN', 'PS', 'EVA', 'TPE',
]

/* 各類型物性參考區間：密度 g/cm³ / MI g/10min / 料溫°C / 模溫°C / 縮水率% / Tg°C / 乾燥溫°C / 乾燥時間hrs */
const PROFILE = {
  PC:          { d: [1.19, 1.23], mi: [6, 18],   melt: [260, 310], mold: [80, 120],  shrink: [0.5, 0.8], tg: [140, 150],   dry: [100, 120], dryT: [2, 4] },
  ABS:         { d: [1.03, 1.07], mi: [12, 26],  melt: [220, 260], mold: [40, 80],   shrink: [0.4, 0.7], tg: [100, 110],   dry: [70, 90],   dryT: [2, 4] },
  'PC+ABS':    { d: [1.10, 1.16], mi: [8, 20],   melt: [240, 280], mold: [50, 90],   shrink: [0.4, 0.7], tg: [110, 130],   dry: [80, 100],  dryT: [2, 4] },
  'PC+GF30%':  { d: [1.32, 1.42], mi: [5, 12],   melt: [270, 310], mold: [80, 120],  shrink: [0.15, 0.35], tg: [140, 150], dry: [100, 120], dryT: [3, 5] },
  PA6:         { d: [1.12, 1.16], mi: [10, 40],  melt: [230, 270], mold: [60, 100],  shrink: [0.8, 1.5], tg: [45, 60],     dry: [70, 90],   dryT: [2, 4] },
  PA66:        { d: [1.13, 1.17], mi: [10, 40],  melt: [260, 290], mold: [60, 100],  shrink: [0.8, 1.6], tg: [45, 60],     dry: [70, 90],   dryT: [2, 4] },
  'PA66+GF30%':{ d: [1.34, 1.40], mi: [8, 25],   melt: [270, 300], mold: [80, 110],  shrink: [0.3, 0.6], tg: [45, 60],     dry: [75, 95],   dryT: [3, 5] },
  POM:         { d: [1.40, 1.43], mi: [8, 25],   melt: [190, 215], mold: [80, 110],  shrink: [1.8, 2.5], tg: [-60, -50],   dry: [60, 80],   dryT: [2, 3] },
  PMMA:        { d: [1.17, 1.20], mi: [4, 15],   melt: [220, 260], mold: [50, 90],   shrink: [0.4, 0.8], tg: [100, 110],   dry: [70, 90],   dryT: [2, 4] },
  PBT:         { d: [1.30, 1.34], mi: [8, 20],   melt: [240, 270], mold: [60, 100],  shrink: [1.0, 1.8], tg: [220, 230],   dry: [110, 130], dryT: [2, 4] },
  'PBT+GF30%': { d: [1.48, 1.56], mi: [8, 18],   melt: [250, 275], mold: [70, 110],  shrink: [0.4, 0.8], tg: [220, 230],   dry: [110, 130], dryT: [3, 5] },
  PP:          { d: [0.89, 0.92], mi: [8, 35],   melt: [200, 250], mold: [30, 70],   shrink: [1.2, 2.0], tg: [-10, 5],     dry: [40, 60],   dryT: [1, 2] },
  HDPE:        { d: [0.94, 0.97], mi: [4, 25],   melt: [200, 240], mold: [30, 60],   shrink: [1.5, 3.0], tg: [-120, -100], dry: [40, 60],   dryT: [1, 2] },
  TPU:         { d: [1.10, 1.25], mi: [8, 30],   melt: [190, 230], mold: [30, 60],   shrink: [0.8, 2.0], tg: [-40, -20],   dry: [70, 95],   dryT: [2, 4] },
  'PPS+GF40%': { d: [1.55, 1.67], mi: [15, 45],  melt: [300, 330], mold: [130, 160], shrink: [0.15, 0.35], tg: [85, 95],   dry: [120, 150], dryT: [2, 4] },
  LCP:         { d: [1.35, 1.45], mi: [20, 60],  melt: [320, 360], mold: [140, 180], shrink: [0.0, 0.3], tg: [120, 140],   dry: [120, 150], dryT: [2, 4] },
  SAN:         { d: [1.07, 1.10], mi: [6, 18],   melt: [220, 260], mold: [50, 80],   shrink: [0.4, 0.7], tg: [100, 110],   dry: [70, 90],   dryT: [2, 3] },
  PS:          { d: [1.04, 1.07], mi: [8, 20],   melt: [200, 250], mold: [40, 70],   shrink: [0.4, 0.7], tg: [90, 105],    dry: [60, 80],   dryT: [2, 3] },
  EVA:         { d: [0.93, 0.95], mi: [5, 30],   melt: [180, 220], mold: [20, 50],   shrink: [1.0, 2.0], tg: [-60, -40],   dry: [40, 60],   dryT: [1, 2] },
  TPE:         { d: [0.88, 1.05], mi: [10, 40],  melt: [170, 220], mold: [20, 50],   shrink: [1.0, 2.5], tg: [-50, -30],   dry: [40, 60],   dryT: [1, 3] },
}

const FALLBACK_PROFILE = {
  d: [1.0, 1.4], mi: [5, 30], melt: [200, 300], mold: [40, 120],
  shrink: [0.3, 1.5], tg: [60, 140], dry: [70, 110], dryT: [2, 4],
}

function typeBase(type) {
  return (type || '').split('+')[0].replace(/[^A-Za-z]/g, '') || 'MT'
}

/** 產生系統材料庫（約 80 筆） */
export function seedDbMaterials() {
  const list = []
  const seen = new Set()
  for (let i = 0; i < 80; i++) {
    const type = pick(TYPES)
    const p = PROFILE[type] || FALLBACK_PROFILE
    const brand = pick(BRANDS)
    let name = `${typeBase(type)}-${ri(100, 999)}${rand() < 0.35 ? String.fromCharCode(65 + ri(0, 5)) : ''}`
    let guard = 0
    while (seen.has(`${brand}|${type}|${name}`) && guard++ < 30) {
      name = `${typeBase(type)}-${ri(100, 999)}${rand() < 0.35 ? String.fromCharCode(65 + ri(0, 5)) : ''}`
    }
    seen.add(`${brand}|${type}|${name}`)

    const moldTempMin = ri(p.mold[0], p.mold[1])
    const meltTempMin = ri(p.melt[0], p.melt[1])
    const meltTempMid = meltTempMin + ri(15, 30)
    const solidDensity = rf(p.d[0], p.d[1], 3)
    const shrinkMin = rf(p.shrink[0], p.shrink[1], 2)
    const dryTempMin = ri(p.dry[0], p.dry[1])
    const dryTimeMin = ri(p.dryT[0], p.dryT[1])

    list.push({
      id: `MDB-${String(i + 1).padStart(3, '0')}`,
      brand,
      type,
      name,
      moldTempMin,
      moldTempMax: moldTempMin + ri(20, 50),
      meltTempMin,
      meltTempMid,
      meltTempMax: meltTempMid + ri(10, 25),
      ejectTemp: ri(70, 110),
      thermalConductivity: rf(0.15, 0.35, 2),
      solidDensity,
      liquidDensity: Number((solidDensity - rf(0.02, 0.06, 3)).toFixed(3)),
      specificHeat: ri(1000, 2000),
      thermalDiffusion: rf(0.08, 0.2, 3),
      dryTempMin,
      dryTempMax: dryTempMin + ri(10, 25),
      dryTimeMin,
      dryTimeMax: dryTimeMin + ri(1, 2),
      glassTemp: ri(p.tg[0], p.tg[1]),
      mi: ri(p.mi[0], p.mi[1]),
      shrinkMin,
      shrinkMax: Number((shrinkMin + rf(0.1, 0.5, 2)).toFixed(2)),
      backPressure: ri(50, 150),
    })
  }
  return list
}

/** 產生廠內常用材料（56 筆，建立時間分散於近半年） */
export function seedFactoryMaterials(dbList) {
  const codes = new Set()
  const H = 3600 * 1000
  let ts = Date.now()
  const list = []
  for (let i = 0; i < 56; i++) {
    const src = dbList[Math.floor(rand() * dbList.length)]
    ts -= ri(i === 0 ? 1 : 24, i === 0 ? 48 : 200) * H
    const num = String(ri(100, 1299))
    let code
    switch (i % 6) {
      case 0: code = num; break
      case 1: code = `${num}-Test`; break
      case 2: code = `${num}test`; break
      case 3: code = `${num}test-${ri(1, 3)}`; break
      case 4: code = `${typeBase(src.type)}-${ri(100, 999)}`; break
      default: code = `M-${ri(1000, 9999)}`
    }
    let guard = 0
    while (codes.has(code.toLowerCase()) && guard++ < 30) {
      code = `${code}-${ri(1, 9)}`
    }
    codes.add(code.toLowerCase())

    const { id: _dbId, ...snapshot } = src
    list.push({
      id: `FM-${String(i + 1).padStart(4, '0')}`,
      code,
      dbId: src.id,
      ...snapshot,
      createdAt: ts,
      updatedAt: ts + ri(0, 72) * H,
    })
  }

  // 示意資料：2 筆新材料申請（呈現 進行中 / 已完成 狀態與進度時間）
  const withTimeline = (item, stages) => {
    item.requestStatus = stages[stages.length - 1]
    item.requestTimeline = stages.map((s, i) => ({
      status: s,
      time: item.createdAt + i * ri(20, 60) * H,
    }))
  }
  withTimeline(list[8], ['待建立', '進行中'])
  withTimeline(list[19], ['待建立', '進行中', '已完成'])

  return list
}
