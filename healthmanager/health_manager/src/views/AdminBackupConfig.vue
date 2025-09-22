<template>
  <div class="admin-backup-config">  
    <div class="config-container">
      <div class="config-section">
        <h2 class="section-title">自动备份配置</h2>
        
        <div class="form-row">
          <div class="form-group">
            <label class="form-label checkbox-label">
              <input 
                type="checkbox" 
                v-model="backupConfig.enableAutoBackup"
              >
              <span class="checkbox-text">启用自动备份</span>
            </label>
          </div>
        </div>
        
        <div class="auto-backup-options" v-if="backupConfig.enableAutoBackup">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">备份频率</label>
              <select class="form-select" v-model="backupConfig.backupFrequency">
                <option value="daily">每日</option>
                <option value="weekly">每周</option>
                <option value="monthly">每月</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">备份时间</label>
              <input 
                type="time" 
                class="form-input"
                v-model="backupConfig.backupTime"
              >
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">保留备份数量</label>
              <input 
                type="number" 
                class="form-input"
                v-model.number="backupConfig.keepBackupCount"
                min="1"
                max="100"
                placeholder="请输入保留备份数量"
              >
            </div>
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group full-width">
            <button class="btn btn-primary" @click="performManualBackup">立即执行手动备份</button>
          </div>
        </div>
      </div>
      
      <div class="config-section">
        <h2 class="section-title">备份历史</h2>
        
        <div class="backup-history">
          <div class="history-header">
            <div class="history-column">备份名称</div>
            <div class="history-column">备份时间</div>
            <div class="history-column">文件大小</div>
            <div class="history-column">备份类型</div>
            <div class="history-column">操作</div>
          </div>
          
          <div 
            v-for="backup in backupHistory"
            :key="backup.backupId"
            class="history-item"
          >
            <div class="history-column">{{ backup.backupName }}</div>
            <div class="history-column">{{ formatDate(backup.backupTime) }}</div>
            <div class="history-column">{{ formatFileSize(backup.fileSize) }}</div>
            <div class="history-column">
              <span class="backup-type" :class="backup.backupType">
                {{ backup.backupType === 'auto' ? '自动备份' : '手动备份' }}
              </span>
            </div>
            <div class="history-column">
              <button 
                class="btn btn-primary btn-small" 
                @click="restoreFromBackup(backup.backupId)"
              >
                恢复
              </button>
              <button 
                class="btn btn-danger btn-small" 
                @click="deleteBackup(backup.backupId)"
                :disabled="isLastBackup(backup.backupId)"
              >
                删除
              </button>
            </div>
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group full-width">
            <button class="btn btn-default" @click="importBackup">导入备份文件</button>
            <input 
              type="file" 
              class="file-upload-input"
              accept=".bak,.zip,.tar.gz"
              @change="handleImportBackup"
            >
          </div>
        </div>
      </div>
      
      <div class="form-actions">
        <button class="btn btn-primary" @click="saveBackupConfig">保存配置</button>
        <button class="btn btn-default" @click="resetBackupConfig">重置</button>
      </div>
    </div>
    
    <!-- 确认恢复模态框 -->
    <div v-if="showRestoreConfirm" class="modal-overlay" @click.self="closeRestoreConfirm">
      <div class="modal-content small">
        <div class="modal-header">
          <h3>确认恢复</h3>
          <button class="modal-close" @click="closeRestoreConfirm">&times;</button>
        </div>
        <div class="modal-body">
          <p>警告：恢复操作将会覆盖当前系统数据，请确保已做好当前数据的备份。</p>
          <p>确定要从备份中恢复数据吗？</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-default" @click="closeRestoreConfirm">取消</button>
          <button class="btn btn-danger" @click="confirmRestore">确认恢复</button>
        </div>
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

// 备份配置
const backupConfig = reactive({
  backupFrequency: 'weekly',
  backupTime: '02:00',
  enableAutoBackup: true,
  keepBackupCount: 10
});

// 原始备份配置（用于重置）
const originalBackupConfig = JSON.parse(JSON.stringify(backupConfig));

// 备份历史
const backupHistory = ref([
  {
    backupId: '1',
    backupName: 'system_backup_20231201',
    backupTime: new Date('2023-12-01T02:00:00'),
    fileSize: 1024 * 1024 * 50,
    backupType: 'auto'
  },
  {
    backupId: '2',
    backupName: 'system_backup_20231124',
    backupTime: new Date('2023-11-24T02:00:00'),
    fileSize: 1024 * 1024 * 48,
    backupType: 'auto'
  },
  {
    backupId: '3',
    backupName: 'manual_backup_20231120',
    backupTime: new Date('2023-11-20T14:30:00'),
    fileSize: 1024 * 1024 * 45,
    backupType: 'manual'
  }
]);

// 恢复确认
const showRestoreConfirm = ref(false);
const selectedBackupId = ref(null);

// 成功消息
const showSuccessMessage = ref(false);
const successMessage = ref('');

// 检查登录状态
onMounted(() => {
  if (!userStore.getIsAdmin) {
    router.push('/admin/login');
  }
});

// 格式化日期
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// 格式化文件大小
function formatFileSize(bytes) {
  if (bytes < 1024) {
    return bytes + ' B';
  } else if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(2) + ' KB';
  } else if (bytes < 1024 * 1024 * 1024) {
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  } else {
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  }
}

// 执行手动备份
function performManualBackup() {
  // 实际项目中需要调用API执行备份
  const newBackup = {
    backupId: String(Math.max(...backupHistory.value.map(b => parseInt(b.backupId))) + 1),
    backupName: 'manual_backup_' + new Date().toISOString().slice(0, 10).replace(/-/g, ''),
    backupTime: new Date(),
    fileSize: 1024 * 1024 * (40 + Math.random() * 20),
    backupType: 'manual'
  };
  
  backupHistory.value.unshift(newBackup);
  
  // 保留指定数量的备份
  if (backupHistory.value.length > backupConfig.keepBackupCount) {
    backupHistory.value = backupHistory.value.slice(0, backupConfig.keepBackupCount);
  }
  
  showSuccess('手动备份执行成功');
}

// 保存备份配置
function saveBackupConfig() {
  // 实际项目中需要调用API保存配置
  showSuccess('备份配置保存成功');
  // 更新原始配置
  Object.assign(originalBackupConfig, JSON.parse(JSON.stringify(backupConfig)));
}

// 重置备份配置
function resetBackupConfig() {
  Object.assign(backupConfig, JSON.parse(JSON.stringify(originalBackupConfig)));
}

// 恢复备份
function restoreFromBackup(backupId) {
  selectedBackupId.value = backupId;
  showRestoreConfirm.value = true;
}

// 关闭恢复确认
function closeRestoreConfirm() {
  showRestoreConfirm.value = false;
  selectedBackupId.value = null;
}

// 确认恢复
function confirmRestore() {
  // 实际项目中需要调用API执行恢复
  showSuccess('数据恢复成功');
  closeRestoreConfirm();
}

// 删除备份
function deleteBackup(backupId) {
  const index = backupHistory.value.findIndex(b => b.backupId === backupId);
  if (index !== -1) {
    backupHistory.value.splice(index, 1);
    showSuccess('备份删除成功');
  }
}

// 检查是否是最后一个备份
function isLastBackup(backupId) {
  return backupHistory.value.length <= 1;
}

// 导入备份
function importBackup() {
  document.querySelector('.file-upload-input').click();
}

// 处理导入备份
function handleImportBackup(event) {
  const file = event.target.files[0];
  if (file) {
    // 实际项目中需要调用API导入备份
    const newBackup = {
      backupId: String(Math.max(...backupHistory.value.map(b => parseInt(b.backupId)), 0) + 1),
      backupName: 'imported_backup_' + new Date().toISOString().slice(0, 10).replace(/-/g, ''),
      backupTime: new Date(),
      fileSize: file.size,
      backupType: 'manual'
    };
    
    backupHistory.value.unshift(newBackup);
    
    // 保留指定数量的备份
    if (backupHistory.value.length > backupConfig.keepBackupCount) {
      backupHistory.value = backupHistory.value.slice(0, backupConfig.keepBackupCount);
    }
    
    showSuccess('备份文件导入成功');
    
    // 清空input，允许重复选择同一个文件
    event.target.value = '';
  }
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
.admin-backup-config {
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

.form-input, .form-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-input:focus, .form-select:focus {
  outline: none;
  border-color: #409eff;
}

.auto-backup-options {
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

.btn-danger {
  background: #f56c6c;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #f78989;
}

.btn-danger:disabled {
  background: #c0c4cc;
  cursor: not-allowed;
}

.btn-small {
  padding: 6px 12px;
  font-size: 12px;
  margin-right: 8px;
}

.backup-history {
  border: 1px solid #eaeaea;
  border-radius: 8px;
  overflow: hidden;
}

.history-header {
  display: grid;
  grid-template-columns: 2fr 2fr 1fr 1fr 1fr;
  padding: 12px 16px;
  background: #f5f7fa;
  font-weight: 500;
  color: #333;
  border-bottom: 1px solid #eaeaea;
}

.history-item {
  display: grid;
  grid-template-columns: 2fr 2fr 1fr 1fr 1fr;
  padding: 12px 16px;
  border-bottom: 1px solid #eaeaea;
  transition: background-color 0.3s;
}

.history-item:hover {
  background: #f9f9f9;
}

.history-item:last-child {
  border-bottom: none;
}

.history-column {
  display: flex;
  align-items: center;
  word-break: break-all;
}

.backup-type {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.backup-type.auto {
  background: #f0f9ff;
  color: #409eff;
}

.backup-type.manual {
  background: #f6ffed;
  color: #67c23a;
}

.file-upload-input {
  display: none;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  gap: 16px;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-content.small {
  max-width: 400px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eaeaea;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #909399;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close:hover {
  color: #606266;
}

.modal-body {
  padding: 20px;
}

.modal-body p {
  margin-bottom: 12px;
  color: #606266;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #eaeaea;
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
  
  .history-header, .history-item {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  
  .history-column {
    justify-content: space-between;
  }
  
  .history-column::before {
    content: attr(data-label);
    font-weight: 500;
    color: #333;
  }
}
</style>