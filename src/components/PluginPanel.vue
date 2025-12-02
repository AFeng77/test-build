<script setup lang="ts">
/**
 * 插件管理面板
 * 显示已加载的插件列表和状态
 */
import { computed } from 'vue'
import { pluginLoader } from '../core'

// 获取插件列表
const plugins = computed(() => pluginLoader.getPlugins())

// 激活插件
async function activatePlugin(pluginId: string) {
  await pluginLoader.activatePlugin(pluginId)
}

// 停用插件
async function deactivatePlugin(pluginId: string) {
  await pluginLoader.deactivatePlugin(pluginId)
}
</script>

<template>
  <div class="plugin-panel">
    <div class="panel-header">
      <span class="panel-title">🧩 已加载的插件</span>
      <span class="plugin-count">{{ plugins.length }}</span>
    </div>
    
    <div class="plugin-list">
      <div 
        v-for="plugin in plugins" 
        :key="plugin.manifest.name"
        class="plugin-item"
        :class="{ activated: plugin.isActivated }"
      >
        <div class="plugin-info">
          <div class="plugin-name">
            {{ plugin.manifest.displayName }}
            <span class="plugin-version">v{{ plugin.manifest.version }}</span>
          </div>
          <div class="plugin-description">
            {{ plugin.manifest.description }}
          </div>
          <div class="plugin-meta">
            <span class="meta-item">
              ID: <code>{{ plugin.manifest.name }}</code>
            </span>
            <span v-if="plugin.manifest.author" class="meta-item">
              作者: {{ plugin.manifest.author }}
            </span>
          </div>
        </div>
        
        <div class="plugin-status">
          <span class="status-badge" :class="{ active: plugin.isActivated }">
            {{ plugin.isActivated ? '已激活' : '未激活' }}
          </span>
          
          <button
            v-if="!plugin.isActivated"
            class="btn-activate"
            @click="activatePlugin(plugin.manifest.name)"
          >
            激活
          </button>
          <button
            v-else
            class="btn-deactivate"
            @click="deactivatePlugin(plugin.manifest.name)"
          >
            停用
          </button>
        </div>
      </div>
      
      <div v-if="plugins.length === 0" class="no-plugins">
        暂无已加载的插件
      </div>
    </div>
  </div>
</template>

<style scoped>
.plugin-panel {
  background: #1e1e1e;
  border: 1px solid #333333;
  border-radius: 8px;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #252526;
  border-bottom: 1px solid #333333;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
}

.plugin-count {
  background: #0e639c;
  color: #ffffff;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
}

.plugin-list {
  padding: 8px;
}

.plugin-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 12px;
  background: #2d2d30;
  border: 1px solid #3c3c3c;
  border-radius: 6px;
  margin-bottom: 8px;
  transition: all 0.15s;
}

.plugin-item:hover {
  border-color: #4a4a4a;
}

.plugin-item.activated {
  border-left: 3px solid #4ec9b0;
}

.plugin-info {
  flex: 1;
}

.plugin-name {
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 4px;
}

.plugin-version {
  font-size: 11px;
  color: #808080;
  font-weight: normal;
  margin-left: 8px;
}

.plugin-description {
  font-size: 12px;
  color: #9d9d9d;
  margin-bottom: 8px;
}

.plugin-meta {
  display: flex;
  gap: 16px;
  font-size: 11px;
  color: #6a6a6a;
}

.meta-item code {
  background: #3c3c3c;
  padding: 1px 4px;
  border-radius: 3px;
  font-family: 'Consolas', 'Courier New', monospace;
}

.plugin-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.status-badge {
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 4px;
  background: #3c3c3c;
  color: #808080;
}

.status-badge.active {
  background: #1e4620;
  color: #4ec9b0;
}

.btn-activate,
.btn-deactivate {
  padding: 5px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-activate {
  background: #0e639c;
  color: #ffffff;
}

.btn-activate:hover {
  background: #1177bb;
}

.btn-deactivate {
  background: #5a1d1d;
  color: #f48771;
}

.btn-deactivate:hover {
  background: #6b2525;
}

.no-plugins {
  padding: 24px;
  text-align: center;
  color: #808080;
  font-style: italic;
}
</style>

