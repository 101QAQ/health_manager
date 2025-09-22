<template>
  <div class="admin-basic-config">
    <div class="config-container">
      <div class="config-form">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">系统名称 <span class="required">*</span></label>
            <input 
              type="text" 
              class="form-input" 
              v-model="basicConfig.systemName"
              placeholder="请输入系统名称"
            >
          </div>
          <div class="form-group">
            <label class="form-label">版权信息</label>
            <input 
              type="text" 
              class="form-input"
              v-model="basicConfig.copyright"
              placeholder="请输入版权信息"
            >
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">联系方式</label>
            <input 
              type="text" 
              class="form-input"
              v-model="basicConfig.contactInfo"
              placeholder="请输入联系方式"
            >
          </div>
          <div class="form-group">
            <label class="form-label">系统Logo</label>
            <div class="logo-upload">
              <div class="logo-preview" v-if="basicConfig.logoUrl">
                <img :src="basicConfig.logoUrl" alt="系统Logo" class="logo-image">
              </div>
              <div class="logo-upload-placeholder" v-else>
                <span class="upload-icon">📤</span>
                <span class="upload-text">点击上传Logo</span>
              </div>
              <input 
                type="file" 
                class="logo-upload-input"
                accept="image/*"
                @change="handleLogoUpload"
              >
              <span class="upload-hint">支持JPG、PNG格式，建议尺寸200x80像素</span>
            </div>
          </div>
        </div>

        <h3 class="sub-section-title">注册规则</h3>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label checkbox-label">
              <input 
                type="checkbox" 
                v-model="basicConfig.enableSmsVerification"
              >
              <span class="checkbox-text">开启手机验证码验证</span>
            </label>
          </div>
          <div class="form-group">
            <label class="form-label checkbox-label">
              <input 
                type="checkbox" 
                v-model="basicConfig.enableThirdPartyLogin"
              >
              <span class="checkbox-text">允许第三方登录</span>
            </label>
          </div>
        </div>

        <h3 class="sub-section-title">登录规则</h3>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">密码错误次数限制</label>
            <input 
              type="number" 
              class="form-input"
              v-model.number="basicConfig.passwordErrorLimit"
              min="1"
              max="20"
              placeholder="请输入密码错误次数限制"
            >
          </div>
          <div class="form-group">
            <label class="form-label">账号锁定时间(分钟)</label>
            <input 
              type="number" 
              class="form-input"
              v-model.number="basicConfig.accountLockTime"
              min="1"
              max="1440"
              placeholder="请输入账号锁定时间"
            >
          </div>
        </div>

        <div class="form-actions">
          <button class="btn btn-primary" @click="saveBasicConfig">保存配置</button>
          <button class="btn btn-default" @click="resetBasicConfig">重置</button>
        </div>
      </div>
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

// 基础配置
const basicConfig = reactive({
  systemName: '健康管理系统',
  copyright: '© 2023 健康管理系统 版权所有',
  contactInfo: 'contact@healthmanager.com',
  logoUrl: '',
  enableSmsVerification: true,
  enableThirdPartyLogin: false,
  passwordErrorLimit: 5,
  accountLockTime: 30
});

// 原始基础配置（用于重置）
const originalBasicConfig = JSON.parse(JSON.stringify(basicConfig));

// 成功消息
const showSuccessMessage = ref(false);
const successMessage = ref('');

// 检查登录状态
onMounted(() => {
  if (!userStore.getIsAdmin) {
    router.push('/admin/login');
  }
});

// 处理Logo上传
function handleLogoUpload(event) {
  const file = event.target.files[0];
  if (file) {
    // 这里只是模拟上传，实际项目中需要调用上传API
    const reader = new FileReader();
    reader.onload = (e) => {
      basicConfig.logoUrl = e.target.result;
    };
    reader.readAsDataURL(file);
    showSuccess('Logo上传成功');
  }
}

// 保存基础配置
function saveBasicConfig() {
  // 实际项目中需要调用API保存配置
  showSuccess('基础配置保存成功');
  // 更新原始配置
  Object.assign(originalBasicConfig, JSON.parse(JSON.stringify(basicConfig)));
}

// 重置基础配置
function resetBasicConfig() {
  Object.assign(basicConfig, JSON.parse(JSON.stringify(originalBasicConfig)));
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
.admin-basic-config {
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

.config-form {
  max-width: 800px;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.form-group {
  flex: 1;
  min-width: 250px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.required {
  color: #f56c6c;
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

.sub-section-title {
  font-size: 16px;
  font-weight: 500;
  margin: 24px 0 16px;
  color: #333;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-text {
  font-weight: normal;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  gap: 16px;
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

.btn-default {
  background: #f5f7fa;
  color: #606266;
  border: 1px solid #dcdfe6;
}

.btn-default:hover {
  background: #e4e7ed;
}

.logo-upload {
  position: relative;
}

.logo-preview {
  width: 100%;
  height: 100px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
}

.logo-image {
  max-width: 100%;
  max-height: 100%;
}

.logo-upload-placeholder {
  width: 100%;
  height: 100px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.logo-upload-placeholder:hover {
  border-color: #409eff;
  color: #409eff;
}

.logo-upload-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100px;
  opacity: 0;
  cursor: pointer;
}

.upload-hint {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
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