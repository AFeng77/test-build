/**
 * 命令注册中心
 * 管理所有插件注册的命令
 */

import { ref, readonly } from 'vue'
import type { RegisteredCommand, Disposable, CommandContribution } from './types'

class CommandRegistry {
  private commands = ref<Map<string, RegisteredCommand>>(new Map())
  
  /**
   * 注册命令
   */
  registerCommand(
    id: string, 
    handler: (...args: any[]) => any,
    pluginId: string,
    contribution?: CommandContribution
  ): Disposable {
    if (this.commands.value.has(id)) {
      console.warn(`[CommandRegistry] 命令 "${id}" 已存在，将被覆盖`)
    }
    
    const command: RegisteredCommand = {
      id,
      title: contribution?.title || id,
      category: contribution?.category,
      icon: contribution?.icon,
      handler,
      pluginId
    }
    
    this.commands.value.set(id, command)
    console.log(`[CommandRegistry] 注册命令: ${id}`)
    
    return {
      dispose: () => {
        this.commands.value.delete(id)
        console.log(`[CommandRegistry] 注销命令: ${id}`)
      }
    }
  }
  
  /**
   * 执行命令
   */
  async executeCommand<T = any>(id: string, ...args: any[]): Promise<T> {
    const command = this.commands.value.get(id)
    
    if (!command) {
      throw new Error(`命令 "${id}" 未找到`)
    }
    
    console.log(`[CommandRegistry] 执行命令: ${id}`, args)
    
    try {
      const result = await command.handler(...args)
      return result as T
    } catch (error) {
      console.error(`[CommandRegistry] 命令执行失败: ${id}`, error)
      throw error
    }
  }
  
  /**
   * 检查命令是否存在
   */
  hasCommand(id: string): boolean {
    return this.commands.value.has(id)
  }
  
  /**
   * 获取所有命令ID
   */
  getCommands(): string[] {
    return Array.from(this.commands.value.keys())
  }
  
  /**
   * 获取所有命令详情
   */
  getAllCommands(): RegisteredCommand[] {
    return Array.from(this.commands.value.values())
  }
  
  /**
   * 根据分类获取命令
   */
  getCommandsByCategory(category: string): RegisteredCommand[] {
    return this.getAllCommands().filter(cmd => cmd.category === category)
  }
  
  /**
   * 获取命令详情
   */
  getCommand(id: string): RegisteredCommand | undefined {
    return this.commands.value.get(id)
  }
  
  /**
   * 注销插件的所有命令
   */
  unregisterPluginCommands(pluginId: string): void {
    const toRemove: string[] = []
    
    this.commands.value.forEach((cmd, id) => {
      if (cmd.pluginId === pluginId) {
        toRemove.push(id)
      }
    })
    
    toRemove.forEach(id => {
      this.commands.value.delete(id)
      console.log(`[CommandRegistry] 注销命令: ${id} (插件: ${pluginId})`)
    })
  }
  
  /**
   * 获取只读的命令列表（用于响应式）
   */
  get commandsRef() {
    return readonly(this.commands)
  }
}

// 单例导出
export const commandRegistry = new CommandRegistry()

