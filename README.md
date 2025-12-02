# Vue3 插件系统 Demo

一个基于 Vue3 + TypeScript 的插件系统演示项目，模拟 VSCode 的 manifest 插件机制。

## 🌟 特性

- **Manifest 驱动**：通过 JSON 配置文件声明插件功能，类似 VSCode 的 `package.json` contributes
- **命令系统**：注册和执行命令，支持命令面板（Ctrl+Shift+P）
- **菜单系统**：在菜单栏、工具栏、右键菜单中注册菜单项
- **激活事件**：支持懒加载，插件只在需要时激活
- **插件 API**：提供类似 VSCode 的 API（window、commands、workspace）
- **Electron 支持**：可打包为桌面应用

## 📁 项目结构

```
src/
├── core/                    # 插件系统核心
│   ├── types.ts             # 类型定义
│   ├── command-registry.ts  # 命令注册中心
│   ├── menu-registry.ts     # 菜单注册中心
│   ├── activation-events.ts # 激活事件管理
│   ├── plugin-api.ts        # 插件 API
│   ├── plugin-loader.ts     # 插件加载器
│   └── index.ts             # 导出
│
├── plugins/                 # 示例插件
│   ├── hello-world/         # Hello World 插件
│   │   ├── manifest.json    # 插件清单
│   │   └── index.ts         # 插件代码
│   ├── file-explorer/       # 文件浏览器插件
│   │   ├── manifest.json
│   │   └── index.ts
│   └── index.ts             # 插件注册入口
│
├── components/              # Vue 组件
│   ├── MenuBar.vue          # 菜单栏
│   ├── Toolbar.vue          # 工具栏
│   ├── CommandPalette.vue   # 命令面板
│   ├── MessageBox.vue       # 消息提示
│   ├── InputBox.vue         # 输入框
│   ├── QuickPick.vue        # 快速选择
│   └── PluginPanel.vue      # 插件管理面板
│
├── App.vue                  # 主应用
└── main.ts                  # 入口文件

electron/
└── main.js                  # Electron 主进程
```

## 🚀 开始使用

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
# 仅 Web
npm run dev

# Electron 开发模式
npm run electron:dev
```

### 构建

```bash
# Web 构建
npm run build

# Electron 打包
npm run electron:build
```

## 📋 Manifest 结构

插件通过 `manifest.json` 声明其功能：

```json
{
  "name": "my-plugin",
  "displayName": "我的插件",
  "version": "1.0.0",
  "description": "插件描述",
  
  "activationEvents": [
    "*",                         // 立即激活
    "onCommand:myPlugin.run",    // 执行命令时激活
    "onStartupFinished"          // 启动完成后激活
  ],
  
  "main": "./index.ts",
  
  "contributes": {
    "commands": [
      {
        "command": "myPlugin.run",
        "title": "运行",
        "category": "我的插件",
        "icon": "🚀"
      }
    ],
    
    "menus": {
      "menubar.help": [
        { "command": "myPlugin.run", "group": "myGroup" }
      ],
      "toolbar": [
        { "command": "myPlugin.run", "order": 1 }
      ],
      "commandPalette": [
        { "command": "myPlugin.run" }
      ]
    },
    
    "keybindings": [
      { "command": "myPlugin.run", "key": "ctrl+shift+r" }
    ]
  }
}
```

## 🔌 创建插件

1. 在 `src/plugins/` 下创建插件目录
2. 创建 `manifest.json` 声明插件信息
3. 创建 `index.ts` 实现插件逻辑
4. 在 `src/plugins/index.ts` 中注册插件

示例插件代码：

```typescript
import type { PluginContext, PluginAPI, PluginModule } from '../../core/types'

export async function activate(context: PluginContext, api: PluginAPI) {
  // 注册命令
  const disposable = api.commands.registerCommand('myPlugin.run', async () => {
    api.window.showInformationMessage('Hello from my plugin!')
  })
  
  // 添加到订阅，停用时自动清理
  context.subscriptions.push(disposable)
}

export function deactivate() {
  console.log('Plugin deactivated')
}

export default { activate, deactivate } as PluginModule
```

## 🎯 激活事件类型

| 事件 | 说明 |
|------|------|
| `*` | 启动时立即激活 |
| `onCommand:xxx` | 执行指定命令时激活 |
| `onView:xxx` | 视图打开时激活 |
| `onLanguage:xxx` | 打开指定语言文件时激活 |
| `workspaceContains:xxx` | 工作区包含特定文件时激活 |
| `onStartupFinished` | 启动完成后激活 |

## 📚 插件 API

### commands

```typescript
api.commands.registerCommand(id, handler)  // 注册命令
api.commands.executeCommand(id, ...args)   // 执行命令
api.commands.getCommands()                 // 获取所有命令
```

### window

```typescript
api.window.showInformationMessage(message, ...items)
api.window.showWarningMessage(message, ...items)
api.window.showErrorMessage(message, ...items)
api.window.showInputBox({ prompt, value })
api.window.showQuickPick(items, { placeholder })
```

### workspace

```typescript
api.workspace.getConfiguration(section)
api.workspace.onDidChangeConfiguration(listener)
```

## 🔧 技术栈

- Vue 3 + Composition API
- TypeScript
- Vite
- Electron (可选)

## 📄 License

MIT

