<script setup lang="ts">
/**
 * 主应用组件
 * 整合所有UI组件，展示插件系统功能
 */
import { ref, onMounted } from 'vue'
import { registerBuiltinPlugins } from './plugins'
import MenuBar from './components/MenuBar.vue'
import Toolbar from './components/Toolbar.vue'
import CommandPalette from './components/CommandPalette.vue'
import MessageBox from './components/MessageBox.vue'
import InputBox from './components/InputBox.vue'
import QuickPick from './components/QuickPick.vue'
import PluginPanel from './components/PluginPanel.vue'
import FileList from './components/FileList.vue'

// 命令面板引用
const commandPaletteRef = ref<InstanceType<typeof CommandPalette> | null>(null)

// 初始化状态
const initialized = ref(false)
const error = ref<string | null>(null)

// 打开命令面板
function openCommandPalette() {
  commandPaletteRef.value?.open()
}

// 初始化插件系统
onMounted(async () => {
  try {
    console.log('[App] 正在初始化插件系统...')
    await registerBuiltinPlugins()
    initialized.value = true
    console.log('[App] 插件系统初始化完成!')
  } catch (e) {
    error.value = String(e)
    console.error('[App] 插件系统初始化失败:', e)
  }
})
</script>

<template>
  <div class="app-container">
    <!-- 顶部区域 -->
    <header class="app-header">
      <MenuBar />
      <Toolbar />
    </header>
    
    <!-- 主内容区域 -->
    <main class="app-main">
      <div class="welcome-section">
        <div class="logo">🧩</div>
        <h1 class="title">Vue3 插件系统 Demo</h1>
        <p class="subtitle">类似 VSCode 的 Manifest 插件机制演示</p>
        
        <div class="status-card" :class="{ error: error, success: initialized }">
          <div v-if="error" class="status-error">
            <span class="status-icon">❌</span>
            <span>初始化失败: {{ error }}</span>
          </div>
          <div v-else-if="initialized" class="status-success">
            <span class="status-icon">✅</span>
            <span>插件系统已就绪</span>
          </div>
          <div v-else class="status-loading">
            <span class="status-icon loading">⏳</span>
            <span>正在初始化插件系统...</span>
          </div>
        </div>
      </div>
      
      <div class="content-grid">
        <!-- 文件浏览器 -->
        <FileList />
        
        <!-- 快捷操作 -->
        <div class="action-card">
          <h2 class="card-title">🚀 快捷操作</h2>
          <div class="action-list">
            <button class="action-btn" @click="openCommandPalette">
              <span class="btn-icon">⌨️</span>
              <span class="btn-text">打开命令面板</span>
              <span class="btn-shortcut">Ctrl+Shift+P</span>
            </button>
          </div>
          
          <div class="tips">
            <h3>💡 提示</h3>
            <ul>
              <li>点击顶部菜单栏可以看到插件贡献的菜单项</li>
              <li>工具栏按钮由插件通过 manifest 注册</li>
              <li>按 <kbd>Ctrl+Shift+P</kbd> 或 <kbd>F1</kbd> 打开命令面板</li>
              <li>插件支持懒加载，只在需要时激活</li>
            </ul>
          </div>
        </div>
        
        <!-- 插件面板 -->
        <PluginPanel />
        
        <!-- Manifest 说明 -->
        <div class="info-card">
          <h2 class="card-title">📋 Manifest 结构说明</h2>
          <pre class="code-block"><code>{
  "name": "插件ID",
  "displayName": "显示名称",
  "version": "1.0.0",
  
  // 激活事件 - 控制插件何时加载
  "activationEvents": [
    "*",                    // 立即激活
    "onCommand:xxx",        // 执行命令时激活
    "onStartupFinished"     // 启动完成后激活
  ],
  
  // 贡献点 - 声明插件提供的功能
  "contributes": {
    "commands": [...],      // 命令
    "menus": {...},         // 菜单
    "keybindings": [...]    // 快捷键
  }
}</code></pre>
        </div>
      </div>
    </main>
    
    <!-- 底部状态栏 -->
    <footer class="app-footer">
      <span>Vue3 + TypeScript + Vite</span>
      <span>•</span>
      <span>可打包为 Electron 桌面应用</span>
      <span>•</span>
      <span class="footer-link">查看控制台获取插件日志</span>
    </footer>
    
    <!-- 全局UI组件 -->
    <CommandPalette ref="commandPaletteRef" />
    <MessageBox />
    <InputBox />
    <QuickPick />
  </div>
</template>

<style>
/* 全局样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  background: #1e1e1e;
  color: #cccccc;
  line-height: 1.5;
}

::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

::-webkit-scrollbar-track {
  background: #1e1e1e;
}

::-webkit-scrollbar-thumb {
  background: #424242;
  border-radius: 5px;
}

::-webkit-scrollbar-thumb:hover {
  background: #4f4f4f;
}
</style>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-header {
  flex-shrink: 0;
}

.app-main {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.welcome-section {
  text-align: center;
  padding: 40px 0;
  margin-bottom: 32px;
}

.logo {
  font-size: 64px;
  margin-bottom: 16px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.title {
  font-size: 32px;
  font-weight: 300;
  color: #ffffff;
  margin-bottom: 8px;
  letter-spacing: -0.5px;
}

.subtitle {
  font-size: 16px;
  color: #808080;
  margin-bottom: 24px;
}

.status-card {
  display: inline-flex;
  align-items: center;
  padding: 12px 24px;
  background: #2d2d30;
  border-radius: 8px;
  border: 1px solid #3c3c3c;
}

.status-card.success {
  border-color: #4ec9b0;
  background: rgba(78, 201, 176, 0.1);
}

.status-card.error {
  border-color: #f14c4c;
  background: rgba(241, 76, 76, 0.1);
}

.status-icon {
  margin-right: 8px;
}

.status-icon.loading {
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.action-card,
.info-card {
  background: #252526;
  border: 1px solid #333333;
  border-radius: 8px;
  padding: 20px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #333333;
}

.action-list {
  margin-bottom: 24px;
}

.action-btn {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 14px 16px;
  background: linear-gradient(180deg, #0e639c 0%, #0a4d78 100%);
  border: none;
  border-radius: 6px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: linear-gradient(180deg, #1177bb 0%, #0e639c 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(14, 99, 156, 0.4);
}

.btn-icon {
  font-size: 20px;
  margin-right: 12px;
}

.btn-text {
  flex: 1;
  text-align: left;
  font-size: 14px;
  font-weight: 500;
}

.btn-shortcut {
  font-size: 11px;
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 8px;
  border-radius: 4px;
}

.tips {
  background: #2d2d30;
  border-radius: 6px;
  padding: 16px;
}

.tips h3 {
  font-size: 13px;
  color: #dcdcaa;
  margin-bottom: 12px;
}

.tips ul {
  list-style: none;
}

.tips li {
  font-size: 12px;
  color: #9d9d9d;
  padding: 4px 0;
  padding-left: 16px;
  position: relative;
}

.tips li::before {
  content: '→';
  position: absolute;
  left: 0;
  color: #569cd6;
}

.tips kbd {
  background: #3c3c3c;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 11px;
  font-family: 'Consolas', monospace;
  border: 1px solid #4a4a4a;
}

.code-block {
  background: #1e1e1e;
  border-radius: 6px;
  padding: 16px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.6;
}

.code-block code {
  font-family: 'Consolas', 'Fira Code', monospace;
  color: #9cdcfe;
}

.app-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #007acc;
  color: #ffffff;
  font-size: 12px;
}

.footer-link {
  opacity: 0.8;
  cursor: pointer;
}

.footer-link:hover {
  opacity: 1;
  text-decoration: underline;
}
</style>

