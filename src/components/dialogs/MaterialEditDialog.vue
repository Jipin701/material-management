<template>
  <Teleport to="body">
    <div v-if="modelValue" class="dialog-overlay" @click.self="close">
      <div class="dialog-panel edit-panel">
        <div class="dp-head">
          <div class="dp-title">編輯材料</div>
          <button class="icon-btn" @click="close"><Icon name="x" :size="16" /></button>
        </div>
        <div class="dp-body">
          <p class="edit-hint">僅可變更材料代號、材料廠牌、材料類型、材料規格/名稱。</p>
          <div class="field">
            <label><span class="req">*</span>材料代號</label>
            <input v-model="draft.code" placeholder="廠內材料代號" />
          </div>
          <div class="field">
            <label><span class="req">*</span>材料廠牌</label>
            <input v-model="draft.brand" list="edit-brand-list" placeholder="輸入或選擇廠牌" />
            <datalist id="edit-brand-list">
              <option v-for="b in options.brands" :key="b" :value="b" />
            </datalist>
          </div>
          <div class="field">
            <label><span class="req">*</span>材料類型</label>
            <input v-model="draft.type" list="edit-type-list" placeholder="例：PC+GF30%" />
            <datalist id="edit-type-list">
              <option v-for="t in options.types" :key="t" :value="t" />
            </datalist>
          </div>
          <div class="field">
            <label><span class="req">*</span>材料規格 / 名稱</label>
            <input v-model="draft.name" placeholder="材料規格 / 名稱" />
          </div>
          <div class="edit-meta">
            <span>建立時間：{{ fmtDateTime(material?.createdAt) }}</span>
            <span>更新時間：{{ fmtDateTime(material?.updatedAt) }}</span>
          </div>
        </div>
        <div class="dp-foot">
          <button class="btn ghost" @click="close">取消</button>
          <button class="btn primary" :disabled="!valid || saving" @click="save">
            {{ saving ? '儲存中…' : '儲存' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import Icon from '../Icon.vue'
import { fmtDateTime } from '../../utils/format'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  material: { type: Object, default: null },
  options: { type: Object, default: () => ({ brands: [], types: [] }) },
  saving: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'save'])

const draft = reactive({ code: '', brand: '', type: '', name: '' })

watch(
  () => props.modelValue,
  (open) => {
    if (open && props.material) {
      draft.code = props.material.code || ''
      draft.brand = props.material.brand || ''
      draft.type = props.material.type || ''
      draft.name = props.material.name || ''
    }
  }
)

const valid = computed(
  () =>
    draft.code.trim() !== '' &&
    draft.brand.trim() !== '' &&
    draft.type.trim() !== '' &&
    draft.name.trim() !== ''
)

function save() {
  if (!valid.value) return
  emit('save', {
    code: draft.code.trim(),
    brand: draft.brand.trim(),
    type: draft.type.trim(),
    name: draft.name.trim(),
  })
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.edit-panel { width: 440px; }
.edit-hint {
  margin: 0 0 14px;
  font-size: 12.5px;
  color: var(--text-sub);
}
.field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 13px; }
.field label { font-size: 13px; font-weight: 600; }
.req { color: var(--red); margin-right: 2px; }
.edit-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-dim);
  margin-top: 4px;
}
</style>
