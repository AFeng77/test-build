/**
 * 应用入口
 */
import { createApp } from 'vue'
import App from './App.vue'

// 创建 Vue 应用
const app = createApp(App)

// 挂载应用
app.mount('#app')

console.log('[Main] Vue3 插件系统 Demo 已启动')

