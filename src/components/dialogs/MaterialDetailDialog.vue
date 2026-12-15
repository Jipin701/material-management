<template>
  <Teleport to="body">
    <div v-if="material" class="dialog-overlay" @click.self="close">
      <div class="detail-panel">
        <div class="detail-head">
          <div class="detail-title">材料 檢視</div>
          <button class="icon-btn dark" @click="close">
            <Icon name="x" :size="18" />
          </button>
        </div>

        <div class="detail-body">
          <div class="detail-grid">
            <div class="dg-item">
              <div class="dg-label"><span class="req">*</span>材料代號</div>
              <div class="dg-value strong">{{ material.code || '—' }}</div>
            </div>
            <div class="dg-item">
              <div class="dg-label"><span class="req">*</span>材料廠牌</div>
              <div class="dg-value">{{ material.brand || '—' }}</div>
            </div>
            <div class="dg-item">
              <div class="dg-label"><span class="req">*</span>材料類型</div>
              <div class="dg-value">{{ material.type || '—' }}</div>
            </div>
            <div class="dg-item">
              <div class="dg-label"><span class="req">*</span>材料名稱</div>
              <div class="dg-value">{{ material.name || '—' }}</div>
            </div>
          </div>

          <div class="grad-panel">
            <div class="gp-grid">
              <div class="gp-item">
                <div class="gp-label">模具溫度</div>
                <div class="gp-value">
                  <span>{{ disp(material.moldTempMin) }}</span>
                  <span class="gp-unit">°C</span>
                  <span class="gp-tilde">～</span>
                  <span>{{ disp(material.moldTempMax) }}</span>
                  <span class="gp-unit">°C</span>
                </div>
              </div>
              <div class="gp-item">
                <div class="gp-label">料溫</div>
                <div class="gp-value">
                  <span>{{ disp(material.meltTempMin) }}</span>
                  <span class="gp-unit">°C</span>
                  <span class="gp-tilde">～</span>
                  <span>{{ disp(material.meltTempMax) }}</span>
                  <span class="gp-unit">°C</span>
                </div>
              </div>
              <div class="gp-item">
                <div class="gp-label">乾燥溫度</div>
                <div class="gp-value">
                  <span>{{ disp(material.dryTempMin) }}</span>
                  <span class="gp-unit">°C</span>
                  <span class="gp-tilde">～</span>
                  <span>{{ disp(material.dryTempMax) }}</span>
                  <span class="gp-unit">°C</span>
                </div>
              </div>
              <div class="gp-item">
                <div class="gp-label">乾燥時間</div>
                <div class="gp-value">
                  <span>{{ disp(material.dryTimeMin) }}</span>
                  <span class="gp-unit">hrs</span>
                  <span class="gp-tilde">～</span>
                  <span>{{ disp(material.dryTimeMax) }}</span>
                  <span class="gp-unit">hrs</span>
                </div>
              </div>
              <div class="gp-item">
                <div class="gp-label">縮水率</div>
                <div class="gp-value">
                  <span>{{ disp(material.shrinkMin) }}</span>
                  <span class="gp-unit">%</span>
                  <span class="gp-tilde">～</span>
                  <span>{{ disp(material.shrinkMax) }}</span>
                  <span class="gp-unit">%</span>
                </div>
              </div>
              <div class="gp-item">
                <div class="gp-label">MI</div>
                <div class="gp-value">
                  <span>{{ disp(material.mi) }}</span>
                  <span class="gp-unit">g/10min</span>
                </div>
              </div>
              <div class="gp-item">
                <div class="gp-label">密度</div>
                <div class="gp-value">
                  <span>{{ densityDisp }}</span>
                  <span class="gp-unit">g/cm³</span>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-meta">
            <span>建立時間：{{ fmtDateTime(material.createdAt) }}</span>
            <span>更新時間：{{ fmtDateTime(material.updatedAt) }}</span>
          </div>
        </div>

        <div class="detail-foot">
          <button class="btn teal" @click="close">關閉</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'
import Icon from '../Icon.vue'
import { fmtDateTime } from '../../utils/format'

const props = defineProps({
  material: { type: Object, default: null },
})
const emit = defineEmits(['update:material'])

const densityDisp = computed(() => {
  const v = props.material?.solidDensity
  if (v == null || v === '') return '—'
  return String(parseFloat(Number(v).toFixed(4)))
})

function disp(v) {
  if (v == null || v === '') return ''
  return String(v)
}

function close() {
  emit('update:material', null)
}
</script>

<style scoped>
.detail-panel {
  background: #fdfefe;
  color: #22333b;
  border-radius: 12px;
  width: 560px;
  max-width: 96vw;
  box-shadow: var(--shadow);
  animation: dialogIn 0.18s ease-out;
}
.detail-head {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 16px;
  border-bottom: 1px solid #e4ecef;
}
.detail-title { font-size: 17px; font-weight: 700; }
.detail-head .icon-btn {
  position: absolute;
  right: 12px;
  top: 12px;
  color: #5c707a;
}
.detail-head .icon-btn:hover { background: #eef3f5; color: #22333b; }

.detail-body { padding: 18px 24px 8px; }
.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 24px;
}
.dg-label { font-size: 13px; font-weight: 700; color: #2c404a; }
.req { color: #e5484d; margin-right: 2px; }
.dg-value {
  margin-top: 3px;
  padding: 6px 2px;
  font-size: 14.5px;
  color: #35505c;
  border-bottom: 1px dashed #c9d8de;
}
.dg-value.strong { font-weight: 700; color: #16303c; }

.grad-panel {
  margin-top: 18px;
  border-radius: 12px;
  background: linear-gradient(135deg, #45b6c8 0%, #3a86d4 60%, #3272c9 100%);
  padding: 20px 24px;
  color: #fff;
}
.gp-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 28px;
}
.gp-label { font-size: 13.5px; font-weight: 700; margin-bottom: 6px; }
.gp-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-size: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.35);
  padding-bottom: 4px;
}
.gp-unit { font-size: 11.5px; opacity: 0.85; }
.gp-tilde { opacity: 0.8; font-size: 12px; margin: 0 2px; }

.detail-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #7d939e;
  padding: 12px 2px;
}
.detail-foot {
  display: flex;
  justify-content: flex-end;
  padding: 0 20px 16px;
}
</style>
