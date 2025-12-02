/**
 * 插件 API
 * 提供给插件调用的系统接口
 */

import { ref } from 'vue'
import type { PluginAPI, Disposable } from './types'
import { commandRegistry } from './command-registry'

// 消息类型
export interface Message {
  id: number
  type: 'info' | 'warning' | 'error'
  content: string
  items?: string[]
  resolve?: (value: string | undefined) => void
}

// 输入框选项
export interface InputBoxState {
  visible: boolean
  prompt?: string
  value?: string
  resolve?: (value: string | undefined) => void
}

// 快速选择状态
export interface QuickPickState {
  visible: boolean
  items: string[]
  placeholder?: string
  resolve?: (value: string | undefined) => void
}

// 全局 UI 状态 (供 Vue 组件使用)
export const uiState = {
  messages: ref<Message[]>([]),
  inputBox: ref<InputBoxState>({ visible: false }),
  quickPick: ref<QuickPickState>({ visible: false, items: [] }),
  messageIdCounter: 0
}

/**
 * 创建插件 API 实例
 */
export function createPluginAPI(pluginId: string): PluginAPI {
  return {
    // 命令 API
    commands: {
      registerCommand(id: string, handler: (...args: any[]) => any): Disposable {
        return commandRegistry.registerCommand(id, handler, pluginId)
      },
      
      async executeCommand<T = any>(id: string, ...args: any[]): Promise<T> {
        return commandRegistry.executeCommand<T>(id, ...args)
      },
      
      getCommands(): string[] {
        return commandRegistry.getCommands()
      }
    },
    
    // 窗口 API
    window: {
      showInformationMessage(message: string, ...items: string[]): Promise<string | undefined> {
        return showMessage('info', message, items)
      },
      
      showWarningMessage(message: string, ...items: string[]): Promise<string | undefined> {
        return showMessage('warning', message, items)
      },
      
      showErrorMessage(message: string, ...items: string[]): Promise<string | undefined> {
        return showMessage('error', message, items)
      },
      
      showInputBox(options?: { prompt?: string; value?: string }): Promise<string | undefined> {
        return new Promise(resolve => {
          uiState.inputBox.value = {
            visible: true,
            prompt: options?.prompt,
            value: options?.value || '',
            resolve
          }
        })
      },
      
      showQuickPick(items: string[], options?: { placeholder?: string }): Promise<string | undefined> {
        return new Promise(resolve => {
          uiState.quickPick.value = {
            visible: true,
            items,
            placeholder: options?.placeholder,
            resolve
          }
        })
      }
    },
    
    // 工作区 API
    workspace: {
      getConfiguration(section?: string) {
        // 简化实现 - 返回空配置
        return {
          get: (key: string, defaultValue?: any) => defaultValue,
          has: (key: string) => false,
          update: async (key: string, value: any) => {}
        }
      },
      
      onDidChangeConfiguration(listener: () => void): Disposable {
        // 简化实现
        return { dispose: () => {} }
      }
    }
  }
}

/**
 * 显示消息
 */
function showMessage(
  type: 'info' | 'warning' | 'error', 
  content: string, 
  items: string[]
): Promise<string | undefined> {
  return new Promise(resolve => {
    const id = ++uiState.messageIdCounter
    
    const message: Message = {
      id,
      type,
      content,
      items: items.length > 0 ? items : undefined,
      resolve
    }
    
    uiState.messages.value.push(message)
    
    // 如果没有按钮，3秒后自动关闭
    if (!items.length) {
      setTimeout(() => {
        dismissMessage(id)
        resolve(undefined)
      }, 3000)
    }
  })
}

/**
 * 关闭消息
 */
export function dismissMessage(id: number, selectedItem?: string) {
  const index = uiState.messages.value.findIndex(m => m.id === id)
  if (index > -1) {
    const message = uiState.messages.value[index]
    message.resolve?.(selectedItem)
    uiState.messages.value.splice(index, 1)
  }
}

/**
 * 关闭输入框
 */
export function dismissInputBox(value?: string) {
  uiState.inputBox.value.resolve?.(value)
  uiState.inputBox.value = { visible: false }
}

/**
 * 关闭快速选择
 */
export function dismissQuickPick(value?: string) {
  uiState.quickPick.value.resolve?.(value)
  uiState.quickPick.value = { visible: false, items: [] }
}

