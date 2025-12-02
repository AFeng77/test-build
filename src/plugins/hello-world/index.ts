/**
 * Hello World 示例插件
 * 演示基本的插件结构和 API 使用
 */

import type { PluginContext, PluginAPI, PluginModule } from '../../core/types'

/**
 * 插件激活函数
 * 当插件被激活时调用
 */
export async function activate(context: PluginContext, api: PluginAPI): Promise<void> {
  console.log('[HelloWorld] 插件正在激活...')
  
  // 注册 "说 Hello" 命令
  const sayHelloDisposable = api.commands.registerCommand('hello.sayHello', async () => {
    const result = await api.window.showInformationMessage(
      '你好，世界！👋',
      '太棒了',
      '再说一次'
    )
    
    if (result === '再说一次') {
      api.commands.executeCommand('hello.sayHello')
    }
  })
  
  // 注册 "询问姓名" 命令
  const askNameDisposable = api.commands.registerCommand('hello.askName', async () => {
    const name = await api.window.showInputBox({
      prompt: '请输入你的名字',
      value: ''
    })
    
    if (name) {
      api.window.showInformationMessage(`你好，${name}！很高兴认识你 🎉`)
    } else {
      api.window.showWarningMessage('你没有输入名字哦 😅')
    }
  })
  
  // 注册 "显示时间" 命令
  const showTimeDisposable = api.commands.registerCommand('hello.showTime', async () => {
    const now = new Date()
    const timeString = now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
    
    api.window.showInformationMessage(`当前时间：${timeString} ⏰`)
  })
  
  // 将订阅添加到上下文中，插件停用时会自动清理
  context.subscriptions.push(
    sayHelloDisposable,
    askNameDisposable,
    showTimeDisposable
  )
  
  console.log('[HelloWorld] 插件激活完成！')
}

/**
 * 插件停用函数
 * 当插件被停用时调用
 */
export function deactivate(): void {
  console.log('[HelloWorld] 插件已停用')
}

// 导出插件模块
export default { activate, deactivate } as PluginModule

