<template>
  <Teleport to="body">
    <div v-if="modelValue" class="dialog-overlay" @click.self="$emit('cancel')">
      <div class="dialog-panel confirm-panel">
        <div class="confirm-body">
          <div class="confirm-title">{{ title }}</div>
          <div class="confirm-msg">{{ message }}</div>
        </div>
        <div class="dp-foot">
          <button class="btn ghost" @click="$emit('cancel')">取消</button>
          <button class="btn danger" @click="$emit('confirm')">{{ confirmText }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '確認操作' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: '確認' },
})
defineEmits(['update:modelValue', 'confirm', 'cancel'])
</script>

<style scoped>
.confirm-panel { width: 400px; }
.confirm-body { padding: 22px 22px 6px; }
.confirm-title { font-size: 16px; font-weight: 700; margin-bottom: 10px; }
.confirm-msg {
  font-size: 13.5px;
  color: var(--text-sub);
  line-height: 1.7;
  white-space: pre-line;
}
.dp-foot { justify-content: flex-end; }
</style>
