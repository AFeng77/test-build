/**
 * 插件系统核心模块导出
 */

// 类型导出
export * from './types'

// 核心模块
export { commandRegistry } from './command-registry'
export { menuRegistry } from './menu-registry'
export { activationEvents } from './activation-events'
export { pluginLoader } from './plugin-loader'
export { 
  createPluginAPI, 
  uiState, 
  dismissMessage, 
  dismissInputBox, 
  dismissQuickPick 
} from './plugin-api'

