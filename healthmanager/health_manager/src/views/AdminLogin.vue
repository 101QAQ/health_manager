<template>
  <div class="admin-login-container">
    <div class="login-wrapper">
      <div class="login-header">
        <div class="logo">
          <span class="logo-icon">⚙️</span>
          <span class="logo-text">健康管理系统 - 管理员登录</span>
        </div>
      </div>
      
      <div class="login-form-container">
        <h2 class="form-title">管理员登录</h2>
        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label for="username" class="form-label">管理员账号</label>
            <input
              type="text"
              id="username"
              v-model="loginForm.username"
              placeholder="请输入管理员账号"
              class="form-input"
              :class="{ 'error': errors.username }"
              autocomplete="off"
            />
            <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
          </div>
          
          <div class="form-group">
            <div class="label-container">
              <label for="password" class="form-label">密码</label>
              <a href="#" class="forgot-password" @click.prevent="showForgotPasswordModal = true">忘记密码？</a>
            </div>
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="loginForm.password"
              placeholder="请输入密码"
              class="form-input"
              :class="{ 'error': errors.password }"
            />
            <button type="button" class="toggle-password" @click="togglePasswordVisibility">
              {{ showPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
            <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
          </div>
          
          <div class="form-actions">
            <button type="submit" class="login-btn" :disabled="isLoading">
              <span v-if="isLoading" class="loading-spinner"></span>
              <span>{{ isLoading ? '登录中...' : '登录' }}</span>
            </button>
          </div>
        </form>
        
        <div v-if="loginError" class="login-error-message">{{ loginError }}</div>
      </div>
    </div>
    
    <!-- 忘记密码模态框 -->
    <div v-if="showForgotPasswordModal" class="modal-overlay" @click.self="closeForgotPasswordModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>找回密码</h3>
          <button type="button" class="modal-close" @click="closeForgotPasswordModal">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handlePasswordReset" class="reset-form">
            <div class="form-group">
              <label for="reset-username" class="form-label">管理员账号</label>
              <input
                type="text"
                id="reset-username"
                v-model="resetForm.username"
                placeholder="请输入管理员账号"
                class="form-input"
                :class="{ 'error': resetErrors.username }"
              />
              <div v-if="resetErrors.username" class="error-message">{{ resetErrors.username }}</div>
            </div>
            
            <div class="form-group">
              <label for="reset-contact" class="form-label">联系方式</label>
              <select v-model="resetForm.contactType" class="form-select">
                <option value="phone">手机号码</option>
                <option value="email">邮箱</option>
              </select>
              <input
                :type="resetForm.contactType === 'email' ? 'email' : 'tel'"
                id="reset-contact"
                v-model="resetForm.contact"
                :placeholder="resetForm.contactType === 'email' ? '请输入邮箱' : '请输入手机号码'"
                class="form-input"
                :class="{ 'error': resetErrors.contact }"
              />
              <div v-if="resetErrors.contact" class="error-message">{{ resetErrors.contact }}</div>
            </div>
            
            <div class="form-group">
              <label for="verification-code" class="form-label">验证码</label>
              <div class="code-input-group">
                <input
                  type="text"
                  id="verification-code"
                  v-model="resetForm.verificationCode"
                  placeholder="请输入验证码"
                  class="form-input code-input"
                  :class="{ 'error': resetErrors.verificationCode }"
                />
                <button type="button" class="send-code-btn" @click="sendVerificationCode" :disabled="isSendingCode || countdown > 0">
                  {{ isSendingCode ? '发送中...' : countdown > 0 ? `${countdown}秒后重试` : '发送验证码' }}
                </button>
              </div>
              <div v-if="resetErrors.verificationCode" class="error-message">{{ resetErrors.verificationCode }}</div>
            </div>
            
            <div class="form-group">
              <label for="new-password" class="form-label">新密码</label>
              <input
                type="password"
                id="new-password"
                v-model="resetForm.newPassword"
                placeholder="请输入新密码"
                class="form-input"
                :class="{ 'error': resetErrors.newPassword }"
              />
              <div class="password-hint">密码长度不少于8位，包含字母和数字</div>
              <div v-if="resetErrors.newPassword" class="error-message">{{ resetErrors.newPassword }}</div>
            </div>
            
            <div class="form-group">
              <label for="confirm-password" class="form-label">确认新密码</label>
              <input
                type="password"
                id="confirm-password"
                v-model="resetForm.confirmPassword"
                placeholder="请再次输入新密码"
                class="form-input"
                :class="{ 'error': resetErrors.confirmPassword }"
              />
              <div v-if="resetErrors.confirmPassword" class="error-message">{{ resetErrors.confirmPassword }}</div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="cancel-btn" @click="closeForgotPasswordModal">取消</button>
          <button type="button" class="confirm-btn" @click="handlePasswordReset" :disabled="isResetting">
            {{ isResetting ? '重置中...' : '确认重置' }}
          </button>
        </div>
      </div>
    </div>
    
    <!-- 重置成功提示 -->
    <div v-if="showSuccessMessage" class="success-message">
      {{ successMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../store/user';

const router = useRouter();
const userStore = useUserStore();

// 检查是否已登录，如果已登录则跳转到管理首页
if (userStore.getIsAdmin) {
  router.push('/admin/dashboard');
}

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: ''
});

// 登录错误信息
const errors = reactive({
  username: '',
  password: ''
});

// 全局登录错误信息
const loginError = ref('');

// 加载状态
const isLoading = ref(false);

// 是否显示密码
const showPassword = ref(false);

// 忘记密码相关
const showForgotPasswordModal = ref(false);
const resetForm = reactive({
  username: '',
  contactType: 'phone',
  contact: '',
  verificationCode: '',
  newPassword: '',
  confirmPassword: ''
});

const resetErrors = reactive({
  username: '',
  contact: '',
  verificationCode: '',
  newPassword: '',
  confirmPassword: ''
});

const isSendingCode = ref(false);
const countdown = ref(0);
const isResetting = ref(false);
const showSuccessMessage = ref(false);
const successMessage = ref('');

// 切换密码可见性
function togglePasswordVisibility() {
  showPassword.value = !showPassword.value;
}

// 验证登录表单
function validateLoginForm() {
  let isValid = true;
  
  // 重置错误信息
  Object.keys(errors).forEach(key => {
    errors[key] = '';
  });
  loginError.value = '';
  
  // 验证用户名
  if (!loginForm.username.trim()) {
    errors.username = '请输入管理员账号';
    isValid = false;
  }
  
  // 验证密码
  if (!loginForm.password) {
    errors.password = '请输入密码';
    isValid = false;
  }
  
  return isValid;
}

// 处理登录
async function handleLogin() {
  if (!validateLoginForm()) {
    return;
  }
  
  isLoading.value = true;
  
  try {
    // 在实际应用中，这里应该调用API进行登录验证
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 模拟登录成功（实际应用中应根据API返回结果判断）
    // 这里使用简单的模拟验证：admin/admin
    if (loginForm.username === 'admin' && loginForm.password === 'admin') {
      await userStore.adminLogin({ username: loginForm.username, password: loginForm.password });
      router.push('/admin/dashboard');
    } else {
      loginError.value = '管理员账号或密码错误';
    }
  } catch (error) {
    loginError.value = '登录失败，请稍后重试';
    console.error('Login error:', error);
  } finally {
    isLoading.value = false;
  }
}

// 关闭忘记密码模态框
function closeForgotPasswordModal() {
  showForgotPasswordModal.value = false;
  
  // 重置表单
  Object.keys(resetForm).forEach(key => {
    resetForm[key] = key === 'contactType' ? 'phone' : '';
  });
  
  // 重置错误信息
  Object.keys(resetErrors).forEach(key => {
    resetErrors[key] = '';
  });
  
  // 重置倒计时
  countdown.value = 0;
}

// 验证重置密码表单
function validateResetForm() {
  let isValid = true;
  
  // 重置错误信息
  Object.keys(resetErrors).forEach(key => {
    resetErrors[key] = '';
  });
  
  // 验证用户名
  if (!resetForm.username.trim()) {
    resetErrors.username = '请输入管理员账号';
    isValid = false;
  }
  
  // 验证联系方式
  if (!resetForm.contact.trim()) {
    resetErrors.contact = `请输入${resetForm.contactType === 'email' ? '邮箱' : '手机号码'}`;
    isValid = false;
  } else if (resetForm.contactType === 'phone') {
    // 简单的手机号验证
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(resetForm.contact)) {
      resetErrors.contact = '请输入有效的手机号码';
      isValid = false;
    }
  } else if (resetForm.contactType === 'email') {
    // 简单的邮箱验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(resetForm.contact)) {
      resetErrors.contact = '请输入有效的邮箱地址';
      isValid = false;
    }
  }
  
  // 验证验证码
  if (!resetForm.verificationCode.trim()) {
    resetErrors.verificationCode = '请输入验证码';
    isValid = false;
  }
  
  // 验证新密码
  if (!resetForm.newPassword) {
    resetErrors.newPassword = '请输入新密码';
    isValid = false;
  } else if (resetForm.newPassword.length < 8) {
    resetErrors.newPassword = '密码长度不少于8位';
    isValid = false;
  } else if (!/[a-zA-Z]/.test(resetForm.newPassword) || !/\d/.test(resetForm.newPassword)) {
    resetErrors.newPassword = '密码必须包含字母和数字';
    isValid = false;
  }
  
  // 验证确认密码
  if (!resetForm.confirmPassword) {
    resetErrors.confirmPassword = '请确认新密码';
    isValid = false;
  } else if (resetForm.confirmPassword !== resetForm.newPassword) {
    resetErrors.confirmPassword = '两次输入的密码不一致';
    isValid = false;
  }
  
  return isValid;
}

// 发送验证码
async function sendVerificationCode() {
  // 验证用户名和联系方式
  if (!resetForm.username.trim()) {
    resetErrors.username = '请输入管理员账号';
    return;
  }
  
  if (!resetForm.contact.trim()) {
    resetErrors.contact = `请输入${resetForm.contactType === 'email' ? '邮箱' : '手机号码'}`;
    return;
  }
  
  isSendingCode.value = true;
  
  try {
    // 在实际应用中，这里应该调用API发送验证码
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 模拟发送成功
    showSuccess(`验证码已发送至${resetForm.contactType === 'email' ? '邮箱' : '手机'}，请注意查收`);
    
    // 开始倒计时
    startCountdown();
  } catch (error) {
    showSuccess('验证码发送失败，请稍后重试', false);
    console.error('Send verification code error:', error);
  } finally {
    isSendingCode.value = false;
  }
}

// 开始倒计时
function startCountdown() {
  countdown.value = 60;
  const timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(timer);
    }
  }, 1000);
}

// 处理密码重置
async function handlePasswordReset() {
  if (!validateResetForm()) {
    return;
  }
  
  isResetting.value = true;
  
  try {
    // 在实际应用中，这里应该调用API进行密码重置
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 模拟重置成功
    showSuccess('密码重置成功，请使用新密码登录');
    closeForgotPasswordModal();
  } catch (error) {
    showSuccess('密码重置失败，请稍后重试', false);
    console.error('Password reset error:', error);
  } finally {
    isResetting.value = false;
  }
}

// 显示成功/失败消息
function showSuccess(message, isSuccess = true) {
  successMessage.value = message;
  showSuccessMessage.value = true;
  
  // 3秒后自动关闭消息
  setTimeout(() => {
    showSuccessMessage.value = false;
  }, 3000);
}
</script>

<style scoped>
.admin-login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-wrapper {
  width: 100%;
  max-width: 500px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.login-header {
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  padding: 32px 24px;
  text-align: center;
  color: white;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.logo-icon {
  font-size: 36px;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
}

.login-form-container {
  padding: 32px 24px;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 24px 0;
  text-align: center;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  position: relative;
}

.label-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.form-label {
  display: block;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  font-size: 14px;
}

.forgot-password {
  color: #1890ff;
  font-size: 12px;
  text-decoration: none;
  transition: color 0.3s;
}

.forgot-password:hover {
  color: #40a9ff;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.form-input.error {
  border-color: #ff4d4f;
}

.form-input.error:focus {
  box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.2);
}

.toggle-password {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  padding: 4px;
  color: #666;
}

.error-message {
  color: #ff4d4f;
  font-size: 12px;
  margin-top: 4px;
}

.form-actions {
  margin-top: 8px;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.login-btn:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.login-error-message {
  color: #ff4d4f;
  font-size: 14px;
  text-align: center;
  margin-top: 16px;
  padding: 12px;
  background-color: #fff1f0;
  border-radius: 4px;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.3s;
}

.modal-close:hover {
  background-color: #f5f5f5;
  color: #333;
}

.modal-body {
  padding: 24px;
}

.reset-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 8px;
  background-color: white;
  cursor: pointer;
}

.form-select:focus {
  outline: none;
  border-color: #1890ff;
}

.code-input-group {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.code-input {
  flex: 1;
}

.send-code-btn {
  padding: 10px 16px;
  background-color: #f0f0f0;
  color: #666;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
}

.send-code-btn:not(:disabled):hover {
  background-color: #e6f7ff;
  color: #1890ff;
  border-color: #91d5ff;
}

.send-code-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.password-hint {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-btn,
.confirm-btn {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-btn {
  background-color: white;
  color: #666;
}

.cancel-btn:hover {
  background-color: #f5f5f5;
}

.confirm-btn {
  background-color: #1890ff;
  color: white;
  border-color: #1890ff;
}

.confirm-btn:hover:not(:disabled) {
  background-color: #40a9ff;
}

.confirm-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 成功提示消息 */
.success-message {
  position: fixed;
  top: 24px;
  right: 24px;
  padding: 12px 20px;
  background-color: #52c41a;
  color: white;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1001;
  animation: slideIn 0.3s ease-out;
}

.success-message.error {
  background-color: #ff4d4f;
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
@media (max-width: 480px) {
  .admin-login-container {
    padding: 16px;
  }
  
  .login-header {
    padding: 24px 16px;
  }
  
  .logo-text {
    font-size: 16px;
  }
  
  .login-form-container {
    padding: 24px 16px;
  }
  
  .form-title {
    font-size: 20px;
  }
  
  .modal-content {
    margin: 16px;
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding: 16px;
  }
  
  .code-input-group {
    flex-direction: column;
  }
  
  .send-code-btn {
    width: 100%;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .modal-footer button {
    width: 100%;
  }
  
  .success-message {
    top: 16px;
    right: 16px;
    left: 16px;
  }
}
</style>