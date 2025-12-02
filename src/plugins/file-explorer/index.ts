/**
 * 文件浏览器插件
 * 演示更复杂的插件交互
 */

import type { PluginContext, PluginAPI, PluginModule } from '../../core/types'

// 模拟文件系统
interface FileItem {
  name: string
  type: 'file' | 'folder'
  children?: FileItem[]
}

// 插件状态
let files: FileItem[] = [
  {
    name: 'src',
    type: 'folder',
    children: [
      { name: 'main.ts', type: 'file' },
      { name: 'App.vue', type: 'file' },
      {
        name: 'components',
        type: 'folder',
        children: [
          { name: 'Header.vue', type: 'file' },
          { name: 'Footer.vue', type: 'file' }
        ]
      }
    ]
  },
  { name: 'package.json', type: 'file' },
  { name: 'README.md', type: 'file' }
]

/**
 * 插件激活函数
 */
export async function activate(context: PluginContext, api: PluginAPI): Promise<void> {
  console.log('[FileExplorer] 插件正在激活...')
  
  // 新建文件命令
  const newFileDisposable = api.commands.registerCommand('fileExplorer.newFile', async () => {
    const fileName = await api.window.showInputBox({
      prompt: '请输入文件名',
      value: 'untitled.txt'
    })
    
    if (fileName) {
      files.push({ name: fileName, type: 'file' })
      api.window.showInformationMessage(`文件 "${fileName}" 创建成功！📄`)
    }
  })
  
  // 新建文件夹命令
  const newFolderDisposable = api.commands.registerCommand('fileExplorer.newFolder', async () => {
    const folderName = await api.window.showInputBox({
      prompt: '请输入文件夹名',
      value: 'new-folder'
    })
    
    if (folderName) {
      files.push({ name: folderName, type: 'folder', children: [] })
      api.window.showInformationMessage(`文件夹 "${folderName}" 创建成功！📁`)
    }
  })
  
  // 刷新命令
  const refreshDisposable = api.commands.registerCommand('fileExplorer.refresh', async () => {
    api.window.showInformationMessage('文件列表已刷新 🔄')
  })
  
  // 删除命令
  const deleteDisposable = api.commands.registerCommand('fileExplorer.delete', async (fileName?: string) => {
    if (!fileName) {
      // 显示选择列表
      const fileNames = files.map(f => `${f.type === 'folder' ? '📁' : '📄'} ${f.name}`)
      const selected = await api.window.showQuickPick(fileNames, {
        placeholder: '选择要删除的文件或文件夹'
      })
      
      if (selected) {
        fileName = selected.replace(/^[📁📄]\s*/, '')
      }
    }
    
    if (fileName) {
      const index = files.findIndex(f => f.name === fileName)
      if (index > -1) {
        const result = await api.window.showWarningMessage(
          `确定要删除 "${fileName}" 吗？`,
          '确定',
          '取消'
        )
        
        if (result === '确定') {
          files.splice(index, 1)
          api.window.showInformationMessage(`"${fileName}" 已删除 🗑️`)
        }
      }
    }
  })
  
  // 重命名命令
  const renameDisposable = api.commands.registerCommand('fileExplorer.rename', async (oldName?: string) => {
    if (!oldName) {
      const fileNames = files.map(f => `${f.type === 'folder' ? '📁' : '📄'} ${f.name}`)
      const selected = await api.window.showQuickPick(fileNames, {
        placeholder: '选择要重命名的文件或文件夹'
      })
      
      if (selected) {
        oldName = selected.replace(/^[📁📄]\s*/, '')
      }
    }
    
    if (oldName) {
      const file = files.find(f => f.name === oldName)
      if (file) {
        const newName = await api.window.showInputBox({
          prompt: '请输入新名称',
          value: oldName
        })
        
        if (newName && newName !== oldName) {
          file.name = newName
          api.window.showInformationMessage(`已重命名为 "${newName}" ✏️`)
        }
      }
    }
  })
  
  // 添加到订阅
  context.subscriptions.push(
    newFileDisposable,
    newFolderDisposable,
    refreshDisposable,
    deleteDisposable,
    renameDisposable
  )
  
  console.log('[FileExplorer] 插件激活完成！')
}

/**
 * 插件停用函数
 */
export function deactivate(): void {
  console.log('[FileExplorer] 插件已停用')
}

// 导出文件列表（供UI使用）
export function getFiles(): FileItem[] {
  return files
}

export default { activate, deactivate } as PluginModule

