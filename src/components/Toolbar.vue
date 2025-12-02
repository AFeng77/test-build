<script setup lang="ts">
/**
 * 工具栏组件
 * 显示由插件贡献的工具栏按钮
 */
import { computed } from 'vue'
import { menuRegistry, commandRegistry } from '../core'

// 获取工具栏项目
const toolbarItems = computed(() => {
  return menuRegistry.getMenuItemsWithCommand('toolbar')
})

// 执行命令
async function executeCommand(commandId: string) {
  try {
    await commandRegistry.executeCommand(commandId)
  } catch (error) {
    console.error('命令执行失败:', error)
  }
}
</script>

<template>
  <div class="toolbar">
    <button
      v-for="item in toolbarItems"
      :key="item.command"
      class="toolbar-button"
      :title="item.commandInfo?.title"
      @click="executeCommand(item.command)"
    >
      <span class="button-icon">{{ item.commandInfo?.icon || '⚡' }}</span>
      <span class="button-label">{{ item.commandInfo?.title }}</span>
    </button>
    
    <div v-if="toolbarItems.length === 0" class="toolbar-empty">
      工具栏为空 - 插件未注册任何工具栏项目
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: #333333;
  border-bottom: 1px solid #252526;
  flex-wrap: wrap;
}

.toolbar-button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: linear-gradient(180deg, #3c3c3c 0%, #353535 100%);
  border: 1px solid #4a4a4a;
  border-radius: 6px;
  color: #cccccc;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.15s ease;
}

.toolbar-button:hover {
  background: linear-gradient(180deg, #4a4a4a 0%, #424242 100%);
  border-color: #5a5a5a;
  color: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.toolbar-button:active {
  transform: translateY(0);
  box-shadow: none;
}

.button-icon {
  font-size: 14px;
}

.button-label {
  white-space: nowrap;
}

.toolbar-empty {
  color: #808080;
  font-size: 12px;
  font-style: italic;
  padding: 4px 8px;
}
</style>

