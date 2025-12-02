<script setup lang="ts">
/**
 * 命令面板组件
 * 类似 VSCode 的 Ctrl+Shift+P 命令面板
 */
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { commandRegistry, menuRegistry } from '../core'

// 是否显示
const visible = ref(false)

// 搜索关键词
const searchQuery = ref('')

// 输入框引用
const inputRef = ref<HTMLInputElement | null>(null)

// 选中索引
const selectedIndex = ref(0)

// 获取命令面板中的命令
const paletteCommands = computed(() => {
  const items = menuRegistry.getMenuItemsWithCommand('commandPalette')
  const query = searchQuery.value.toLowerCase()
  
  if (!query) {
    return items
  }
  
  return items.filter(item => {
    const title = item.commandInfo?.title?.toLowerCase() || ''
    const category = item.commandInfo?.category?.toLowerCase() || ''
    const command = item.command.toLowerCase()
    
    return title.includes(query) || 
           category.includes(query) || 
           command.includes(query)
  })
})

// 监听搜索变化，重置选中索引
watch(searchQuery, () => {
  selectedIndex.value = 0
})

// 打开命令面板
function open() {
  visible.value = true
  searchQuery.value = ''
  selectedIndex.value = 0
  
  // 聚焦输入框
  setTimeout(() => {
    inputRef.value?.focus()
  }, 50)
}

// 关闭命令面板
function close() {
  visible.value = false
  searchQuery.value = ''
}

// 执行选中的命令
async function executeSelected() {
  const commands = paletteCommands.value
  if (commands.length > 0 && selectedIndex.value < commands.length) {
    const command = commands[selectedIndex.value]
    close()
    
    try {
      await commandRegistry.executeCommand(command.command)
    } catch (error) {
      console.error('命令执行失败:', error)
    }
  }
}

// 执行指定命令
async function executeCommand(commandId: string) {
  close()
  try {
    await commandRegistry.executeCommand(commandId)
  } catch (error) {
    console.error('命令执行失败:', error)
  }
}

// 键盘导航
function handleKeydown(event: KeyboardEvent) {
  const commands = paletteCommands.value
  
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      selectedIndex.value = Math.min(selectedIndex.value + 1, commands.length - 1)
      break
      
    case 'ArrowUp':
      event.preventDefault()
      selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
      break
      
    case 'Enter':
      event.preventDefault()
      executeSelected()
      break
      
    case 'Escape':
      event.preventDefault()
      close()
      break
  }
}

// 全局快捷键监听
function handleGlobalKeydown(event: KeyboardEvent) {
  // Ctrl+Shift+P 或 F1 打开命令面板
  if ((event.ctrlKey && event.shiftKey && event.key === 'P') || event.key === 'F1') {
    event.preventDefault()
    if (visible.value) {
      close()
    } else {
      open()
    }
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleGlobalKeydown)
})

// 暴露方法供外部调用
defineExpose({ open, close })
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="command-palette-overlay" @click.self="close">
      <div class="command-palette">
        <div class="palette-header">
          <span class="palette-icon">⌘</span>
          <input
            ref="inputRef"
            v-model="searchQuery"
            type="text"
            class="palette-input"
            placeholder="输入命令名称..."
            @keydown="handleKeydown"
          />
          <span class="palette-hint">按 ESC 关闭</span>
        </div>
        
        <div class="palette-content">
          <div 
            v-for="(item, index) in paletteCommands" 
            :key="item.command"
            class="palette-item"
            :class="{ selected: index === selectedIndex }"
            @click="executeCommand(item.command)"
            @mouseenter="selectedIndex = index"
          >
            <span class="item-icon">{{ item.commandInfo?.icon || '›' }}</span>
            <span class="item-title">{{ item.commandInfo?.title }}</span>
            <span v-if="item.commandInfo?.category" class="item-category">
              {{ item.commandInfo.category }}
            </span>
            <span class="item-command">{{ item.command }}</span>
          </div>
          
          <div v-if="paletteCommands.length === 0" class="palette-empty">
            <span v-if="searchQuery">没有找到匹配的命令</span>
            <span v-else>暂无可用命令</span>
          </div>
        </div>
        
        <div class="palette-footer">
          <span>↑↓ 导航</span>
          <span>↵ 执行</span>
          <span>Esc 关闭</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.command-palette-overlay {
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

.command-palette {
  width: 600px;
  max-height: 60vh;
  background: #252526;
  border: 1px solid #454545;
  border-radius: 8px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  animation: palette-in 0.2s ease;
}

@keyframes palette-in {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.palette-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #3c3c3c;
  gap: 12px;
}

.palette-icon {
  font-size: 18px;
  color: #569cd6;
}

.palette-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #ffffff;
  font-size: 15px;
  font-family: inherit;
}

.palette-input::placeholder {
  color: #808080;
}

.palette-hint {
  font-size: 11px;
  color: #808080;
}

.palette-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.palette-item {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  cursor: pointer;
  gap: 10px;
  transition: background 0.1s;
}

.palette-item:hover,
.palette-item.selected {
  background: #094771;
}

.item-icon {
  width: 24px;
  text-align: center;
  color: #569cd6;
}

.item-title {
  flex: 1;
  color: #ffffff;
  font-size: 14px;
}

.item-category {
  font-size: 12px;
  color: #808080;
  background: #3c3c3c;
  padding: 2px 8px;
  border-radius: 4px;
}

.item-command {
  font-size: 11px;
  color: #6a6a6a;
  font-family: 'Consolas', 'Courier New', monospace;
}

.palette-empty {
  padding: 24px;
  text-align: center;
  color: #808080;
  font-style: italic;
}

.palette-footer {
  display: flex;
  justify-content: center;
  gap: 24px;
  padding: 8px 16px;
  border-top: 1px solid #3c3c3c;
  font-size: 11px;
  color: #808080;
}
</style>

