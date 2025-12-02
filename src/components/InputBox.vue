<script setup lang="ts">
/**
 * 输入框组件
 * 显示插件通过 window.showInputBox 请求的输入框
 */
import { ref, watch } from 'vue'
import { uiState, dismissInputBox } from '../core'

const inputValue = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

// 监听显示状态
watch(
  () => uiState.inputBox.value.visible,
  (visible) => {
    if (visible) {
      inputValue.value = uiState.inputBox.value.value || ''
      setTimeout(() => {
        inputRef.value?.focus()
        inputRef.value?.select()
      }, 50)
    }
  }
)

// 确认
function handleConfirm() {
  dismissInputBox(inputValue.value)
}

// 取消
function handleCancel() {
  dismissInputBox(undefined)
}

// 键盘事件
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    handleConfirm()
  } else if (event.key === 'Escape') {
    handleCancel()
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="uiState.inputBox.value.visible" class="input-overlay" @click.self="handleCancel">
      <div class="input-box">
        <div class="input-header">
          <span class="input-prompt">{{ uiState.inputBox.value.prompt || '请输入' }}</span>
        </div>
        
        <input
          ref="inputRef"
          v-model="inputValue"
          type="text"
          class="input-field"
          @keydown="handleKeydown"
        />
        
        <div class="input-actions">
          <button class="btn-cancel" @click="handleCancel">取消</button>
          <button class="btn-confirm" @click="handleConfirm">确定</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.input-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  padding-top: 20vh;
  z-index: 9999;
  animation: overlay-in 0.15s ease;
}

@keyframes overlay-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.input-box {
  width: 400px;
  background: #252526;
  border: 1px solid #454545;
  border-radius: 8px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);
  padding: 16px;
  animation: box-in 0.2s ease;
}

@keyframes box-in {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.input-header {
  margin-bottom: 12px;
}

.input-prompt {
  color: #cccccc;
  font-size: 14px;
}

.input-field {
  width: 100%;
  padding: 10px 12px;
  background: #3c3c3c;
  border: 1px solid #5a5a5a;
  border-radius: 6px;
  color: #ffffff;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s;
}

.input-field:focus {
  border-color: #007acc;
}

.input-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.btn-cancel,
.btn-confirm {
  padding: 8px 20px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-cancel {
  background: #3c3c3c;
  color: #cccccc;
}

.btn-cancel:hover {
  background: #4a4a4a;
}

.btn-confirm {
  background: #0e639c;
  color: #ffffff;
}

.btn-confirm:hover {
  background: #1177bb;
}
</style>

