<script setup lang="ts">
/**
 * 文件列表组件
 * 显示文件浏览器插件中的文件
 */
import { ref, onMounted, watch } from 'vue'
import { commandRegistry, pluginLoader } from '../core'

interface FileItem {
  name: string
  type: 'file' | 'folder'
  children?: FileItem[]
}

// 文件列表
const files = ref<FileItem[]>([])

// 选中的文件
const selectedFile = ref<string | null>(null)

// 加载文件列表
async function loadFiles() {
  try {
    // 尝试从插件获取文件列表
    const plugin = pluginLoader.getPlugin('file-explorer')
    if (plugin?.isActivated) {
      // 动态导入插件模块获取文件
      const module = await import('../plugins/file-explorer/index')
      files.value = module.getFiles()
    }
  } catch (e) {
    console.log('文件列表加载中...')
  }
}

// 定期刷新文件列表
onMounted(() => {
  loadFiles()
  // 每秒刷新一次
  setInterval(loadFiles, 1000)
})

// 执行命令
async function executeCommand(cmd: string, ...args: any[]) {
  try {
    await commandRegistry.executeCommand(cmd, ...args)
    // 刷新列表
    setTimeout(loadFiles, 100)
  } catch (e) {
    console.error(e)
  }
}

// 选择文件
function selectFile(name: string) {
  selectedFile.value = selectedFile.value === name ? null : name
}

// 双击重命名
function handleDoubleClick(name: string) {
  executeCommand('fileExplorer.rename', name)
}

// 右键菜单
function handleContextMenu(e: MouseEvent, name: string) {
  e.preventDefault()
  selectedFile.value = name
}
</script>

<template>
  <div class="file-list-panel">
    <div class="panel-header">
      <span class="panel-title">📂 文件浏览器</span>
      <div class="panel-actions">
        <button class="action-btn" title="新建文件" @click="executeCommand('fileExplorer.newFile')">
          📄
        </button>
        <button class="action-btn" title="新建文件夹" @click="executeCommand('fileExplorer.newFolder')">
          📁
        </button>
        <button class="action-btn" title="刷新" @click="loadFiles">
          🔄
        </button>
      </div>
    </div>
    
    <div class="file-tree">
      <div 
        v-for="file in files" 
        :key="file.name"
        class="file-item"
        :class="{ selected: selectedFile === file.name, folder: file.type === 'folder' }"
        @click="selectFile(file.name)"
        @dblclick="handleDoubleClick(file.name)"
        @contextmenu="handleContextMenu($event, file.name)"
      >
        <span class="file-icon">{{ file.type === 'folder' ? '📁' : '📄' }}</span>
        <span class="file-name">{{ file.name }}</span>
        
        <!-- 操作按钮 -->
        <div v-if="selectedFile === file.name" class="file-actions">
          <button 
            class="file-action-btn" 
            title="重命名"
            @click.stop="executeCommand('fileExplorer.rename', file.name)"
          >✏️</button>
          <button 
            class="file-action-btn" 
            title="删除"
            @click.stop="executeCommand('fileExplorer.delete', file.name)"
          >🗑️</button>
        </div>
      </div>
      
      <div v-if="files.length === 0" class="empty-message">
        <p>📭 文件列表为空</p>
        <p class="hint">点击上方按钮新建文件或文件夹</p>
      </div>
    </div>
    
    <div class="panel-footer">
      <span>{{ files.length }} 个项目</span>
      <span v-if="selectedFile">已选: {{ selectedFile }}</span>
    </div>
  </div>
</template>

<style scoped>
.file-list-panel {
  background: #252526;
  border: 1px solid #333333;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  max-height: 400px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #2d2d30;
  border-bottom: 1px solid #333333;
  border-radius: 8px 8px 0 0;
}

.panel-title {
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
}

.panel-actions {
  display: flex;
  gap: 4px;
}

.action-btn {
  width: 28px;
  height: 28px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.15s;
}

.action-btn:hover {
  background: #3c3c3c;
  border-color: #4a4a4a;
}

.file-tree {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.1s;
  margin-bottom: 2px;
}

.file-item:hover {
  background: #2a2d2e;
}

.file-item.selected {
  background: #094771;
}

.file-item.folder .file-name {
  font-weight: 500;
}

.file-icon {
  margin-right: 8px;
  font-size: 16px;
}

.file-name {
  flex: 1;
  font-size: 13px;
  color: #cccccc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.file-item:hover .file-actions,
.file-item.selected .file-actions {
  opacity: 1;
}

.file-action-btn {
  width: 24px;
  height: 24px;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.1s;
}

.file-action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.empty-message {
  text-align: center;
  padding: 32px 16px;
  color: #808080;
}

.empty-message p {
  margin: 4px 0;
}

.empty-message .hint {
  font-size: 12px;
  color: #6a6a6a;
}

.panel-footer {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  border-top: 1px solid #333333;
  font-size: 11px;
  color: #808080;
}
</style>

