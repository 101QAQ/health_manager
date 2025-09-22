<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()
const phone = ref('')
const code = ref('')
const password = ref('')
const confirmPassword = ref('')
const agreeTerms = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const countdown = ref(0)

const toLogin = () => {
  router.push('/login')
}

const handleRegister = () => {
  // 表单验证
  if (!phone.value) {
    alert('请输入手机号')
    return
  }
  
  if (!code.value) {
    alert('请输入验证码')
    return
  }
  
  if (!password.value) {
    alert('请设置密码')
    return
  }
  
  if (password.value.length < 6 || password.value.length > 16) {
    alert('密码长度应为6-16位')
    return
  }
  
  if (password.value !== confirmPassword.value) {
    alert('两次输入的密码不一致')
    return
  }
  
  if (!agreeTerms.value) {
    alert('请阅读并同意《隐私政策》和《用户协议》')
    return
  }
  
  // 使用store进行注册
  const registerSuccess = userStore.register({
    phone: phone.value,
    password: password.value
  })
  
  if (registerSuccess) {
    alert('注册成功，请登录！')
    // 注册成功后跳转到登录页
    router.push('/login')
  } else {
    alert('注册失败，请稍后重试')
  }
}

const getVerificationCode = () => {
  if (!phone.value) {
    alert('请输入手机号')
    return
  }
  
  // 简单的手机号验证
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(phone.value)) {
    alert('请输入正确的手机号')
    return
  }
  
  // 这里可以添加发送验证码的逻辑
  console.log('发送验证码到:', phone.value)
  alert('验证码已发送，请注意查收')
  
  // 开始倒计时
  startCountdown()
}

const startCountdown = () => {
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

const handleQQLogin = () => {
  // 使用store进行QQ登录
  const loginSuccess = userStore.thirdPartyLogin('QQ')
  if (loginSuccess) {
    alert('QQ登录成功！')
  } else {
    alert('QQ登录失败')
  }
}

const handleWeChatLogin = () => {
  // 使用store进行微信登录
  const loginSuccess = userStore.thirdPartyLogin('WeChat')
  if (loginSuccess) {
    alert('微信登录成功！')
  } else {
    alert('微信登录失败')
  }
}
</script>

<template>
  <div class="register-container">
    <div class="register-box">
      <div class="logo-section">
        <div class="logo">
          <div class="heart-icon">💙</div>
        </div>
        <h2 class="app-name">健康管家</h2>
        <p class="slogan">用数据，守护你的健康日常</p>
      </div>
      
      <div class="form-section">
        <div class="input-group">
          <label class="input-label">手机号</label>
          <div class="input-wrapper">
            <span class="input-icon">📞</span>
            <input 
              v-model="phone" 
              type="tel" 
              placeholder="请输入手机号" 
              class="input-field"
            />
          </div>
        </div>
        
        <div class="input-group">
          <label class="input-label">验证码</label>
          <div class="input-wrapper code-wrapper">
            <span class="input-icon">🔑</span>
            <input 
              v-model="code" 
              type="text" 
              placeholder="请输入验证码" 
              class="input-field code-input"
            />
            <button 
              @click="getVerificationCode" 
              :disabled="countdown > 0"
              class="code-btn"
              type="button"
            >
              {{ countdown > 0 ? `${countdown}s后重试` : '获取验证码' }}
            </button>
          </div>
        </div>
        
        <div class="input-group">
          <label class="input-label">设置密码</label>
          <div class="input-wrapper">
            <span class="input-icon">🔒</span>
            <input 
              v-model="password" 
              :type="showPassword ? 'text' : 'password'" 
              placeholder="请设置6-16位密码" 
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
        
        <div class="input-group">
          <label class="input-label">确认密码</label>
          <div class="input-wrapper">
            <span class="input-icon">🔒</span>
            <input 
              v-model="confirmPassword" 
              :type="showConfirmPassword ? 'text' : 'password'" 
              placeholder="请再次输入密码" 
              class="input-field"
            />
            <button 
              @click="showConfirmPassword = !showConfirmPassword" 
              class="toggle-password-btn"
              type="button"
            >
              {{ showConfirmPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
          </div>
        </div>
        
        <label class="terms-label">
          <input v-model="agreeTerms" type="checkbox" class="checkbox" />
          <span>
            我已阅读并同意
            <a href="#" class="policy-link">《隐私政策》</a>
            和
            <a href="#" class="policy-link">《用户协议》</a>
          </span>
        </label>
        
        <button @click="handleRegister" class="register-btn">注册并登录</button>
        
        <div class="login-link">
          已有账号？<a href="#" @click.prevent="toLogin">去登录</a>
        </div>
      </div>
      
      <div class="other-login">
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
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f5f5;
  padding: 20px;
}

.register-box {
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
  margin-bottom: 20px;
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

.code-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.code-input {
  flex: 1;
}

.input-icon {
  position: absolute;
  left: 16px;
  font-size: 18px;
  color: #999;
  z-index: 1;
}

.code-btn {
  height: 48px;
  padding: 0 16px;
  border: 1px solid #1890ff;
  border-radius: 8px;
  background-color: white;
  color: #1890ff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
}

.code-btn:hover:not(:disabled) {
  background-color: #1890ff;
  color: white;
}

.code-btn:disabled {
  border-color: #d9d9d9;
  color: #d9d9d9;
  cursor: not-allowed;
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
  z-index: 1;
}

.terms-label {
  display: flex;
  align-items: flex-start;
  margin-bottom: 24px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.checkbox {
  margin-right: 8px;
  margin-top: 2px;
  width: 16px;
  height: 16px;
}

.policy-link {
  color: #1890ff;
  text-decoration: none;
}

.policy-link:hover {
  text-decoration: underline;
}

.register-btn {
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

.register-btn:hover {
  background-color: #40a9ff;
}

.login-link {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #666;
}

.login-link a {
  color: #1890ff;
  text-decoration: none;
}

.login-link a:hover {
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