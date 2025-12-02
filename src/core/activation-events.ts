/**
 * 激活事件管理器
 * 管理插件的激活时机
 */

import type { ActivationEvent, PluginManifest } from './types'

type ActivationCallback = (pluginId: string) => void | Promise<void>

class ActivationEventManager {
  // 等待特定事件激活的插件
  private pendingActivations = new Map<string, Set<string>>() // event -> pluginIds
  
  // 激活回调
  private activationCallback: ActivationCallback | null = null
  
  // 已触发的事件
  private triggeredEvents = new Set<string>()
  
  /**
   * 设置激活回调（由 PluginLoader 设置）
   */
  setActivationCallback(callback: ActivationCallback) {
    this.activationCallback = callback
  }
  
  /**
   * 注册插件的激活事件
   */
  registerPluginActivation(manifest: PluginManifest) {
    const { name: pluginId, activationEvents } = manifest
    
    for (const event of activationEvents) {
      // 立即激活
      if (event === '*') {
        console.log(`[ActivationEvents] 插件 "${pluginId}" 请求立即激活`)
        this.activatePlugin(pluginId)
        continue
      }
      
      // 检查事件是否已经触发过
      if (this.triggeredEvents.has(event)) {
        console.log(`[ActivationEvents] 事件 "${event}" 已触发，立即激活 "${pluginId}"`)
        this.activatePlugin(pluginId)
        continue
      }
      
      // 添加到等待列表
      if (!this.pendingActivations.has(event)) {
        this.pendingActivations.set(event, new Set())
      }
      this.pendingActivations.get(event)!.add(pluginId)
      console.log(`[ActivationEvents] 插件 "${pluginId}" 等待事件: ${event}`)
    }
  }
  
  /**
   * 触发事件
   */
  async fireEvent(event: string) {
    console.log(`[ActivationEvents] 触发事件: ${event}`)
    this.triggeredEvents.add(event)
    
    // 获取等待此事件的插件
    const pluginIds = this.pendingActivations.get(event)
    
    if (pluginIds && pluginIds.size > 0) {
      // 复制一份，避免在迭代时修改
      const plugins = Array.from(pluginIds)
      
      for (const pluginId of plugins) {
        await this.activatePlugin(pluginId)
        pluginIds.delete(pluginId)
      }
      
      // 清理空集合
      if (pluginIds.size === 0) {
        this.pendingActivations.delete(event)
      }
    }
  }
  
  /**
   * 触发命令事件
   */
  async fireCommandEvent(commandId: string) {
    await this.fireEvent(`onCommand:${commandId}`)
  }
  
  /**
   * 触发视图事件
   */
  async fireViewEvent(viewId: string) {
    await this.fireEvent(`onView:${viewId}`)
  }
  
  /**
   * 触发语言事件
   */
  async fireLanguageEvent(languageId: string) {
    await this.fireEvent(`onLanguage:${languageId}`)
  }
  
  /**
   * 触发工作区包含事件
   */
  async fireWorkspaceContainsEvent(pattern: string) {
    await this.fireEvent(`workspaceContains:${pattern}`)
  }
  
  /**
   * 触发启动完成事件
   */
  async fireStartupFinished() {
    await this.fireEvent('onStartupFinished')
  }
  
  /**
   * 激活插件
   */
  private async activatePlugin(pluginId: string) {
    if (this.activationCallback) {
      await this.activationCallback(pluginId)
    }
  }
  
  /**
   * 检查插件是否有等待的激活事件
   */
  hasPendingActivation(pluginId: string): boolean {
    for (const plugins of this.pendingActivations.values()) {
      if (plugins.has(pluginId)) {
        return true
      }
    }
    return false
  }
  
  /**
   * 移除插件的所有等待激活
   */
  removePluginActivation(pluginId: string) {
    for (const plugins of this.pendingActivations.values()) {
      plugins.delete(pluginId)
    }
  }
  
  /**
   * 获取调试信息
   */
  getDebugInfo() {
    const pending: Record<string, string[]> = {}
    
    for (const [event, plugins] of this.pendingActivations) {
      pending[event] = Array.from(plugins)
    }
    
    return {
      triggeredEvents: Array.from(this.triggeredEvents),
      pendingActivations: pending
    }
  }
}

// 单例导出
export const activationEvents = new ActivationEventManager()

