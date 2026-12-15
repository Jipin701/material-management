<template>
  <Teleport to="body">
    <div v-if="modelValue" class="dialog-overlay" @click.self="close">
      <div class="dialog-panel match-panel">
        <div class="dp-head">
          <div class="dp-title">資料輸入（<span class="req">*</span> 為必填）— 材料庫比對</div>
          <button class="icon-btn" @click="close"><Icon name="x" :size="16" /></button>
        </div>

        <div class="dp-body">
          <div class="match-grid">
            <div class="field">
              <label><span class="req">*</span>材料廠牌</label>
              <input v-model="form.brand" list="match-brand-list" placeholder="輸入或選擇廠牌" />
              <datalist id="match-brand-list">
                <option v-for="b in dbOptions.brands" :key="b" :value="b" />
              </datalist>
            </div>
            <div class="field">
              <label><span class="req">*</span>材料類型</label>
              <input v-model="form.type" list="match-type-list" placeholder="例：PC+GF30%" />
              <datalist id="match-type-list">
                <option v-for="t in dbOptions.types" :key="t" :value="t" />
              </datalist>
            </div>
            <div class="field">
              <label><span class="req">*</span>材料名稱</label>
              <input v-model="form.name" placeholder="材料規格 / 名稱" />
            </div>

            <div class="field wide-2">
              <label><span class="req">*</span>建議模溫</label>
              <div class="range-row">
                <input v-model="form.moldTempMin" type="number" placeholder="最低" />
                <span class="unit">°C</span>
                <span class="tilde">～</span>
                <input v-model="form.moldTempMax" type="number" placeholder="最高" />
                <span class="unit">°C</span>
              </div>
            </div>

            <div class="field">
              <label><span class="req">*</span>料溫最低溫</label>
              <div class="range-row"><input v-model="form.meltTempMin" type="number" /><span class="unit">°C</span></div>
            </div>
            <div class="field">
              <label><span class="req">*</span>料溫中間溫</label>
              <div class="range-row"><input v-model="form.meltTempMid" type="number" /><span class="unit">°C</span></div>
            </div>
            <div class="field">
              <label><span class="req">*</span>料溫最高溫</label>
              <div class="range-row"><input v-model="form.meltTempMax" type="number" /><span class="unit">°C</span></div>
            </div>

            <div class="field">
              <label>頂出溫度</label>
              <div class="range-row"><input v-model="form.ejectTemp" type="number" /><span class="unit">°C</span></div>
            </div>
            <div class="field">
              <label>熱傳導係數</label>
              <div class="range-row"><input v-model="form.thermalConductivity" type="number" step="0.01" /><span class="unit">W/m-K</span></div>
            </div>
            <div class="field">
              <label><span class="req">*</span>固態密度</label>
              <div class="range-row"><input v-model="form.solidDensity" type="number" step="0.001" /><span class="unit">g/cm³</span></div>
            </div>
            <div class="field">
              <label>液態密度</label>
              <div class="range-row"><input v-model="form.liquidDensity" type="number" step="0.001" /><span class="unit">g/cm³</span></div>
            </div>
            <div class="field">
              <label>比熱</label>
              <div class="range-row"><input v-model="form.specificHeat" type="number" /><span class="unit">J/(kg·K)</span></div>
            </div>
            <div class="field">
              <label>熱擴散係數</label>
              <div class="range-row"><input v-model="form.thermalDiffusion" type="number" step="0.001" /><span class="unit">mm²/s</span></div>
            </div>
            <div class="field">
              <label>最低乾燥溫度</label>
              <div class="range-row"><input v-model="form.dryTempMin" type="number" /><span class="unit">°C</span></div>
            </div>
            <div class="field">
              <label>最高乾燥溫度</label>
              <div class="range-row"><input v-model="form.dryTempMax" type="number" /><span class="unit">°C</span></div>
            </div>
            <div class="field">
              <label>最小乾燥時間</label>
              <div class="range-row"><input v-model="form.dryTimeMin" type="number" /><span class="unit">hrs</span></div>
            </div>
            <div class="field">
              <label>最大乾燥時間</label>
              <div class="range-row"><input v-model="form.dryTimeMax" type="number" /><span class="unit">hrs</span></div>
            </div>
            <div class="field">
              <label>玻璃轉化溫度</label>
              <div class="range-row"><input v-model="form.glassTemp" type="number" /><span class="unit">°C</span></div>
            </div>
            <div class="field">
              <label><span class="req">*</span>MI值</label>
              <div class="range-row"><input v-model="form.mi" type="number" /><span class="unit">g/10min</span></div>
            </div>
            <div class="field">
              <label>材料縮水率</label>
              <div class="range-row">
                <input v-model="form.shrinkMin" type="number" step="0.01" placeholder="min" />
                <span class="unit">%</span>
                <span class="tilde">to</span>
                <input v-model="form.shrinkMax" type="number" step="0.01" placeholder="max" />
                <span class="unit">%</span>
              </div>
            </div>
            <div class="field">
              <label>背壓</label>
              <div class="range-row"><input v-model="form.backPressure" type="number" /><span class="unit">bar</span></div>
            </div>
          </div>

          <div class="match-actions">
            <button class="btn primary" :disabled="matching" @click="doMatch">
              {{ matching ? '比對中…' : '開始比對' }}
            </button>
            <span v-if="matchError" class="err-msg">{{ matchError }}</span>
          </div>

          <div v-if="matched" class="suggest-section">
            <div class="suggest-title">建議適配材料（依相似度排序）</div>
            <div v-if="!suggestions.length" class="suggest-empty">
              材料庫中沒有找到相近的材料，請選擇「建立為新材料」。
            </div>
            <table v-else class="mini-table">
              <thead>
                <tr>
                  <th class="pick-col">選擇</th>
                  <th>相似度</th>
                  <th>材料廠牌</th>
                  <th>材料類型</th>
                  <th>材料規格/名稱</th>
                  <th>模具溫度</th>
                  <th>料溫範圍</th>
                  <th>密度</th>
                  <th>MI值</th>
                  <th>比對依據</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="s in suggestions"
                  :key="s.material.id"
                  :class="{ selected: choice === `db:${s.material.id}` }"
                  @click="choice = `db:${s.material.id}`"
                >
                  <td class="pick-col">
                    <input
                      type="radio"
                      name="match-pick"
                      :value="`db:${s.material.id}`"
                      v-model="choice"
                      @click.stop
                    />
                  </td>
                  <td><span class="score-badge">{{ s.score }}%</span></td>
                  <td>{{ s.material.brand }}</td>
                  <td><span class="type-badge">{{ s.material.type }}</span></td>
                  <td>{{ s.material.name }}</td>
                  <td>{{ fmtRange(s.material.moldTempMin, s.material.moldTempMax, '°C') }}</td>
                  <td>{{ fmtRange(s.material.meltTempMin, s.material.meltTempMax, '°C') }}</td>
                  <td>{{ fmtDensity(s.material.solidDensity) }}</td>
                  <td>{{ fmtNum(s.material.mi, 'g/10min') }}</td>
                  <td class="reason-cell">{{ s.reasons.join('、') || '—' }}</td>
                </tr>
              </tbody>
            </table>
            <label class="custom-opt">
              <input type="radio" value="custom" v-model="choice" />
              <span>以上皆不符合，請額外建立新材料</span>
            </label>
            <p v-if="choice === 'custom'" class="custom-note">
              將通知系統商客制建立新材料，此筆申請會以「待建立」狀態呈現於主畫面。
            </p>
          </div>
        </div>

        <div class="dp-foot">
          <span class="sel-label">
            <template v-if="choice === 'custom'">已選擇：建立新材料申請（將通知系統商客制）</template>
            <template v-else-if="selectedSuggestion">
              已選擇：{{ selectedSuggestion.brand }} ／ {{ selectedSuggestion.type }} ／ {{ selectedSuggestion.name }}
            </template>
            <template v-else>請先比對並選擇建議材料，或選擇建立為新材料</template>
          </span>
          <div class="foot-actions">
            <input
              v-model="code"
              class="code-input"
              placeholder="廠內材料代號（必填）"
              @keyup.enter="submit"
            />
            <button class="btn primary" :disabled="!canCreate || creating" @click="submit">
              {{ creating ? '建立中…' : '完成建立' }}
            </button>
            <button class="btn ghost" @click="close">取消</button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import Icon from '../Icon.vue'
import { matchMaterialDb } from '../../api/materialDbApi'
import { fmtRange, fmtDensity, fmtNum } from '../../utils/format'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  dbOptions: { type: Object, default: () => ({ brands: [], types: [] }) },
  initial: { type: Object, default: () => ({}) },
  creating: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'create'])

const FIELDS = [
  'brand', 'type', 'name',
  'moldTempMin', 'moldTempMax',
  'meltTempMin', 'meltTempMid', 'meltTempMax',
  'ejectTemp', 'thermalConductivity',
  'solidDensity', 'liquidDensity', 'specificHeat', 'thermalDiffusion',
  'dryTempMin', 'dryTempMax', 'dryTimeMin', 'dryTimeMax', 'glassTemp',
  'mi', 'shrinkMin', 'shrinkMax', 'backPressure',
]
const REQUIRED = ['brand', 'type', 'name', 'moldTempMin', 'moldTempMax', 'meltTempMin', 'meltTempMid', 'meltTempMax', 'solidDensity', 'mi']
const LABELS = {
  brand: '材料廠牌', type: '材料類型', name: '材料名稱',
  moldTempMin: '建議模溫(最低)', moldTempMax: '建議模溫(最高)',
  meltTempMin: '料溫最低溫', meltTempMid: '料溫中間溫', meltTempMax: '料溫最高溫',
  solidDensity: '固態密度', mi: 'MI值',
}

const form = reactive({})
const matching = ref(false)
const matched = ref(false)
const suggestions = ref([])
const matchError = ref('')
const choice = ref('')
const code = ref('')

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      for (const f of FIELDS) form[f] = String(props.initial[f] ?? '')
      matched.value = false
      suggestions.value = []
      matchError.value = ''
      choice.value = ''
      code.value = ''
    }
  }
)

const selectedSuggestion = computed(() => {
  if (!choice.value || !choice.value.startsWith('db:')) return null
  const id = choice.value.slice(3)
  return suggestions.value.find((s) => s.material.id === id)?.material || null
})

const canCreate = computed(() => !!choice.value && !!code.value.trim())

async function doMatch() {
  matchError.value = ''
  const missing = REQUIRED.filter((f) => String(form[f] ?? '').trim() === '')
  if (missing.length) {
    matchError.value = `請填寫必填欄位：${missing.map((f) => LABELS[f]).join('、')}`
    return
  }
  matching.value = true
  try {
    suggestions.value = await matchMaterialDb(criteria())
    matched.value = true
    choice.value = ''
  } finally {
    matching.value = false
  }
}

function criteria() {
  const out = {}
  for (const f of FIELDS) {
    const v = String(form[f] ?? '').trim()
    if (v === '') continue
    const n = Number(v)
    out[f] = ['brand', 'type', 'name'].includes(f) ? v : (Number.isNaN(n) ? v : n)
  }
  return out
}

function submit() {
  if (!canCreate.value) return
  if (choice.value === 'custom') {
    // 通知系統商客制建立新材料 → 狀態：待建立
    emit('create', { mode: 'custom', data: criteria(), code: code.value.trim() })
  } else {
    // 選用建議材料建立，並將比對輸入資料更新至新建資料
    emit('create', {
      mode: 'db',
      dbId: choice.value.slice(3),
      code: code.value.trim(),
      criteria: criteria(),
    })
  }
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.match-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px 18px;
}
.field { display: flex; flex-direction: column; gap: 5px; }
.field.wide-2 { grid-column: span 2; }
.field label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}
.req { color: var(--red); margin-right: 2px; }
.range-row {
  display: flex;
  align-items: center;
  gap: 7px;
}
.range-row input { flex: 1; min-width: 0; }
.unit { font-size: 12px; color: var(--text-dim); white-space: nowrap; }
.tilde { color: var(--text-dim); font-size: 12px; }

.match-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 18px;
}
.err-msg { color: var(--orange); font-size: 12.5px; }

.suggest-section {
  margin-top: 18px;
  border-top: 1px dashed var(--border-light);
  padding-top: 14px;
}
.suggest-title {
  font-size: 14px;
  font-weight: 700;
  color: #7ecdf1;
  margin-bottom: 10px;
}
.suggest-empty { color: var(--text-dim); font-size: 13px; padding: 10px 0; }
.suggest-section .mini-table {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  max-height: 260px;
  overflow: auto;
  display: block;
}
.suggest-section :deep(table) { display: table; }
.score-badge {
  display: inline-block;
  background: var(--green-soft);
  color: #6fd398;
  font-weight: 700;
  border-radius: 999px;
  padding: 2px 10px;
  font-size: 12.5px;
}
.reason-cell { color: var(--text-sub); font-size: 12px; }
.pick-col { width: 40px; text-align: center; }
.custom-opt {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-sub);
}
.custom-note {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--orange);
}

.sel-label { font-size: 12.5px; color: var(--text-sub); }
.foot-actions { display: flex; align-items: center; gap: 10px; }
.code-input { width: 200px; }
</style>
