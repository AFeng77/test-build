<script setup lang="ts">
/**
 * 快速选择组件
 * 显示插件通过 window.showQuickPick 请求的选择列表
 */
import { ref, watch } from 'vue'
import { uiState, dismissQuickPick } from '../core'

const selectedIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const searchQuery = ref('')

// 监听显示状态
watch(
  () => uiState.quickPick.value.visible,
  (visible) => {
    if (visible) {
      selectedIndex.value = 0
      searchQuery.value = ''
      setTimeout(() => {
        inputRef.value?.focus()
      }, 50)
    }
  }
)

// 过滤后的选项
function getFilteredItems() {
  const items = uiState.quickPick.value.items || []
  const query = searchQuery.value.toLowerCase()
  
  if (!query) return items
  
  return items.filter(item => item.toLowerCase().includes(query))
}

// 选择项目
function handleSelect(item: string) {
  dismissQuickPick(item)
}

// 取消
function handleCancel() {
  dismissQuickPick(undefined)
}

// 键盘事件
function handleKeydown(event: KeyboardEvent) {
  const items = getFilteredItems()
  
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      selectedIndex.value = Math.min(selectedIndex.value + 1, items.length - 1)
      break
      
    case 'ArrowUp':
      event.preventDefault()
      selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
      break
      
    case 'Enter':
      event.preventDefault()
      if (items.length > 0) {
        handleSelect(items[selectedIndex.value])
      }
      break
      
    case 'Escape':
      event.preventDefault()
      handleCancel()
      break
  }
}

// 重置索引
watch(searchQuery, () => {
  selectedIndex.value = 0
})
</script>

<template>
  <Teleport to="body">
    <div v-if="uiState.quickPick.value.visible" class="quickpick-overlay" @click.self="handleCancel">
      <div class="quickpick-box">
        <div class="quickpick-header">
          <input
            ref="inputRef"
            v-model="searchQuery"
            type="text"
            class="quickpick-input"
            :placeholder="uiState.quickPick.value.placeholder || '选择一个选项...'"
            @keydown="handleKeydown"
          />
        </div>
        
        <div class="quickpick-content">
          <div
            v-for="(item, index) in getFilteredItems()"
            :key="item"
            class="quickpick-item"
            :class="{ selected: index === selectedIndex }"
            @click="handleSelect(item)"
            @mouseenter="selectedIndex = index"
          >
            {{ item }}
          </div>
          
          <div v-if="getFilteredItems().length === 0" class="quickpick-empty">
            没有匹配的选项
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.quickpick-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  padding-top: 15vh;
  z-index: 9999;
  animation: overlay-in 0.15s ease;
}

@keyframes overlay-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.quickpick-box {
  width: 500px;
  max-height: 50vh;
  background: #252526;
  border: 1px solid #454545;
  border-radius: 8px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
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

.quickpick-header {
  padding: 12px;
  border-bottom: 1px solid #3c3c3c;
}

.quickpick-input {
  width: 100%;
  padding: 8px 12px;
  background: #3c3c3c;
  border: 1px solid #5a5a5a;
  border-radius: 6px;
  color: #ffffff;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s;
}

.quickpick-input:focus {
  border-color: #007acc;
}

.quickpick-content {
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
}

.quickpick-item {
  padding: 10px 16px;
  color: #cccccc;
  cursor: pointer;
  transition: background 0.1s;
}

.quickpick-item:hover,
.quickpick-item.selected {
  background: #094771;
  color: #ffffff;
}

.quickpick-empty {
  padding: 20px;
  text-align: center;
  color: #808080;
  font-style: italic;
}
</style>

