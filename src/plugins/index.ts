/**
 * 插件注册入口
 * 在这里注册所有内置插件
 */

import { pluginLoader } from '../core'
import type { PluginManifest } from '../core/types'

// 导入插件 manifest
import helloWorldManifest from './hello-world/manifest.json'
import fileExplorerManifest from './file-explorer/manifest.json'

/**
 * 注册所有内置插件
 */
export async function registerBuiltinPlugins() {
  console.log('[Plugins] 开始注册内置插件...')
  
  // 注册 Hello World 插件
  pluginLoader.registerPlugin(
    helloWorldManifest as PluginManifest,
    () => import('./hello-world/index').then(m => m.default)
  )
  
  // 注册文件浏览器插件
  pluginLoader.registerPlugin(
    fileExplorerManifest as PluginManifest,
    () => import('./file-explorer/index').then(m => m.default)
  )
  
  console.log('[Plugins] 内置插件注册完成')
  
  // 触发启动完成事件，激活 onStartupFinished 插件
  await pluginLoader.activateStartupPlugins()
}

/**
 * 动态加载外部插件
 * 可以从文件系统或远程加载
 */
export async function loadExternalPlugin(manifestUrl: string, moduleUrl: string) {
  try {
    // 加载 manifest
    const manifestResponse = await fetch(manifestUrl)
    const manifest: PluginManifest = await manifestResponse.json()
    
    // 注册插件
    pluginLoader.registerPlugin(
      manifest,
      () => import(/* @vite-ignore */ moduleUrl).then(m => m.default)
    )
    
    console.log(`[Plugins] 外部插件已加载: ${manifest.displayName}`)
  } catch (error) {
    console.error(`[Plugins] 加载外部插件失败:`, error)
  }
}

