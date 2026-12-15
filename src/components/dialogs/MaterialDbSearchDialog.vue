<template>
  <Teleport to="body">
    <div v-if="modelValue" class="dialog-overlay" @click.self="close">
      <div class="dialog-panel wide">
        <div class="dp-head">
          <div class="dp-title">新增材料 — 系統材料庫搜尋</div>
          <button class="icon-btn" @click="close"><Icon name="x" :size="16" /></button>
        </div>
        <div class="dp-body">
          <div class="search-grid">
            <div class="field">
              <label>材料廠牌</label>
              <select v-model="q.brand">
                <option value="">全部</option>
                <option v-for="b in dbOptions.brands" :key="b" :value="b">{{ b }}</option>
              </select>
            </div>
            <div class="field">
              <label>材料類型</label>
              <select v-model="q.type">
                <option value="">全部</option>
                <option v-for="t in dbOptions.types" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
            <div class="field">
              <label>材料規格 / 名稱</label>
              <input
                v-model="q.name"
                placeholder="輸入關鍵字"
                @keyup.enter="doSearch"
              />
            </div>
            <button class="btn primary search-btn" :disabled="searching" @click="doSearch">
              <Icon name="search" :size="14" />{{ searching ? '搜尋中…' : '搜尋' }}
            </button>
          </div>

          <div class="search-results">
            <div v-if="!searched" class="search-hint">
              請設定條件後搜尋系統材料庫；找到後點選一筆，再輸入廠內材料代號即可建立。
            </div>
            <table v-else class="mini-table">
              <thead>
                <tr>
                  <th class="pick-col"></th>
                  <th>材料廠牌</th>
                  <th>材料類型</th>
                  <th>材料規格/名稱</th>
                  <th>模具溫度</th>
                  <th>料溫範圍</th>
                  <th>密度</th>
                  <th>MI值</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="m in results"
                  :key="m.id"
                  :class="{ selected: selectedId === m.id }"
                  @click="selectedId = m.id"
                >
                  <td class="pick-col">
                    <input
                      type="radio"
                      name="db-pick"
                      :checked="selectedId === m.id"
                      @change="selectedId = m.id"
                      @click.stop
                    />
                  </td>
                  <td>{{ m.brand }}</td>
                  <td><span class="type-badge">{{ m.type }}</span></td>
                  <td>{{ m.name }}</td>
                  <td>{{ fmtRange(m.moldTempMin, m.moldTempMax, '°C') }}</td>
                  <td>{{ fmtRange(m.meltTempMin, m.meltTempMax, '°C') }}</td>
                  <td>{{ fmtDensity(m.solidDensity) }}</td>
                  <td>{{ fmtNum(m.mi, 'g/10min') }}</td>
                </tr>
                <tr v-if="!results.length">
                  <td colspan="8" class="empty-cell">
                    <div class="no-result">
                      <div>找不到符合的材料</div>
                      <button class="btn warn" @click="$emit('open-match', { ...q })">
                        資料庫中無此材料？進行比對
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="dp-foot">
          <span class="sel-label">
            <template v-if="selectedItem">
              已選擇：{{ selectedItem.brand }} ／ {{ selectedItem.type }} ／ {{ selectedItem.name }}
            </template>
            <template v-else>請點選一筆材料庫資料</template>
          </span>
          <div class="foot-actions">
            <input
              v-model="code"
              class="code-input"
              placeholder="廠內材料代號（必填）"
              @keyup.enter="submit"
            />
            <button
              class="btn primary"
              :disabled="!canCreate || creating"
              @click="submit"
            >
              {{ creating ? '建立中…' : '建立材料' }}
            </button>
            <button class="btn ghost" @click="close">取消</button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import Icon from '../Icon.vue'
import { searchMaterialDb } from '../../api/materialDbApi'
import { fmtRange, fmtDensity, fmtNum } from '../../utils/format'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  dbOptions: { type: Object, default: () => ({ brands: [], types: [] }) },
  creating: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'create', 'open-match'])

const q = ref({ brand: '', type: '', name: '' })
const searched = ref(false)
const searching = ref(false)
const results = ref([])
const selectedId = ref('')
const code = ref('')

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      selectedId.value = ''
      code.value = ''
      searched.value = false
      results.value = []
      q.value = { brand: '', type: '', name: '' }
    }
  }
)

const selectedItem = computed(() => results.value.find((r) => r.id === selectedId.value) || null)
const canCreate = computed(() => !!selectedItem.value && !!code.value.trim())

async function doSearch() {
  searching.value = true
  try {
    results.value = await searchMaterialDb({
      brand: q.value.brand,
      type: q.value.type,
      nameKeyword: q.value.name,
    })
    searched.value = true
    selectedId.value = ''
  } finally {
    searching.value = false
  }
}

function submit() {
  if (!canCreate.value) return
  emit('create', { mode: 'db', dbId: selectedId.value, code: code.value.trim() })
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.search-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 12px;
  align-items: flex-end;
}
.field { display: flex; flex-direction: column; gap: 5px; }
.field label { font-size: 12.5px; color: var(--text-sub); }
.field input, .field select { width: 100%; }

.search-results {
  margin-top: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  max-height: 320px;
  overflow: auto;
}
.search-hint { padding: 26px 18px; color: var(--text-dim); font-size: 13px; }
.mini-table th { position: sticky; top: 0; z-index: 2; }
.pick-col { width: 34px; text-align: center; }
.no-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 8px;
}

.sel-label { font-size: 12.5px; color: var(--text-sub); }
.foot-actions { display: flex; align-items: center; gap: 10px; }
.code-input { width: 200px; }
</style>
