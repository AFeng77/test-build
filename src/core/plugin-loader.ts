/**
 * 插件加载器
 * 负责加载、激活、管理插件生命周期
 */

import { ref, readonly } from 'vue'
import type { 
  PluginManifest, 
  PluginModule, 
  PluginInstance, 
  PluginContext,
  Disposable 
} from './types'
import { commandRegistry } from './command-registry'
import { menuRegistry } from './menu-registry'
import { activationEvents } from './activation-events'
import { createPluginAPI } from './plugin-api'

class PluginLoader {
  // 已加载的插件
  private plugins = ref<Map<string, PluginInstance>>(new Map())
  
  // 插件模块映射 (用于动态导入)
  private pluginModules = new Map<string, () => Promise<PluginModule>>()
  
  constructor() {
    // 设置激活回调
    activationEvents.setActivationCallback(async (pluginId) => {
      await this.activatePlugin(pluginId)
    })
  }
  
  /**
   * 注册插件（加载 manifest）
   */
  registerPlugin(manifest: PluginManifest, moduleLoader: () => Promise<PluginModule>) {
    const pluginId = manifest.name
    
    if (this.plugins.value.has(pluginId)) {
      console.warn(`[PluginLoader] 插件 "${pluginId}" 已注册`)
      return
    }
    
    // 创建插件上下文
    const context: PluginContext = {
      subscriptions: [],
      storagePath: `/storage/${pluginId}`,
      globalStoragePath: '/storage/global',
      extensionPath: `/plugins/${pluginId}`
    }
    
    // 创建插件实例
    const instance: PluginInstance = {
      manifest,
      context,
      isActivated: false
    }
    
    this.plugins.value.set(pluginId, instance)
    this.pluginModules.set(pluginId, moduleLoader)
    
    // 预注册命令（用于菜单显示）
    if (manifest.contributes.commands) {
      for (const cmd of manifest.contributes.commands) {
        // 注册占位命令，等激活后替换
        commandRegistry.registerCommand(
          cmd.command,
          async (...args) => {
            // 触发命令激活事件
            await activationEvents.fireCommandEvent(cmd.command)
            // 重新执行命令
            return commandRegistry.executeCommand(cmd.command, ...args)
          },
          pluginId,
          cmd
        )
      }
    }
    
    // 注册菜单
    if (manifest.contributes.menus) {
      const disposables = menuRegistry.registerMenuItems(manifest.contributes.menus, pluginId)
      context.subscriptions.push(...disposables)
    }
    
    // 注册激活事件
    activationEvents.registerPluginActivation(manifest)
    
    console.log(`[PluginLoader] 注册插件: ${manifest.displayName} (${pluginId})`)
  }
  
  /**
   * 激活插件
   */
  async activatePlugin(pluginId: string): Promise<boolean> {
    const instance = this.plugins.value.get(pluginId)
    
    if (!instance) {
      console.error(`[PluginLoader] 插件 "${pluginId}" 未找到`)
      return false
    }
    
    if (instance.isActivated) {
      console.log(`[PluginLoader] 插件 "${pluginId}" 已激活`)
      return true
    }
    
    console.log(`[PluginLoader] 正在激活插件: ${pluginId}`)
    
    try {
      // 加载插件模块
      const moduleLoader = this.pluginModules.get(pluginId)
      if (!moduleLoader) {
        throw new Error('插件模块加载器未找到')
      }
      
      const module = await moduleLoader()
      instance.module = module
      
      // 重新注册菜单（如果之前被停用过）
      if (instance.manifest.contributes.menus) {
        const disposables = menuRegistry.registerMenuItems(
          instance.manifest.contributes.menus, 
          pluginId
        )
        instance.context.subscriptions.push(...disposables)
      }
      
      // 预注册命令（占位符，会被 activate 中的真实命令覆盖）
      if (instance.manifest.contributes.commands) {
        for (const cmd of instance.manifest.contributes.commands) {
          if (!commandRegistry.hasCommand(cmd.command)) {
            commandRegistry.registerCommand(
              cmd.command,
              async (...args) => {
                return commandRegistry.executeCommand(cmd.command, ...args)
              },
              pluginId,
              cmd
            )
          }
        }
      }
      
      // 创建 API
      const api = createPluginAPI(pluginId)
      
      // 调用 activate
      await module.activate(instance.context, api)
      
      instance.isActivated = true
      console.log(`[PluginLoader] 插件激活成功: ${pluginId}`)
      
      return true
    } catch (error) {
      console.error(`[PluginLoader] 插件激活失败: ${pluginId}`, error)
      return false
    }
  }
  
  /**
   * 停用插件
   */
  async deactivatePlugin(pluginId: string): Promise<boolean> {
    const instance = this.plugins.value.get(pluginId)
    
    if (!instance) {
      console.error(`[PluginLoader] 插件 "${pluginId}" 未找到`)
      return false
    }
    
    if (!instance.isActivated) {
      return true
    }
    
    console.log(`[PluginLoader] 正在停用插件: ${pluginId}`)
    
    try {
      // 调用 deactivate
      if (instance.module?.deactivate) {
        await instance.module.deactivate()
      }
      
      // 清理订阅
      for (const subscription of instance.context.subscriptions) {
        subscription.dispose()
      }
      instance.context.subscriptions = []
      
      // 注销命令
      commandRegistry.unregisterPluginCommands(pluginId)
      
      // 注销菜单
      menuRegistry.unregisterPluginMenus(pluginId)
      
      instance.isActivated = false
      console.log(`[PluginLoader] 插件停用成功: ${pluginId}`)
      
      return true
    } catch (error) {
      console.error(`[PluginLoader] 插件停用失败: ${pluginId}`, error)
      return false
    }
  }
  
  /**
   * 卸载插件
   */
  async unloadPlugin(pluginId: string): Promise<boolean> {
    await this.deactivatePlugin(pluginId)
    
    this.plugins.value.delete(pluginId)
    this.pluginModules.delete(pluginId)
    activationEvents.removePluginActivation(pluginId)
    
    console.log(`[PluginLoader] 插件已卸载: ${pluginId}`)
    return true
  }
  
  /**
   * 激活所有启动时激活的插件
   */
  async activateStartupPlugins() {
    // 触发启动完成事件
    await activationEvents.fireStartupFinished()
  }
  
  /**
   * 获取插件列表
   */
  getPlugins(): PluginInstance[] {
    return Array.from(this.plugins.value.values())
  }
  
  /**
   * 获取插件
   */
  getPlugin(pluginId: string): PluginInstance | undefined {
    return this.plugins.value.get(pluginId)
  }
  
  /**
   * 检查插件是否已激活
   */
  isPluginActivated(pluginId: string): boolean {
    return this.plugins.value.get(pluginId)?.isActivated ?? false
  }
  
  /**
   * 响应式插件列表
   */
  get pluginsRef() {
    return readonly(this.plugins)
  }
}

// 单例导出
export const pluginLoader = new PluginLoader()

