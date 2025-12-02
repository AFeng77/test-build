# 📚 Vue3 Manifest 插件系统教学指南

> 本教程将带你深入理解类似 VSCode 的插件系统是如何工作的

---

## 📖 目录

1. [什么是 Manifest 插件系统？](#1-什么是-manifest-插件系统)
2. [核心概念](#2-核心概念)
3. [架构设计](#3-架构设计)
4. [Manifest 详解](#4-manifest-详解)
5. [插件生命周期](#5-插件生命周期)
6. [动手实践：创建你的第一个插件](#6-动手实践创建你的第一个插件)
7. [核心模块源码解析](#7-核心模块源码解析)
8. [进阶话题](#8-进阶话题)

---

## 1. 什么是 Manifest 插件系统？

### 1.1 传统插件 vs Manifest 插件

**传统插件系统：**
```javascript
// 插件直接调用主程序 API
app.registerMenu('文件', {
  label: '新建',
  onClick: () => createFile()
})
```

**Manifest 插件系统：**
```json
// 插件通过声明式配置注册功能
{
  "contributes": {
    "menus": {
      "menubar.file": [{ "command": "file.new" }]
    }
  }
}
```

### 1.2 为什么 VSCode 选择 Manifest？

| 优势 | 说明 |
|------|------|
| 🔒 **安全性** | 插件无法直接访问主程序，只能通过声明式配置 |
| ⚡ **性能** | 支持懒加载，插件代码只在需要时执行 |
| 🔍 **可预见性** | 主程序可以在加载代码前知道插件提供什么功能 |
| 🎨 **UI 一致性** | 菜单、工具栏等 UI 由主程序统一渲染 |
| 📦 **模块化** | 插件之间完全隔离，互不影响 |

---

## 2. 核心概念

### 2.1 三个核心角色

```
┌─────────────────────────────────────────────────────────────┐
│                         主程序 (Host)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ CommandReg. │  │  MenuReg.   │  │ Activation  │         │
│  │  命令注册中心 │  │  菜单注册中心 │  │  激活事件    │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│         ▲                 ▲                 ▲               │
│         │                 │                 │               │
│         └────────────────┬┴─────────────────┘               │
│                          │                                   │
│                   ┌──────┴──────┐                           │
│                   │ PluginLoader │                          │
│                   │  插件加载器   │                          │
│                   └──────────────┘                           │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   ┌─────────┐       ┌─────────┐       ┌─────────┐
   │ Plugin A │       │ Plugin B │       │ Plugin C │
   │manifest  │       │manifest  │       │manifest  │
   │index.ts  │       │index.ts  │       │index.ts  │
   └─────────┘       └─────────┘       └─────────┘
```

### 2.2 贡献点 (Contribution Points)

插件通过「贡献点」向主程序声明它能提供什么功能：

```
contributes
├── commands      → 注册命令（可执行的操作）
├── menus         → 注册菜单项（在哪里显示）
├── keybindings   → 注册快捷键
├── views         → 注册视图面板
└── ...
```

### 2.3 激活事件 (Activation Events)

控制插件什么时候加载执行：

| 事件 | 触发时机 | 示例 |
|------|----------|------|
| `*` | 启动时立即激活 | 核心插件 |
| `onCommand:xxx` | 执行特定命令时 | 按需加载 |
| `onView:xxx` | 打开特定视图时 | 侧边栏插件 |
| `onLanguage:xxx` | 打开特定语言文件 | 语言支持 |
| `onStartupFinished` | 启动完成后 | 后台任务 |

---

## 3. 架构设计

### 3.1 项目结构

```
src/
├── core/                      # 🔧 插件系统核心
│   ├── types.ts               # 类型定义
│   ├── command-registry.ts    # 命令注册中心
│   ├── menu-registry.ts       # 菜单注册中心
│   ├── activation-events.ts   # 激活事件管理
│   ├── plugin-api.ts          # 暴露给插件的 API
│   └── plugin-loader.ts       # 插件加载器
│
├── plugins/                   # 🧩 插件目录
│   ├── hello-world/
│   │   ├── manifest.json      # 插件清单 ⭐
│   │   └── index.ts           # 插件代码
│   └── file-explorer/
│       ├── manifest.json
│       └── index.ts
│
└── components/                # 🎨 UI 组件
    ├── MenuBar.vue            # 读取 MenuRegistry 渲染菜单
    ├── Toolbar.vue            # 读取 MenuRegistry 渲染工具栏
    └── CommandPalette.vue     # 读取 CommandRegistry 渲染命令面板
```

### 3.2 数据流向

```
                    manifest.json
                         │
                         ▼
              ┌─────────────────────┐
              │   PluginLoader      │
              │   解析 manifest      │
              └─────────────────────┘
                    │         │
         ┌──────────┘         └──────────┐
         ▼                               ▼
┌─────────────────┐            ┌─────────────────┐
│ CommandRegistry │            │  MenuRegistry   │
│ 存储命令信息      │            │ 存储菜单配置     │
└─────────────────┘            └─────────────────┘
         │                               │
         ▼                               ▼
┌─────────────────┐            ┌─────────────────┐
│ CommandPalette  │            │ MenuBar/Toolbar │
│ 渲染命令列表      │            │ 渲染菜单/按钮    │
└─────────────────┘            └─────────────────┘
         │                               │
         └───────────┬───────────────────┘
                     ▼
              用户点击/执行
                     │
                     ▼
         ┌─────────────────────┐
         │ ActivationEvents    │
         │ 检查插件是否需要激活  │
         └─────────────────────┘
                     │
                     ▼
         ┌─────────────────────┐
         │ Plugin.activate()   │
         │ 执行插件代码         │
         └─────────────────────┘
```

---

## 4. Manifest 详解

### 4.1 完整结构

```json
{
  // ========== 基本信息 ==========
  "name": "my-plugin",              // 插件唯一标识符
  "displayName": "我的插件",         // 显示名称
  "version": "1.0.0",               // 版本号
  "description": "这是一个示例插件",  // 描述
  "author": "Your Name",            // 作者

  // ========== 入口配置 ==========
  "main": "./index.ts",             // 插件代码入口

  // ========== 激活事件 ==========
  "activationEvents": [
    "*",                            // 立即激活
    "onCommand:myPlugin.run",       // 命令触发
    "onStartupFinished"             // 启动完成后
  ],

  // ========== 贡献点 ==========
  "contributes": {
    // 命令定义
    "commands": [
      {
        "command": "myPlugin.run",  // 命令 ID
        "title": "运行插件",         // 显示标题
        "category": "我的插件",      // 分类（可选）
        "icon": "🚀"                // 图标（可选）
      }
    ],

    // 菜单配置
    "menus": {
      "menubar.file": [             // 文件菜单
        {
          "command": "myPlugin.run",
          "group": "1_new",         // 分组
          "order": 1,               // 排序
          "when": "editorFocus"     // 条件（可选）
        }
      ],
      "toolbar": [...],             // 工具栏
      "contextmenu": [...],         // 右键菜单
      "commandPalette": [...]       // 命令面板
    },

    // 快捷键
    "keybindings": [
      {
        "command": "myPlugin.run",
        "key": "ctrl+shift+r",
        "when": "editorTextFocus"
      }
    ]
  }
}
```

### 4.2 菜单位置 (Menu Locations)

| 位置 | 说明 |
|------|------|
| `menubar.file` | 文件菜单 |
| `menubar.edit` | 编辑菜单 |
| `menubar.view` | 视图菜单 |
| `menubar.help` | 帮助菜单 |
| `toolbar` | 顶部工具栏 |
| `contextmenu` | 右键菜单 |
| `commandPalette` | 命令面板 (Ctrl+Shift+P) |

### 4.3 条件表达式 (When Clause)

```json
{
  "when": "editorFocus"                    // 编辑器获得焦点
  "when": "!editorReadonly"                // 编辑器非只读
  "when": "resourceLangId == 'javascript'" // 当前文件是 JS
  "when": "viewId == 'fileExplorer'"       // 当前视图是文件浏览器
  "when": "isWindows && editorFocus"       // 组合条件
}
```

---

## 5. 插件生命周期

### 5.1 生命周期图

```
┌──────────────────────────────────────────────────────────────┐
│                        插件生命周期                            │
└──────────────────────────────────────────────────────────────┘

     注册阶段                 激活阶段                 停用阶段
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│  读取 manifest │       │ 加载 index.ts │       │ 调用 deactivate│
│  注册命令占位符 │       │ 调用 activate │       │ 清理订阅       │
│  注册菜单      │       │ 注册真实命令   │       │ 注销命令       │
│  等待激活事件  │       │ 执行初始化     │       │ 注销菜单       │
└───────────────┘       └───────────────┘       └───────────────┘
        │                       │                       │
        │    触发激活事件        │                       │
        ├───────────────────────►                       │
        │                       │      用户停用插件      │
        │                       ├───────────────────────►
        │                       │                       │
```

### 5.2 代码示例

```typescript
// index.ts
import type { PluginContext, PluginAPI } from '@/core/types'

// ✅ 激活函数 - 必须导出
export async function activate(
  context: PluginContext,  // 插件上下文
  api: PluginAPI           // 系统 API
): Promise<void> {
  console.log('插件正在激活...')

  // 注册命令
  const disposable = api.commands.registerCommand('myPlugin.run', () => {
    api.window.showInformationMessage('Hello!')
  })

  // ⭐ 重要：将 disposable 添加到 context.subscriptions
  // 插件停用时会自动调用 dispose() 清理
  context.subscriptions.push(disposable)
}

// ✅ 停用函数 - 可选
export function deactivate(): void {
  console.log('插件已停用')
  // 这里可以做额外的清理工作
}

// ✅ 默认导出
export default { activate, deactivate }
```

### 5.3 Disposable 模式

```typescript
// Disposable 是一个可释放资源的接口
interface Disposable {
  dispose(): void
}

// 使用示例
const disposable = api.commands.registerCommand('xxx', handler)

// 当调用 dispose() 时：
// - 命令会从 CommandRegistry 中移除
// - 相关的菜单项也会消失
disposable.dispose()

// context.subscriptions 的作用：
// - 存储所有 disposable
// - 插件停用时自动遍历调用 dispose()
context.subscriptions.push(disposable1, disposable2, ...)
```

---

## 6. 动手实践：创建你的第一个插件

### 6.1 步骤 1：创建插件目录

```
src/plugins/
└── my-first-plugin/
    ├── manifest.json
    └── index.ts
```

### 6.2 步骤 2：编写 manifest.json

```json
{
  "name": "my-first-plugin",
  "displayName": "我的第一个插件",
  "version": "1.0.0",
  "description": "学习如何创建插件",
  "author": "学习者",

  "activationEvents": [
    "onCommand:myFirst.greet"
  ],

  "main": "./index.ts",

  "contributes": {
    "commands": [
      {
        "command": "myFirst.greet",
        "title": "打招呼",
        "category": "我的插件",
        "icon": "👋"
      },
      {
        "command": "myFirst.askAge",
        "title": "询问年龄",
        "category": "我的插件",
        "icon": "🎂"
      }
    ],

    "menus": {
      "toolbar": [
        { "command": "myFirst.greet", "order": 200 }
      ],
      "menubar.help": [
        { "command": "myFirst.greet", "group": "myPlugin" },
        { "command": "myFirst.askAge", "group": "myPlugin" }
      ],
      "commandPalette": [
        { "command": "myFirst.greet" },
        { "command": "myFirst.askAge" }
      ]
    }
  }
}
```

### 6.3 步骤 3：编写 index.ts

```typescript
import type { PluginContext, PluginAPI, PluginModule } from '../../core/types'

export async function activate(
  context: PluginContext,
  api: PluginAPI
): Promise<void> {
  console.log('[MyFirstPlugin] 正在激活...')

  // 命令 1：打招呼
  const greetDisposable = api.commands.registerCommand(
    'myFirst.greet',
    async () => {
      const name = await api.window.showInputBox({
        prompt: '请输入你的名字',
        value: '朋友'
      })

      if (name) {
        api.window.showInformationMessage(`你好，${name}！欢迎使用插件系统 🎉`)
      }
    }
  )

  // 命令 2：询问年龄
  const ageDisposable = api.commands.registerCommand(
    'myFirst.askAge',
    async () => {
      const age = await api.window.showQuickPick(
        ['18岁以下', '18-25岁', '26-35岁', '36-50岁', '50岁以上'],
        { placeholder: '请选择你的年龄段' }
      )

      if (age) {
        api.window.showInformationMessage(`你选择了：${age}`)
      }
    }
  )

  // 添加到订阅
  context.subscriptions.push(greetDisposable, ageDisposable)

  console.log('[MyFirstPlugin] 激活完成！')
}

export function deactivate(): void {
  console.log('[MyFirstPlugin] 已停用')
}

export default { activate, deactivate } as PluginModule
```

### 6.4 步骤 4：注册插件

编辑 `src/plugins/index.ts`：

```typescript
import { pluginLoader } from '../core'
import type { PluginManifest } from '../core/types'

// 导入你的插件 manifest
import myFirstPluginManifest from './my-first-plugin/manifest.json'

export async function registerBuiltinPlugins() {
  // ... 其他插件 ...

  // 注册你的插件
  pluginLoader.registerPlugin(
    myFirstPluginManifest as PluginManifest,
    () => import('./my-first-plugin/index').then(m => m.default)
  )
}
```

### 6.5 步骤 5：测试

1. 刷新浏览器
2. 在工具栏看到 👋 按钮
3. 点击按钮或使用命令面板
4. 在插件管理面板查看插件状态

---

## 7. 核心模块源码解析

### 7.1 CommandRegistry - 命令注册中心

```typescript
// 核心数据结构
private commands = new Map<string, RegisteredCommand>()

// 注册命令
registerCommand(id, handler, pluginId, contribution) {
  const command = {
    id,
    title: contribution?.title || id,
    handler,
    pluginId
  }
  this.commands.set(id, command)

  // 返回 Disposable
  return {
    dispose: () => this.commands.delete(id)
  }
}

// 执行命令
async executeCommand(id, ...args) {
  const command = this.commands.get(id)
  if (!command) throw new Error(`命令 "${id}" 未找到`)
  return await command.handler(...args)
}
```

**要点：**
- 使用 Map 存储命令，以 ID 为键
- 返回 Disposable 对象用于清理
- 执行命令时查找并调用 handler

### 7.2 MenuRegistry - 菜单注册中心

```typescript
// 核心数据结构
private menuItems: RegisteredMenuItem[] = []

// 注册菜单项
registerMenuItem(location, contribution, pluginId) {
  const item = {
    command: contribution.command,
    location,         // 'toolbar' | 'menubar.file' | ...
    group: contribution.group,
    order: contribution.order,
    when: contribution.when,
    pluginId
  }
  this.menuItems.push(item)

  return {
    dispose: () => {
      const index = this.menuItems.findIndex(...)
      this.menuItems.splice(index, 1)
    }
  }
}

// 获取某个位置的菜单项
getMenuItems(location, context) {
  return this.menuItems
    .filter(item => item.location === location)
    .filter(item => this.evaluateWhen(item.when, context))
    .sort((a, b) => a.order - b.order)
}
```

**要点：**
- 存储所有菜单项，按 location 分类
- 支持 when 条件表达式过滤
- 按 group 和 order 排序

### 7.3 ActivationEvents - 激活事件管理

```typescript
// 等待激活的插件映射
private pendingActivations = new Map<string, Set<string>>()
// event -> Set<pluginId>

// 注册插件激活事件
registerPluginActivation(manifest) {
  for (const event of manifest.activationEvents) {
    if (event === '*') {
      this.activatePlugin(manifest.name)  // 立即激活
    } else {
      // 添加到等待列表
      if (!this.pendingActivations.has(event)) {
        this.pendingActivations.set(event, new Set())
      }
      this.pendingActivations.get(event).add(manifest.name)
    }
  }
}

// 触发事件
async fireEvent(event) {
  const pluginIds = this.pendingActivations.get(event)
  if (pluginIds) {
    for (const pluginId of pluginIds) {
      await this.activatePlugin(pluginId)
    }
  }
}

// 执行命令时触发
async fireCommandEvent(commandId) {
  await this.fireEvent(`onCommand:${commandId}`)
}
```

**要点：**
- 使用 Map 存储事件到插件的映射
- `*` 事件立即激活
- 其他事件等待触发

### 7.4 PluginLoader - 插件加载器

```typescript
// 注册插件（只解析 manifest，不执行代码）
registerPlugin(manifest, moduleLoader) {
  // 1. 创建插件上下文
  const context = { subscriptions: [], ... }

  // 2. 创建插件实例
  const instance = { manifest, context, isActivated: false }

  // 3. 预注册占位命令（用于菜单显示）
  for (const cmd of manifest.contributes.commands) {
    commandRegistry.registerCommand(cmd.command, async (...args) => {
      // 执行时先触发激活
      await activationEvents.fireCommandEvent(cmd.command)
      // 然后重新执行（此时真实命令已注册）
      return commandRegistry.executeCommand(cmd.command, ...args)
    }, ...)
  }

  // 4. 注册菜单
  menuRegistry.registerMenuItems(manifest.contributes.menus, ...)

  // 5. 注册激活事件
  activationEvents.registerPluginActivation(manifest)
}

// 激活插件（加载并执行代码）
async activatePlugin(pluginId) {
  // 1. 动态导入插件模块
  const module = await moduleLoader()

  // 2. 调用 activate
  await module.activate(context, api)

  // 3. 标记为已激活
  instance.isActivated = true
}
```

**要点：**
- 注册时只解析 manifest，不加载代码（懒加载）
- 预注册占位命令，保证菜单能显示
- 激活时才真正加载和执行代码

---

## 8. 进阶话题

### 8.1 插件间通信

```typescript
// 插件 A 导出 API
export function activate(context, api) {
  // 注册一个可以被其他插件调用的命令
  api.commands.registerCommand('pluginA.getData', () => {
    return { message: '来自插件A的数据' }
  })
}

// 插件 B 调用插件 A
export function activate(context, api) {
  api.commands.registerCommand('pluginB.useA', async () => {
    const data = await api.commands.executeCommand('pluginA.getData')
    console.log(data)  // { message: '来自插件A的数据' }
  })
}
```

### 8.2 扩展 Plugin API

```typescript
// plugin-api.ts
export function createPluginAPI(pluginId: string): PluginAPI {
  return {
    commands: { ... },
    window: { ... },

    // 添加新的 API 命名空间
    storage: {
      get: (key: string) => localStorage.getItem(`${pluginId}:${key}`),
      set: (key: string, value: string) => localStorage.setItem(`${pluginId}:${key}`, value)
    },

    // 添加更多功能...
    clipboard: {
      readText: () => navigator.clipboard.readText(),
      writeText: (text: string) => navigator.clipboard.writeText(text)
    }
  }
}
```

### 8.3 VSCode 真实对比

| 本 Demo | VSCode 实际实现 |
|---------|-----------------|
| `manifest.json` | `package.json` 中的 `contributes` |
| `PluginLoader` | `ExtensionHostProcess` (独立进程) |
| `PluginAPI` | `vscode` 模块 |
| `Disposable` | 相同概念 |
| Vue 组件渲染 | Electron + Monaco Editor |

### 8.4 推荐阅读

- [VSCode Extension API 官方文档](https://code.visualstudio.com/api)
- [VSCode Extension Samples](https://github.com/microsoft/vscode-extension-samples)
- [Contributes 参考](https://code.visualstudio.com/api/references/contribution-points)

---

## 🎉 总结

通过本教程，你学习了：

1. **Manifest 的核心思想** - 声明式配置 vs 命令式代码
2. **插件系统架构** - Registry 模式管理命令和菜单
3. **懒加载机制** - 通过激活事件按需加载
4. **Disposable 模式** - 优雅的资源管理
5. **动手创建插件** - 从 manifest 到代码的完整流程

现在，你可以：
- 修改现有插件，添加新功能
- 创建自己的插件
- 甚至扩展核心系统，添加新的贡献点类型

Happy Coding! 🚀

