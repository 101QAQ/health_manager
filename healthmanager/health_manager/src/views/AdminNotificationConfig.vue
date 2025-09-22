<template>
  <div class="admin-notification-config">
    
    <div class="config-container">
      <div class="config-section">
        <h2 class="section-title">通知方式配置</h2>
        
        <div class="form-row">
          <div class="form-group">
            <label class="form-label checkbox-label">
              <input 
                type="checkbox" 
                v-model="notificationConfig.enableSystemMessage"
              >
              <span class="checkbox-text">启用系统消息通知</span>
            </label>
          </div>
          <div class="form-group">
            <label class="form-label checkbox-label">
              <input 
                type="checkbox" 
                v-model="notificationConfig.enableSms"
              >
              <span class="checkbox-text">启用短信通知</span>
            </label>
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label class="form-label checkbox-label">
              <input 
                type="checkbox" 
                v-model="notificationConfig.enablePush"
              >
              <span class="checkbox-text">启用推送通知</span>
            </label>
          </div>
        </div>
        
        <!-- 短信API配置 -->
        <div class="api-config" v-if="notificationConfig.enableSms">
          <h3 class="api-config-title">短信API配置</h3>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">API Key</label>
              <input 
                type="text" 
                class="form-input"
                v-model="notificationConfig.smsApiKey"
                placeholder="请输入短信API Key"
              >
            </div>
            <div class="form-group">
              <label class="form-label">API Secret</label>
              <input 
                type="password" 
                class="form-input"
                v-model="notificationConfig.smsApiSecret"
                placeholder="请输入短信API Secret"
              >
            </div>
          </div>
          <div class="form-row">
            <div class="form-group full-width">
              <button class="btn btn-primary btn-small" @click="testSmsConfig">测试短信配置</button>
            </div>
          </div>
        </div>
        
        <!-- 推送API配置 -->
        <div class="api-config" v-if="notificationConfig.enablePush">
          <h3 class="api-config-title">推送通知API配置</h3>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">API Key</label>
              <input 
                type="text" 
                class="form-input"
                v-model="notificationConfig.pushApiKey"
                placeholder="请输入推送API Key"
              >
            </div>
            <div class="form-group">
              <label class="form-label">API Secret</label>
              <input 
                type="password" 
                class="form-input"
                v-model="notificationConfig.pushApiSecret"
                placeholder="请输入推送API Secret"
              >
            </div>
          </div>
          <div class="form-row">
            <div class="form-group full-width">
              <button class="btn btn-primary btn-small" @click="testPushConfig">测试推送配置</button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="config-section">
        <h2 class="section-title">通知场景配置</h2>
        
        <!-- 健康告警通知 -->
        <div class="notification-scenario">
          <h3 class="scenario-title">健康告警通知</h3>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="notificationConfig.healthAlertEnabled"
                >
                <span class="checkbox-text">启用健康告警通知</span>
              </label>
            </div>
          </div>
          <div class="scenario-options" v-if="notificationConfig.healthAlertEnabled">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label checkbox-label">
                  <input 
                    type="checkbox" 
                    v-model="notificationConfig.healthAlertBySystemMessage"
                    :disabled="!notificationConfig.enableSystemMessage"
                  >
                  <span class="checkbox-text">通过系统消息通知</span>
                </label>
              </div>
              <div class="form-group">
                <label class="form-label checkbox-label">
                  <input 
                    type="checkbox" 
                    v-model="notificationConfig.healthAlertBySms"
                    :disabled="!notificationConfig.enableSms"
                  >
                  <span class="checkbox-text">通过短信通知</span>
                </label>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label checkbox-label">
                  <input 
                    type="checkbox" 
                    v-model="notificationConfig.healthAlertByPush"
                    :disabled="!notificationConfig.enablePush"
                  >
                  <span class="checkbox-text">通过推送通知</span>
                </label>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 健康计划提醒 -->
        <div class="notification-scenario">
          <h3 class="scenario-title">健康计划提醒</h3>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="notificationConfig.planReminderEnabled"
                >
                <span class="checkbox-text">启用健康计划提醒</span>
              </label>
            </div>
          </div>
          <div class="scenario-options" v-if="notificationConfig.planReminderEnabled">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label checkbox-label">
                  <input 
                    type="checkbox" 
                    v-model="notificationConfig.planReminderBySystemMessage"
                    :disabled="!notificationConfig.enableSystemMessage"
                  >
                  <span class="checkbox-text">通过系统消息提醒</span>
                </label>
              </div>
              <div class="form-group">
                <label class="form-label checkbox-label">
                  <input 
                    type="checkbox" 
                    v-model="notificationConfig.planReminderBySms"
                    :disabled="!notificationConfig.enableSms"
                  >
                  <span class="checkbox-text">通过短信提醒</span>
                </label>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label checkbox-label">
                  <input 
                    type="checkbox" 
                    v-model="notificationConfig.planReminderByPush"
                    :disabled="!notificationConfig.enablePush"
                  >
                  <span class="checkbox-text">通过推送提醒</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="form-actions">
        <button class="btn btn-primary" @click="saveNotificationConfig">保存配置</button>
        <button class="btn btn-default" @click="resetNotificationConfig">重置</button>
      </div>
    </div>
    
    <!-- 成功消息 -->
    <div v-if="showSuccessMessage" class="success-message">
      {{ successMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../store/user';

// 路由实例
const router = useRouter();

// 用户状态
const userStore = useUserStore();

// 通知配置
const notificationConfig = reactive({
  enableSystemMessage: true,
  enableSms: false,
  enablePush: false,
  smsApiKey: '',
  smsApiSecret: '',
  pushApiKey: '',
  pushApiSecret: '',
  healthAlertEnabled: true,
  healthAlertBySystemMessage: true,
  healthAlertBySms: false,
  healthAlertByPush: false,
  planReminderEnabled: true,
  planReminderBySystemMessage: true,
  planReminderBySms: false,
  planReminderByPush: false
});

// 原始通知配置（用于重置）
const originalNotificationConfig = JSON.parse(JSON.stringify(notificationConfig));

// 成功消息
const showSuccessMessage = ref(false);
const successMessage = ref('');

// 检查登录状态
onMounted(() => {
  if (!userStore.getIsAdmin) {
    router.push('/admin/login');
  }
});

// 保存通知配置
function saveNotificationConfig() {
  // 实际项目中需要调用API保存配置
  showSuccess('通知配置保存成功');
  // 更新原始配置
  Object.assign(originalNotificationConfig, JSON.parse(JSON.stringify(notificationConfig)));
}

// 重置通知配置
function resetNotificationConfig() {
  Object.assign(notificationConfig, JSON.parse(JSON.stringify(originalNotificationConfig)));
}

// 测试短信配置
function testSmsConfig() {
  // 实际项目中需要调用API测试配置
  showSuccess('短信配置测试请求已发送，请注意查收测试短信');
}

// 测试推送配置
function testPushConfig() {
  // 实际项目中需要调用API测试配置
  showSuccess('推送配置测试请求已发送，请注意查收测试推送');
}

// 显示成功消息
function showSuccess(message) {
  successMessage.value = message;
  showSuccessMessage.value = true;
  setTimeout(() => {
    showSuccessMessage.value = false;
  }, 3000);
}
</script>

<style scoped>
.admin-notification-config {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

.config-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eaeaea;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.config-container {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.config-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eaeaea;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.form-group {
  flex: 1;
  min-width: 250px;
}

.form-group.full-width {
  min-width: 100%;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: normal;
}

.checkbox-text {
  font-weight: normal;
}

.form-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
}

.api-config {
  margin-top: 20px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.api-config-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 16px;
}

.notification-scenario {
  margin-bottom: 24px;
  padding: 16px;
  border: 1px solid #eaeaea;
  border-radius: 8px;
}

.scenario-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}

.scenario-options {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #dcdfe6;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: #409eff;
  color: white;
}

.btn-primary:hover {
  background: #66b1ff;
}

.btn-primary:disabled {
  background: #c0c4cc;
  cursor: not-allowed;
}

.btn-default {
  background: #f5f7fa;
  color: #606266;
  border: 1px solid #dcdfe6;
}

.btn-default:hover {
  background: #e4e7ed;
}

.btn-small {
  padding: 6px 12px;
  font-size: 12px;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  gap: 16px;
}

/* 成功消息 */
.success-message {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 20px;
  background: #f0f9ff;
  border: 1px solid #90cafc;
  border-radius: 4px;
  color: #36cfc9;
  z-index: 2000;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
    gap: 16px;
  }
  
  .form-group {
    min-width: unset;
  }
}
</style>