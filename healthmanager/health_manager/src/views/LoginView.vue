<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()
const account = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)

const handleLogin = () => {
  // 表单验证
  if (!account.value) {
    alert('请输入手机号或邮箱')
    return
  }
  
  if (!password.value) {
    alert('请输入密码')
    return
  }
  
  // 使用store进行登录
  const loginSuccess = userStore.login({
    account: account.value,
    password: password.value,
    rememberMe: rememberMe.value
  })
  
  if (loginSuccess) {
    // 登录成功后跳转到仪表盘页面
    alert('登录成功！')
    router.push('/dashboard')
  } else {
    alert('登录失败，请检查账号密码')
  }
}

const toRegister = () => {
  router.push('/register')
}

const toAdminLogin = () => {
  router.push('/admin/login')
}

const handleQQLogin = () => {
  // 使用store进行QQ登录
  const loginSuccess = userStore.thirdPartyLogin('QQ')
  if (loginSuccess) {
    alert('QQ登录成功！')
    router.push('/dashboard')
  } else {
    alert('QQ登录失败')
  }
}

const handleWeChatLogin = () => {
  // 使用store进行微信登录
  const loginSuccess = userStore.thirdPartyLogin('WeChat')
  if (loginSuccess) {
    alert('微信登录成功！')
    router.push('/dashboard')
  } else {
    alert('微信登录失败')
  }
}

// 检查是否有已保存的登录状态
userStore.checkLoginStatus()
</script>

<template>
  <div class="login-container">
    <div class="login-box">
      <div class="logo-section">
        <div class="logo">
          <div class="heart-icon">💙</div>
        </div>
        <h2 class="app-name">健康管家</h2>
        <p class="slogan">用数据，守护你的健康日常</p>
      </div>
      
      <div class="form-section">
        <div class="input-group">
          <label class="input-label">手机号/注册邮箱</label>
          <div class="input-wrapper">
            <span class="input-icon">👤</span>
            <input 
              v-model="account" 
              type="text" 
              placeholder="请输入手机号或邮箱" 
              class="input-field"
            />
          </div>
        </div>
        
        <div class="input-group">
          <label class="input-label">密码</label>
          <div class="input-wrapper">
            <span class="input-icon">🔒</span>
            <input 
              v-model="password" 
              :type="showPassword ? 'text' : 'password'" 
              placeholder="请输入密码" 
              class="input-field"
            />
            <button 
              @click="showPassword = !showPassword" 
              class="toggle-password-btn"
              type="button"
            >
              {{ showPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
          </div>
        </div>
        
        <div class="options-row">
          <label class="checkbox-label">
            <input v-model="rememberMe" type="checkbox" class="checkbox" />
            <span>记住我</span>
          </label>
          <a href="#" class="forgot-password">忘记密码？</a>
        </div>
        
        <button @click="handleLogin" class="login-btn">登录</button>
        
        <div class="register-link">
          首次使用？<a href="#" @click.prevent="toRegister">去注册</a>
        </div>
        <div class="admin-login-link">
          <a href="#" @click.prevent="toAdminLogin">管理员登录</a>
        </div>
        <div class="divider">
          <span>其他登录方式</span>
        </div>
        <div class="social-login-buttons">
          <button @click="handleWeChatLogin" class="social-btn wechat">
            <span class="social-icon">💚</span>
          </button>
          <button @click="handleQQLogin" class="social-btn qq">
            <span class="social-icon">💙</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f5f5;
  padding: 20px;
}

.login-box {
  background-color: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.logo-section {
  text-align: center;
  margin-bottom: 32px;
}

.logo {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #e6f7ff;
  margin-bottom: 16px;
}

.heart-icon {
  font-size: 40px;
}

.app-name {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.slogan {
  font-size: 14px;
  color: #999;
}

.form-section {
  margin-bottom: 32px;
}

.input-group {
  margin-bottom: 24px;
}

.input-label {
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
  left: 16px;
  font-size: 18px;
  color: #999;
}

.input-field {
  width: 100%;
  height: 48px;
  padding: 0 16px 0 48px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.input-field:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.toggle-password-btn {
  position: absolute;
  right: 16px;
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
}

.options-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
  color: #666;
}

.checkbox {
  margin-right: 8px;
  width: 16px;
  height: 16px;
}

.forgot-password {
  font-size: 14px;
  color: #1890ff;
  text-decoration: none;
}

.forgot-password:hover {
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  height: 48px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
}

.login-btn:hover {
  background-color: #40a9ff;
}

.register-link {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #666;
}

.register-link a {
  color: #1890ff;
  text-decoration: none;
}

.register-link a:hover {
  text-decoration: underline;
}

.admin-login-link {
  text-align: center;
  margin-top: 12px;
  font-size: 14px;
}

.admin-login-link a {
  color: #52c41a;
  text-decoration: none;
}

.admin-login-link a:hover {
  text-decoration: underline;
}

.other-login {
  text-align: center;
}

.divider {
  position: relative;
  margin-bottom: 24px;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #eee;
}

.divider span {
  position: relative;
  background-color: white;
  padding: 0 16px;
  font-size: 14px;
  color: #999;
}

.social-login-buttons {
  display: flex;
  justify-content: center;
  gap: 32px;
}

.social-btn {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}

.social-btn:hover {
  transform: translateY(-3px);
}

.social-icon {
  font-size: 24px;
}

.wechat {
  background-color: #f6ffed;
}

.qq {
  background-color: #e6f7ff;
}
</style>