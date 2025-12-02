/**
 * 菜单注册中心
 * 管理所有插件贡献的菜单项
 */

import { ref, computed } from 'vue'
import type { RegisteredMenuItem, MenuLocation, MenuContribution, Disposable } from './types'
import { commandRegistry } from './command-registry'

class MenuRegistry {
  private menuItems = ref<RegisteredMenuItem[]>([])
  
  /**
   * 注册菜单项
   */
  registerMenuItem(
    location: MenuLocation,
    contribution: MenuContribution,
    pluginId: string
  ): Disposable {
    const item: RegisteredMenuItem = {
      command: contribution.command,
      location,
      group: contribution.group,
      when: contribution.when,
      order: contribution.order ?? 0,
      pluginId
    }
    
    this.menuItems.value.push(item)
    console.log(`[MenuRegistry] 注册菜单项: ${contribution.command} -> ${location}`)
    
    return {
      dispose: () => {
        const index = this.menuItems.value.findIndex(
          m => m.command === contribution.command && 
               m.location === location && 
               m.pluginId === pluginId
        )
        if (index > -1) {
          this.menuItems.value.splice(index, 1)
          console.log(`[MenuRegistry] 注销菜单项: ${contribution.command}`)
        }
      }
    }
  }
  
  /**
   * 批量注册菜单项
   */
  registerMenuItems(
    menus: { [location: string]: MenuContribution[] },
    pluginId: string
  ): Disposable[] {
    const disposables: Disposable[] = []
    
    for (const [location, items] of Object.entries(menus)) {
      for (const item of items) {
        disposables.push(
          this.registerMenuItem(location as MenuLocation, item, pluginId)
        )
      }
    }
    
    return disposables
  }
  
  /**
   * 获取指定位置的菜单项
   */
  getMenuItems(location: MenuLocation, context?: Record<string, any>): RegisteredMenuItem[] {
    return this.menuItems.value
      .filter(item => {
        // 位置匹配
        if (item.location !== location) return false
        
        // 条件判断 (简化版)
        if (item.when && context) {
          return this.evaluateWhen(item.when, context)
        }
        
        return true
      })
      .sort((a, b) => {
        // 先按分组排序
        if (a.group && b.group && a.group !== b.group) {
          return a.group.localeCompare(b.group)
        }
        // 再按 order 排序
        return (a.order || 0) - (b.order || 0)
      })
  }
  
  /**
   * 获取菜单项并附带命令信息
   */
  getMenuItemsWithCommand(location: MenuLocation, context?: Record<string, any>) {
    const items = this.getMenuItems(location, context)
    
    return items.map(item => ({
      ...item,
      commandInfo: commandRegistry.getCommand(item.command)
    })).filter(item => item.commandInfo) // 只返回有对应命令的菜单项
  }
  
  /**
   * 简单的条件表达式评估
   * 支持: "key == value", "key != value", "key", "!key"
   */
  private evaluateWhen(when: string, context: Record<string, any>): boolean {
    // 支持 && 组合
    if (when.includes('&&')) {
      return when.split('&&').every(part => 
        this.evaluateWhen(part.trim(), context)
      )
    }
    
    // 支持 || 组合
    if (when.includes('||')) {
      return when.split('||').some(part => 
        this.evaluateWhen(part.trim(), context)
      )
    }
    
    // 等于判断
    if (when.includes('==')) {
      const [key, value] = when.split('==').map(s => s.trim())
      return String(context[key]) === value.replace(/['"]/g, '')
    }
    
    // 不等于判断
    if (when.includes('!=')) {
      const [key, value] = when.split('!=').map(s => s.trim())
      return String(context[key]) !== value.replace(/['"]/g, '')
    }
    
    // 非判断
    if (when.startsWith('!')) {
      return !context[when.slice(1)]
    }
    
    // 存在性判断
    return !!context[when]
  }
  
  /**
   * 注销插件的所有菜单项
   */
  unregisterPluginMenus(pluginId: string): void {
    const before = this.menuItems.value.length
    this.menuItems.value = this.menuItems.value.filter(
      item => item.pluginId !== pluginId
    )
    const removed = before - this.menuItems.value.length
    if (removed > 0) {
      console.log(`[MenuRegistry] 注销了 ${removed} 个菜单项 (插件: ${pluginId})`)
    }
  }
  
  /**
   * 按位置分组获取所有菜单
   */
  getAllMenusByLocation() {
    const result: Record<string, RegisteredMenuItem[]> = {}
    
    for (const item of this.menuItems.value) {
      if (!result[item.location]) {
        result[item.location] = []
      }
      result[item.location].push(item)
    }
    
    return result
  }
  
  /**
   * 响应式菜单项引用
   */
  get menuItemsRef() {
    return computed(() => this.menuItems.value)
  }
}

// 单例导出
export const menuRegistry = new MenuRegistry()

