<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

// 表单数据
const formData = reactive({
  username: '',
  password: '',
  remember: false
})

// 表单错误信息
const errors = reactive({
  username: '',
  password: '',
  general: ''
})

// 加载状态
const loading = ref(false)

// 表单验证
const validateForm = () => {
  let isValid = true
  
  // 重置错误信息
  Object.keys(errors).forEach(key => {
    errors[key] = ''
  })
  
  // 用户名验证
  if (!formData.username.trim()) {
    errors.username = '请输入管理员账号'
    isValid = false
  }
  
  // 密码验证
  if (!formData.password) {
    errors.password = '请输入密码'
    isValid = false
  }
  
  return isValid
}

// 模拟登录请求
const handleLogin = async () => {
  if (!validateForm()) {
    return
  }
  
  loading.value = true
  errors.general = ''
  
  try {
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 这里应该是实际的登录API调用
    // 由于是模拟环境，我们假设验证成功
    if (formData.username === 'admin' && formData.password === 'admin123') {
      // 登录成功，使用store的adminLogin方法设置用户状态
      const loginSuccess = userStore.adminLogin({
        username: formData.username,
        role: 'admin',
        name: '系统管理员',
        rememberMe: formData.remember
      })
      
      if (loginSuccess) {
        // 存储登录状态
        if (formData.remember) {
          localStorage.setItem('admin_logged_in', 'true')
          localStorage.setItem('admin_username', formData.username)
        } else {
          localStorage.removeItem('admin_logged_in')
          localStorage.removeItem('admin_username')
        }
        
        // 跳转到管理员仪表盘
        router.push('/admin/dashboard')
      }
    } else {
      errors.general = '管理员账号或密码错误'
    }
  } catch (error) {
    errors.general = '登录失败，请稍后重试'
    console.error('登录错误:', error)
  } finally {
    loading.value = false
  }
}

// 密码可见性切换
const showPassword = ref(false)
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

// 页面加载时检查记住登录状态
const checkRememberedLogin = () => {
  const isLoggedIn = localStorage.getItem('admin_logged_in') === 'true'
  const savedUsername = localStorage.getItem('admin_username')
  
  if (isLoggedIn && savedUsername) {
    formData.username = savedUsername
    formData.remember = true
  }
}

// 初始化
checkRememberedLogin()
</script>

<template>
  <div class="admin-login-container">
    <div class="login-wrapper">
      <!-- 登录表单卡片 -->
      <div class="login-card">
        <!-- 头部Logo和标题 -->
        <div class="login-header">
          <div class="admin-logo">
            <div class="logo-icon">🛡️</div>
            <div class="logo-text">健康管理系统</div>
            <div class="logo-subtext">管理员后台</div>
          </div>
        </div>
        
        <!-- 表单内容 -->
        <form class="login-form" @submit.prevent="handleLogin">
          <!-- 全局错误信息 -->
          <div v-if="errors.general" class="error-message general-error">
            {{ errors.general }}
          </div>
          
          <!-- 用户名输入 -->
          <div class="form-group">
            <label for="username" class="form-label">管理员账号</label>
            <div class="input-wrapper">
              <span class="input-icon">👤</span>
              <input
                id="username"
                v-model="formData.username"
                type="text"
                class="form-input"
                :class="{ 'error': errors.username }"
                placeholder="请输入管理员账号"
                autocomplete="username"
              />
            </div>
            <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
          </div>
          
          <!-- 密码输入 -->
          <div class="form-group">
            <label for="password" class="form-label">密码</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input
                id="password"
                v-model="formData.password"
                :type="showPassword ? 'text' : 'password'"
                class="form-input"
                :class="{ 'error': errors.password }"
                placeholder="请输入密码"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="toggle-password"
                @click="togglePasswordVisibility"
                aria-label="切换密码可见性"
              >
                {{ showPassword ? '🙈' : '👁️' }}
              </button>
            </div>
            <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
          </div>
          
          <!-- 记住登录和忘记密码 -->
          <div class="form-options">
            <label class="remember-me">
              <input
                type="checkbox"
                v-model="formData.remember"
                class="checkbox"
              />
              <span class="checkbox-label">记住登录</span>
            </label>
            <button
              type="button"
              class="forgot-password"
              @click="handleForgotPassword"
            >
              忘记密码？
            </button>
          </div>
          
          <!-- 登录按钮 -->
          <button
            type="submit"
            class="login-button"
            :disabled="loading"
          >
            <span v-if="loading" class="loading-spinner"></span>
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </form>
        
        <!-- 底部说明 -->
        <div class="login-footer">
          <p class="system-info">
            健康管理系统后台管理平台 &copy; 2024
          </p>
          <p class="login-tip">
            请使用管理员账号登录，普通用户请返回<a href="/login" class="user-login-link">用户登录</a>
          </p>
        </div>
      </div>
    </div>
    
    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="bg-pattern bg-pattern-1"></div>
      <div class="bg-pattern bg-pattern-2"></div>
      <div class="bg-pattern bg-pattern-3"></div>
    </div>
  </div>
</template>

<style scoped>
/* 主容器样式 */
.admin-login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 20px;
}

/* 登录卡片容器 */
.login-wrapper {
  max-width: 450px;
  width: 100%;
  position: relative;
  z-index: 2;
}

/* 登录卡片样式 */
.login-card {
  background-color: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.25);
}

/* 登录头部样式 */
.login-header {
  background: linear-gradient(135deg, #1890ff 0%, #0050b3 100%);
  padding: 40px 30px;
  text-align: center;
  border-bottom: 4px solid #003a8c;
}

.admin-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  font-size: 48px;
  background-color: rgba(255, 255, 255, 0.2);
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.logo-text {
  font-size: 24px;
  font-weight: 600;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.logo-subtext {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 400;
}

/* 表单样式 */
.login-form {
  padding: 30px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 12px;
  font-size: 18px;
  color: #999;
  z-index: 1;
}

.form-input {
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 2px solid #e8e8e8;
  border-radius: 8px;
  font-size: 16px;
  color: #333;
  background-color: #fafafa;
  transition: all 0.3s ease;
  outline: none;
}

.form-input:focus {
  border-color: #1890ff;
  background-color: white;
  box-shadow: 0 0 0 4px rgba(24, 144, 255, 0.1);
}

.form-input.error {
  border-color: #ff4d4f;
}

.form-input.error:focus {
  box-shadow: 0 0 0 4px rgba(255, 77, 79, 0.1);
}

.toggle-password {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.toggle-password:hover {
  background-color: #f0f0f0;
}

.error-message {
  font-size: 12px;
  color: #ff4d4f;
  margin-top: 4px;
}

.general-error {
  padding: 12px;
  background-color: #fff2f0;
  border-radius: 6px;
  margin-bottom: 20px;
  text-align: center;
}

/* 表单选项样式 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.checkbox-label {
  font-size: 14px;
  color: #666;
}

.forgot-password {
  background: none;
  border: none;
  font-size: 14px;
  color: #1890ff;
  cursor: pointer;
  text-decoration: none;
  transition: color 0.3s ease;
}

.forgot-password:hover {
  color: #096dd9;
  text-decoration: underline;
}

/* 登录按钮样式 */
.login-button {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #1890ff 0%, #0050b3 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  position: relative;
  overflow: hidden;
}

.login-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #40a9ff 0%, #1890ff 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.login-button:disabled {
  background: #d9d9d9;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 加载动画 */
.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 底部样式 */
.login-footer {
  padding: 20px 30px;
  background-color: #fafafa;
  border-top: 1px solid #f0f0f0;
  text-align: center;
}

.system-info {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.login-tip {
  font-size: 12px;
  color: #666;
}

.user-login-link {
  color: #1890ff;
  text-decoration: none;
}

.user-login-link:hover {
  text-decoration: underline;
}

/* 背景装饰样式 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  opacity: 0.2;
}

.bg-pattern {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 70%);
}

.bg-pattern-1 {
  width: 400px;
  height: 400px;
  top: -100px;
  left: -100px;
}

.bg-pattern-2 {
  width: 300px;
  height: 300px;
  bottom: -100px;
  right: -100px;
}

.bg-pattern-3 {
  width: 200px;
  height: 200px;
  top: 50%;
  right: 10%;
  transform: translateY(-50%);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-card {
    border-radius: 12px;
  }
  
  .login-header {
    padding: 30px 20px;
  }
  
  .logo-icon {
    font-size: 36px;
    width: 60px;
    height: 60px;
  }
  
  .logo-text {
    font-size: 20px;
  }
  
  .logo-subtext {
    font-size: 14px;
  }
  
  .login-form {
    padding: 24px 20px;
  }
  
  .form-input {
    font-size: 14px;
    padding: 10px 10px 10px 36px;
  }
  
  .login-button {
    padding: 12px;
    font-size: 14px;
  }
  
  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .bg-pattern-1 {
    width: 300px;
    height: 300px;
  }
  
  .bg-pattern-2 {
    width: 250px;
    height: 250px;
  }
}

@media (max-width: 480px) {
  .admin-login-container {
    padding: 12px;
  }
  
  .login-card {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
  
  .login-header {
    padding: 24px 16px;
  }
  
  .login-form {
    padding: 20px 16px;
  }
  
  .login-footer {
    padding: 16px;
  }
  
  .bg-pattern-1,
  .bg-pattern-2,
  .bg-pattern-3 {
    opacity: 0.1;
  }
}

/* 处理忘记密码功能 */
.handleForgotPassword {
  /* 忘记密码按钮样式 */
  cursor: pointer;
  color: #409EFF;
  text-decoration: underline;
}
</style>