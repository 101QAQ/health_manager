<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

// 检查登录状态
if (!userStore.getIsLoggedIn) {
  router.push('/login')
}

// 用户信息数据
const userInfo = reactive({
  username: 'zhang_health',
  name: '张健康',
  gender: 'male',
  age: 35,
  height: 175,
  weight: 68,
  phone: '13812345678',
  email: 'zhang@example.com',
  avatar: ''
})

// 表单编辑状态
const isEditing = ref(false)
const isPasswordChanging = ref(false)
const isAvatarUploading = ref(false)

// 表单验证状态
const validationErrors = reactive({})

// 密码修改表单数据
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 头像预览URL
const avatarPreview = ref('http://via.placeholder.com/120x120?text=用户')

// 开始编辑个人信息
const startEditing = () => {
  isEditing.value = true
  // 重置验证错误
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
}

// 取消编辑
const cancelEditing = () => {
  isEditing.value = false
  isPasswordChanging.value = false
  // 重置密码表单
  passwordForm.currentPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  // 重置验证错误
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
}

// 验证个人信息表单
const validateUserInfo = () => {
  let isValid = true
  
  // 重置验证错误
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
  
  // 验证年龄
  if (!userInfo.age || userInfo.age < 0 || userInfo.age > 120) {
    validationErrors.age = '请输入有效的年龄（0-120岁）'
    isValid = false
  }
  
  // 验证身高
  if (!userInfo.height || userInfo.height < 50 || userInfo.height > 250) {
    validationErrors.height = '请输入有效的身高（50-250cm）'
    isValid = false
  }
  
  // 验证体重
  if (!userInfo.weight || userInfo.weight < 10 || userInfo.weight > 300) {
    validationErrors.weight = '请输入有效的体重（10-300kg）'
    isValid = false
  }
  
  // 验证手机号
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!userInfo.phone || !phoneRegex.test(userInfo.phone)) {
    validationErrors.phone = '请输入有效的手机号码'
    isValid = false
  }
  
  // 验证邮箱
  const emailRegex = /^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+$/
  if (!userInfo.email || !emailRegex.test(userInfo.email)) {
    validationErrors.email = '请输入有效的邮箱地址'
    isValid = false
  }
  
  return isValid
}

// 保存个人信息
const saveUserInfo = () => {
  if (validateUserInfo()) {
    // 这里可以调用API保存用户信息
    console.log('保存用户信息:', userInfo)
    
    // 模拟保存成功
    isEditing.value = false
    alert('个人信息修改成功！')
  }
}

// 验证密码修改表单
const validatePasswordForm = () => {
  let isValid = true
  
  // 重置验证错误
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
  
  // 验证当前密码
  if (!passwordForm.currentPassword) {
    validationErrors.currentPassword = '请输入当前密码'
    isValid = false
  }
  
  // 验证新密码
  if (!passwordForm.newPassword) {
    validationErrors.newPassword = '请输入新密码'
    isValid = false
  } else if (passwordForm.newPassword.length < 8) {
    validationErrors.newPassword = '新密码长度不能少于8位'
    isValid = false
  } else if (!/[a-zA-Z]/.test(passwordForm.newPassword) || !/\d/.test(passwordForm.newPassword)) {
    validationErrors.newPassword = '新密码必须包含字母和数字'
    isValid = false
  }
  
  // 验证确认密码
  if (!passwordForm.confirmPassword) {
    validationErrors.confirmPassword = '请确认新密码'
    isValid = false
  } else if (passwordForm.confirmPassword !== passwordForm.newPassword) {
    validationErrors.confirmPassword = '两次输入的密码不一致'
    isValid = false
  }
  
  return isValid
}

// 保存密码修改
const savePasswordChange = () => {
  if (validatePasswordForm()) {
    // 这里可以调用API修改密码
    console.log('修改密码:', passwordForm)
    
    // 模拟保存成功
    cancelEditing()
    alert('密码修改成功！请重新登录。')
  }
}

// 处理头像上传
const handleAvatarUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 验证文件格式
  const validTypes = ['image/jpeg', 'image/png', 'image/jpg']
  if (!validTypes.includes(file.type)) {
    alert('请上传JPG或PNG格式的图片')
    return
  }
  
  // 验证文件大小（5MB）
  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    alert('图片大小不能超过5MB')
    return
  }
  
  isAvatarUploading.value = true
  
  // 预览头像
  const reader = new FileReader()
  reader.onload = (e) => {
    avatarPreview.value = e.target.result
    
    // 这里可以调用API上传头像
    console.log('上传头像:', file)
    
    // 模拟上传成功
    setTimeout(() => {
      isAvatarUploading.value = false
      alert('头像上传成功！')
    }, 1000)
  }
  reader.readAsDataURL(file)
}


</script>

<template>
  <div class="page-content">
        <div class="page-header">
          <h1 class="page-title">个人信息管理</h1>
          <p class="page-description">管理您的个人基本信息、密码和头像</p>
        </div>
        
        <!-- 个人信息表单 -->
        <div class="info-card">
          <div class="info-header">
            <h2 class="info-title">基本信息</h2>
            <div class="info-actions">
              <button v-if="!isEditing" @click="startEditing" class="edit-btn">
                <span class="edit-icon">✏️</span>
                <span class="edit-text">编辑</span>
              </button>
              <div v-else class="edit-actions">
                <button @click="saveUserInfo" class="save-btn">保存</button>
                <button @click="cancelEditing" class="cancel-btn">取消</button>
              </div>
            </div>
          </div>
          
          <div class="info-content">
            <!-- 头像上传 -->
            <div class="avatar-section">
              <div class="avatar-container">
                <img :src="avatarPreview" alt="用户头像" class="user-avatar-large" />
                <div v-if="isEditing" class="avatar-upload-overlay">
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png, image/jpg" 
                    class="avatar-upload-input" 
                    @change="handleAvatarUpload"
                    :disabled="isAvatarUploading"
                  />
                  <label for="avatar-upload" class="avatar-upload-label">
                    <span v-if="!isAvatarUploading">📷 更换头像</span>
                    <span v-else>⏳ 上传中...</span>
                  </label>
                </div>
              </div>
              <p class="avatar-tip" v-if="isEditing">支持JPG、PNG格式，大小不超过5MB</p>
            </div>
            
            <!-- 个人信息表单 -->
            <div class="info-form">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">用户名</label>
                  <input 
                    type="text" 
                    v-model="userInfo.username" 
                    class="form-input" 
                    disabled
                  />
                  <p class="form-hint">用户名不可修改</p>
                </div>
                
                <div class="form-group">
                  <label class="form-label">姓名</label>
                  <input 
                    type="text" 
                    v-model="userInfo.name" 
                    class="form-input" 
                    :class="{ 'error': validationErrors.name }"
                    :disabled="!isEditing"
                  />
                  <p v-if="validationErrors.name" class="form-error">{{ validationErrors.name }}</p>
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">性别</label>
                  <select 
                    v-model="userInfo.gender" 
                    class="form-select" 
                    :disabled="!isEditing"
                  >
                    <option value="male">男</option>
                    <option value="female">女</option>
                    <option value="other">其他</option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label class="form-label">年龄</label>
                  <input 
                    type="number" 
                    v-model="userInfo.age" 
                    class="form-input" 
                    :class="{ 'error': validationErrors.age }"
                    :disabled="!isEditing"
                  />
                  <p v-if="validationErrors.age" class="form-error">{{ validationErrors.age }}</p>
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">身高 (cm)</label>
                  <input 
                    type="number" 
                    v-model="userInfo.height" 
                    class="form-input" 
                    :class="{ 'error': validationErrors.height }"
                    :disabled="!isEditing"
                  />
                  <p v-if="validationErrors.height" class="form-error">{{ validationErrors.height }}</p>
                </div>
                
                <div class="form-group">
                  <label class="form-label">体重 (kg)</label>
                  <input 
                    type="number" 
                    v-model="userInfo.weight" 
                    class="form-input" 
                    :class="{ 'error': validationErrors.weight }"
                    :disabled="!isEditing"
                  />
                  <p v-if="validationErrors.weight" class="form-error">{{ validationErrors.weight }}</p>
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">手机号码</label>
                  <input 
                    type="tel" 
                    v-model="userInfo.phone" 
                    class="form-input" 
                    :class="{ 'error': validationErrors.phone }"
                    :disabled="!isEditing"
                  />
                  <p v-if="validationErrors.phone" class="form-error">{{ validationErrors.phone }}</p>
                </div>
                
                <div class="form-group">
                  <label class="form-label">邮箱</label>
                  <input 
                    type="email" 
                    v-model="userInfo.email" 
                    class="form-input" 
                    :class="{ 'error': validationErrors.email }"
                    :disabled="!isEditing"
                  />
                  <p v-if="validationErrors.email" class="form-error">{{ validationErrors.email }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 密码修改 -->
        <div class="password-card">
          <div class="password-header">
            <h2 class="password-title">密码修改</h2>
            <button 
              @click="isPasswordChanging = !isPasswordChanging" 
              class="change-password-btn"
            >
              {{ isPasswordChanging ? '取消修改' : '修改密码' }}
            </button>
          </div>
          
          <div v-if="isPasswordChanging" class="password-content">
            <div class="password-form">
              <div class="form-group">
                <label class="form-label">当前密码</label>
                <input 
                  type="password" 
                  v-model="passwordForm.currentPassword" 
                  class="form-input" 
                  :class="{ 'error': validationErrors.currentPassword }"
                  placeholder="请输入当前密码"
                />
                <p v-if="validationErrors.currentPassword" class="form-error">{{ validationErrors.currentPassword }}</p>
              </div>
              
              <div class="form-group">
                <label class="form-label">新密码</label>
                <input 
                  type="password" 
                  v-model="passwordForm.newPassword" 
                  class="form-input" 
                  :class="{ 'error': validationErrors.newPassword }"
                  placeholder="请输入新密码（至少8位，包含字母和数字）"
                />
                <p v-if="validationErrors.newPassword" class="form-error">{{ validationErrors.newPassword }}</p>
                <p class="form-hint">密码长度不少于8位，且必须包含字母和数字</p>
              </div>
              
              <div class="form-group">
                <label class="form-label">确认新密码</label>
                <input 
                  type="password" 
                  v-model="passwordForm.confirmPassword" 
                  class="form-input" 
                  :class="{ 'error': validationErrors.confirmPassword }"
                  placeholder="请再次输入新密码"
                />
                <p v-if="validationErrors.confirmPassword" class="form-error">{{ validationErrors.confirmPassword }}</p>
              </div>
              
              <div class="password-actions">
                <button @click="savePasswordChange" class="save-password-btn">保存新密码</button>
                <button @click="isPasswordChanging = false" class="cancel-password-btn">取消</button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 账户安全提示 -->
        <div class="security-tips">
          <h3 class="tips-title">账户安全提示</h3>
          <ul class="tips-list">
            <li class="tip-item">建议定期修改密码，使用强密码（包含字母、数字和特殊符号）</li>
            <li class="tip-item">不要与他人分享您的账户信息，保护个人隐私安全</li>
            <li class="tip-item">请确保您的联系方式真实有效，以便接收重要通知</li>
            <li class="tip-item">如有任何账户安全问题，请及时联系客服</li>
          </ul>
        </div>
      </div>
    </template>
    
    <style scoped>
      /* 页面内容样式 */
      .page-content {
        padding: 24px;
        overflow-y: auto;
        background-color: #f0f2f5;
        height: 100%;
      }


.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.page-description {
  font-size: 14px;
  color: #666;
}

/* 信息卡片样式 */
.info-card,
.password-card,
.security-tips {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.info-header,
.password-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.info-title,
.password-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.info-actions {
  display: flex;
  gap: 12px;
}

.edit-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.edit-btn:hover {
  background-color: #40a9ff;
}

.edit-icon {
  font-size: 14px;
}

.edit-text {
  font-size: 14px;
}

.save-btn {
  padding: 6px 16px;
  background-color: #52c41a;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.save-btn:hover {
  background-color: #73d13d;
}

.cancel-btn {
  padding: 6px 16px;
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

/* 头像上传样式 */
.info-content {
  display: flex;
  gap: 32px;
}

.avatar-section {
  flex-shrink: 0;
}

.avatar-container {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #f0f0f0;
}

.user-avatar-large {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  cursor: pointer;
}

.avatar-container:hover .avatar-upload-overlay {
  opacity: 1;
}

.avatar-upload-input {
  display: none;
}

.avatar-upload-label {
  color: white;
  font-size: 12px;
  text-align: center;
  cursor: pointer;
}

.avatar-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  text-align: center;
}

/* 表单样式 */
.info-form {
  flex: 1;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-input,
.form-select {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.form-input.error,
.form-select.error {
  border-color: #ff4d4f;
}

.form-input:disabled,
.form-select:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.form-hint {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.form-error {
  font-size: 12px;
  color: #ff4d4f;
  margin-top: 4px;
}

/* 密码修改样式 */
.change-password-btn {
  padding: 6px 16px;
  background-color: #ff7875;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.change-password-btn:hover {
  background-color: #ff4d4f;
}

.password-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.password-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.save-password-btn {
  padding: 8px 24px;
  background-color: #52c41a;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.save-password-btn:hover {
  background-color: #73d13d;
}

.cancel-password-btn {
  padding: 8px 24px;
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-password-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

/* 安全提示样式 */
.security-tips {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
}

.tips-title {
  font-size: 16px;
  font-weight: 600;
  color: #389e0d;
  margin-bottom: 16px;
}

.tips-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  color: #52c41a;
  margin-bottom: 8px;
}

.tip-item:last-child {
  margin-bottom: 0;
}

.tip-item::before {
  content: '💡';
  font-size: 16px;
  flex-shrink: 0;
  margin-top: 2px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 80px;
  }
  
  .logo-text,
  .nav-text {
    display: none;
  }
  
  .info-content {
    flex-direction: column;
    align-items: center;
    gap: 24px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .header-left {
    display: none;
  }
}
</style>