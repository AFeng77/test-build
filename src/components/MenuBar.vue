<script setup lang="ts">
/**
 * 菜单栏组件
 * 显示由插件贡献的菜单项
 */
import { ref, computed } from 'vue'
import { menuRegistry, commandRegistry, type MenuLocation } from '../core'

// 菜单定义
const menus = [
  { id: 'menubar.file', label: '文件' },
  { id: 'menubar.edit', label: '编辑' },
  { id: 'menubar.view', label: '视图' },
  { id: 'menubar.help', label: '帮助' }
] as const

// 当前打开的菜单
const activeMenu = ref<string | null>(null)

// 获取菜单项
function getMenuItems(location: MenuLocation) {
  return menuRegistry.getMenuItemsWithCommand(location)
}

// 执行命令
async function executeCommand(commandId: string) {
  activeMenu.value = null
  try {
    await commandRegistry.executeCommand(commandId)
  } catch (error) {
    console.error('命令执行失败:', error)
  }
}

// 切换菜单
function toggleMenu(menuId: string) {
  activeMenu.value = activeMenu.value === menuId ? null : menuId
}

// 关闭菜单
function closeMenu() {
  activeMenu.value = null
}
</script>

<template>
  <div class="menu-bar" @mouseleave="closeMenu">
    <div 
      v-for="menu in menus" 
      :key="menu.id" 
      class="menu-item"
      :class="{ active: activeMenu === menu.id }"
      @click="toggleMenu(menu.id)"
      @mouseenter="activeMenu && toggleMenu(menu.id)"
    >
      <span class="menu-label">{{ menu.label }}</span>
      
      <!-- 下拉菜单 -->
      <div v-if="activeMenu === menu.id" class="dropdown">
        <div 
          v-for="item in getMenuItems(menu.id as MenuLocation)" 
          :key="item.command"
          class="dropdown-item"
          @click.stop="executeCommand(item.command)"
        >
          <span class="item-icon">{{ item.commandInfo?.icon || '•' }}</span>
          <span class="item-title">{{ item.commandInfo?.title }}</span>
          <span v-if="item.commandInfo?.category" class="item-category">
            {{ item.commandInfo.category }}
          </span>
        </div>
        
        <div v-if="getMenuItems(menu.id as MenuLocation).length === 0" class="dropdown-empty">
          暂无菜单项
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.menu-bar {
  display: flex;
  align-items: center;
  height: 32px;
  background: linear-gradient(180deg, #2d2d30 0%, #252526 100%);
  border-bottom: 1px solid #1e1e1e;
  padding: 0 8px;
  font-size: 13px;
  user-select: none;
}

.menu-item {
  position: relative;
  padding: 4px 10px;
  cursor: pointer;
  border-radius: 4px;
  color: #cccccc;
  transition: all 0.15s ease;
}

.menu-item:hover,
.menu-item.active {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 200px;
  background: #252526;
  border: 1px solid #454545;
  border-radius: 6px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  padding: 4px 0;
  z-index: 1000;
  animation: dropdown-in 0.15s ease;
}

@keyframes dropdown-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-item {
  display: flex;
  align-items: center;
  padding: 6px 12px;
  cursor: pointer;
  transition: background 0.1s;
}

.dropdown-item:hover {
  background: #094771;
}

.item-icon {
  width: 24px;
  text-align: center;
  margin-right: 8px;
}

.item-title {
  flex: 1;
  color: #cccccc;
}

.item-category {
  font-size: 11px;
  color: #808080;
  margin-left: 12px;
}

.dropdown-empty {
  padding: 12px;
  text-align: center;
  color: #808080;
  font-style: italic;
}
</style>

