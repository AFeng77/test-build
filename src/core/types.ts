/**
 * 插件系统类型定义
 * 类似于 VSCode 的 package.json contributes 结构
 */

// 命令定义
export interface CommandContribution {
  command: string          // 命令ID，如 "hello.sayHello"
  title: string            // 显示标题
  icon?: string            // 图标
  category?: string        // 分类
}

// 菜单项位置
export type MenuLocation = 
  | 'menubar.file'         // 文件菜单
  | 'menubar.edit'         // 编辑菜单
  | 'menubar.view'         // 视图菜单
  | 'menubar.help'         // 帮助菜单
  | 'toolbar'              // 工具栏
  | 'contextmenu'          // 右键菜单
  | 'commandPalette'       // 命令面板

// 菜单贡献
export interface MenuContribution {
  command: string          // 关联的命令ID
  group?: string           // 分组
  when?: string            // 条件表达式
  order?: number           // 排序
}

// 菜单配置
export interface MenusContribution {
  [location: string]: MenuContribution[]
}

// 快捷键绑定
export interface KeybindingContribution {
  command: string          // 命令ID
  key: string              // 快捷键，如 "ctrl+shift+p"
  when?: string            // 条件
}

// 视图容器
export interface ViewContainerContribution {
  id: string
  title: string
  icon?: string
}

// 视图
export interface ViewContribution {
  id: string
  name: string
  when?: string
}

// 激活事件类型
export type ActivationEvent = 
  | '*'                                    // 启动时激活
  | `onCommand:${string}`                  // 命令触发时激活
  | `onView:${string}`                     // 视图打开时激活
  | `onLanguage:${string}`                 // 语言文件打开时激活
  | `workspaceContains:${string}`          // 工作区包含特定文件时激活
  | 'onStartupFinished'                    // 启动完成后激活

// 插件 Manifest 定义 (类似 VSCode package.json)
export interface PluginManifest {
  // 基本信息
  name: string                             // 插件ID
  displayName: string                      // 显示名称
  version: string                          // 版本
  description?: string                     // 描述
  author?: string                          // 作者
  
  // 激活事件
  activationEvents: ActivationEvent[]
  
  // 主入口
  main: string                             // 入口文件路径
  
  // 贡献点
  contributes: {
    commands?: CommandContribution[]       // 命令
    menus?: MenusContribution              // 菜单
    keybindings?: KeybindingContribution[] // 快捷键
    viewContainers?: {
      [location: string]: ViewContainerContribution[]
    }
    views?: {
      [containerId: string]: ViewContribution[]
    }
  }
}

// 插件上下文 - 传递给插件的 activate 函数
export interface PluginContext {
  // 订阅管理 - 插件卸载时自动清理
  subscriptions: Disposable[]
  
  // 插件存储路径
  storagePath: string
  
  // 全局存储路径
  globalStoragePath: string
  
  // 扩展路径
  extensionPath: string
}

// 可释放资源
export interface Disposable {
  dispose(): void
}

// 插件API - 插件可以调用的系统API
export interface PluginAPI {
  // 命令相关
  commands: {
    registerCommand(id: string, handler: (...args: any[]) => any): Disposable
    executeCommand<T = any>(id: string, ...args: any[]): Promise<T>
    getCommands(): string[]
  }
  
  // 窗口相关
  window: {
    showInformationMessage(message: string, ...items: string[]): Promise<string | undefined>
    showWarningMessage(message: string, ...items: string[]): Promise<string | undefined>
    showErrorMessage(message: string, ...items: string[]): Promise<string | undefined>
    showInputBox(options?: { prompt?: string; value?: string }): Promise<string | undefined>
    showQuickPick(items: string[], options?: { placeholder?: string }): Promise<string | undefined>
  }
  
  // 工作区相关
  workspace: {
    getConfiguration(section?: string): any
    onDidChangeConfiguration: (listener: () => void) => Disposable
  }
}

// 插件模块接口
export interface PluginModule {
  activate(context: PluginContext, api: PluginAPI): void | Promise<void>
  deactivate?(): void | Promise<void>
}

// 插件实例
export interface PluginInstance {
  manifest: PluginManifest
  module?: PluginModule
  context: PluginContext
  isActivated: boolean
}

// 已注册的命令
export interface RegisteredCommand {
  id: string
  title: string
  category?: string
  icon?: string
  handler: (...args: any[]) => any
  pluginId: string
}

// 已注册的菜单项
export interface RegisteredMenuItem {
  command: string
  location: MenuLocation
  group?: string
  when?: string
  order?: number
  pluginId: string
}

