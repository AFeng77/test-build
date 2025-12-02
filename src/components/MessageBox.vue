<script setup lang="ts">
/**
 * 消息提示组件
 * 显示插件通过 window.showXxxMessage 发送的消息
 */
import { uiState, dismissMessage } from '../core'

// 获取消息类型对应的图标
function getTypeIcon(type: 'info' | 'warning' | 'error'): string {
  switch (type) {
    case 'info': return 'ℹ️'
    case 'warning': return '⚠️'
    case 'error': return '❌'
    default: return '💬'
  }
}

// 点击按钮
function handleItemClick(messageId: number, item: string) {
  dismissMessage(messageId, item)
}

// 关闭消息
function handleClose(messageId: number) {
  dismissMessage(messageId)
}
</script>

<template>
  <Teleport to="body">
    <div class="message-container">
      <TransitionGroup name="message">
        <div 
          v-for="message in uiState.messages.value" 
          :key="message.id"
          class="message-box"
          :class="message.type"
        >
          <span class="message-icon">{{ getTypeIcon(message.type) }}</span>
          <span class="message-content">{{ message.content }}</span>
          
          <div v-if="message.items?.length" class="message-actions">
            <button
              v-for="item in message.items"
              :key="item"
              class="action-button"
              @click="handleItemClick(message.id, item)"
            >
              {{ item }}
            </button>
          </div>
          
          <button class="close-button" @click="handleClose(message.id)">×</button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.message-container {
  position: fixed;
  bottom: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 9998;
  max-width: 400px;
}

.message-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #2d2d30;
  border: 1px solid #454545;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  color: #cccccc;
  font-size: 13px;
}

.message-box.info {
  border-left: 3px solid #3794ff;
}

.message-box.warning {
  border-left: 3px solid #cca700;
}

.message-box.error {
  border-left: 3px solid #f14c4c;
}

.message-icon {
  font-size: 18px;
}

.message-content {
  flex: 1;
}

.message-actions {
  display: flex;
  gap: 8px;
}

.action-button {
  padding: 4px 12px;
  background: #0e639c;
  border: none;
  border-radius: 4px;
  color: #ffffff;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.15s;
}

.action-button:hover {
  background: #1177bb;
}

.close-button {
  width: 24px;
  height: 24px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #808080;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  transition: all 0.15s;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

/* 过渡动画 */
.message-enter-active {
  animation: message-in 0.3s ease;
}

.message-leave-active {
  animation: message-out 0.3s ease;
}

@keyframes message-in {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes message-out {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(100%);
  }
}
</style>

