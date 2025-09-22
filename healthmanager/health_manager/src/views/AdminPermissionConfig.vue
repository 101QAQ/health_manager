<template>
  <div class="admin-permission-config">
    
    <div class="config-container">
      <div class="permission-header">
        <h3 class="permission-title">角色列表</h3>
        <button class="btn btn-primary btn-small" @click="showAddRoleModal">添加角色</button>
      </div>
      
      <div class="role-list">
        <div 
          v-for="role in roleList"
          :key="role.roleId"
          class="role-item"
          :class="{ active: selectedRoleId === role.roleId }"
          @click="selectRole(role.roleId)"
        >
          <div class="role-info">
            <div class="role-name">{{ role.roleName }}</div>
            <div class="role-description">{{ role.description }}</div>
          </div>
          <div class="role-actions">
            <button class="action-btn edit-role-btn" @click.stop="showEditRoleModal(role)">
              编辑
            </button>
            <button 
              class="action-btn delete-role-btn" 
              @click.stop="showDeleteRoleConfirm(role.roleId)"
              :disabled="role.roleId <= 2"
            >
              删除
            </button>
          </div>
        </div>
      </div>
      
      <div class="permission-settings" v-if="selectedRole">
        <h3 class="settings-title">权限设置 - {{ selectedRole.roleName }}</h3>
        <div class="permission-modules">
          <div 
            v-for="module in permissionModules"
            :key="module.moduleKey"
            class="permission-module"
          >
            <div class="module-header">
              <label class="module-checkbox-label">
                <input 
                  type="checkbox" 
                  :checked="isModuleChecked(module.moduleKey)"
                  @change="toggleModulePermission(module.moduleKey, $event.target.checked)"
                >
                <span class="module-name">{{ module.moduleName }}</span>
              </label>
            </div>
            <div class="module-permissions">
              <label 
                v-for="permission in module.permissions"
                :key="permission.permissionKey"
                class="permission-checkbox-label"
              >
                <input 
                  type="checkbox" 
                  :checked="hasPermission(permission.permissionKey)"
                  @change="togglePermission(permission.permissionKey, $event.target.checked)"
                >
                <span class="permission-name">{{ permission.permissionName }}</span>
              </label>
            </div>
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" @click="savePermissionConfig">保存配置</button>
        </div>
      </div>
    </div>
    
    <!-- 角色模态框 -->
    <div v-if="showRoleModal" class="modal-overlay" @click.self="closeRoleModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ editingRole ? '编辑角色' : '添加角色' }}</h3>
          <button class="modal-close" @click="closeRoleModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">角色名称 <span class="required">*</span></label>
            <input 
              type="text" 
              class="form-input"
              v-model="roleForm.roleName"
              placeholder="请输入角色名称"
            >
          </div>
          <div class="form-group">
            <label class="form-label">角色描述</label>
            <textarea 
              class="form-textarea"
              v-model="roleForm.description"
              placeholder="请输入角色描述"
              rows="3"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-default" @click="closeRoleModal">取消</button>
          <button class="btn btn-primary" @click="saveRole">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 确认模态框 -->
    <div v-if="showConfirmModal" class="modal-overlay" @click.self="closeConfirmModal">
      <div class="modal-content small">
        <div class="modal-header">
          <h3>确认操作</h3>
          <button class="modal-close" @click="closeConfirmModal">&times;</button>
        </div>
        <div class="modal-body">
          <p>{{ confirmMessage }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-default" @click="closeConfirmModal">取消</button>
          <button class="btn btn-danger" @click="executeConfirmAction">确认</button>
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
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../store/user';

// 路由实例
const router = useRouter();

// 用户状态
const userStore = useUserStore();

// 权限配置
const roleList = ref([
  {
    roleId: 1,
    roleName: '超级管理员',
    description: '系统最高权限管理员'
  },
  {
    roleId: 2,
    roleName: '普通管理员',
    description: '具有基础管理权限'
  },
  {
    roleId: 3,
    roleName: '健康顾问',
    description: '提供健康咨询服务'
  },
  {
    roleId: 4,
    roleName: '医生',
    description: '提供专业医疗咨询'
  },
  {
    roleId: 5,
    roleName: '普通用户',
    description: '系统普通用户'
  }
]);

const selectedRoleId = ref(1);
const selectedRole = computed(() => {
  return roleList.value.find(role => role.roleId === selectedRoleId.value);
});

// 权限模块列表
const permissionModules = ref([
  {
    moduleKey: 'user',
    moduleName: '用户管理',
    permissions: [
      { permissionKey: 'user_view', permissionName: '查看用户' },
      { permissionKey: 'user_edit', permissionName: '编辑用户' },
      { permissionKey: 'user_delete', permissionName: '删除用户' },
      { permissionKey: 'user_export', permissionName: '导出用户数据' }
    ]
  },
  {
    moduleKey: 'knowledge',
    moduleName: '健康知识管理',
    permissions: [
      { permissionKey: 'knowledge_view', permissionName: '查看健康知识' },
      { permissionKey: 'knowledge_add', permissionName: '添加健康知识' },
      { permissionKey: 'knowledge_edit', permissionName: '编辑健康知识' },
      { permissionKey: 'knowledge_delete', permissionName: '删除健康知识' },
      { permissionKey: 'knowledge_review', permissionName: '审核健康知识' }
    ]
  },
  {
    moduleKey: 'doctor',
    moduleName: '健康顾问/医生管理',
    permissions: [
      { permissionKey: 'doctor_view', permissionName: '查看健康顾问/医生' },
      { permissionKey: 'doctor_edit', permissionName: '编辑健康顾问/医生' },
      { permissionKey: 'doctor_review', permissionName: '审核健康顾问/医生' },
      { permissionKey: 'doctor_disable', permissionName: '禁用健康顾问/医生' }
    ]
  },
  {
    moduleKey: 'config',
    moduleName: '系统配置',
    permissions: [
      { permissionKey: 'config_view', permissionName: '查看系统配置' },
      { permissionKey: 'config_edit', permissionName: '编辑系统配置' },
      { permissionKey: 'backup_manage', permissionName: '管理数据备份' }
    ]
  },
  {
    moduleKey: 'statistics',
    moduleName: '数据统计分析',
    permissions: [
      { permissionKey: 'statistics_view', permissionName: '查看统计数据' },
      { permissionKey: 'statistics_export', permissionName: '导出统计数据' }
    ]
  }
]);

// 角色权限映射
const rolePermissions = ref({
  1: ['user_view', 'user_edit', 'user_delete', 'user_export', 'knowledge_view', 'knowledge_add', 'knowledge_edit', 'knowledge_delete', 'knowledge_review', 'doctor_view', 'doctor_edit', 'doctor_review', 'doctor_disable', 'config_view', 'config_edit', 'backup_manage', 'statistics_view', 'statistics_export'],
  2: ['user_view', 'user_edit', 'knowledge_view', 'knowledge_add', 'knowledge_edit', 'knowledge_review', 'doctor_view', 'doctor_review', 'statistics_view'],
  3: ['knowledge_view', 'knowledge_add'],
  4: ['knowledge_view', 'knowledge_add'],
  5: []
});

// 角色模态框
const showRoleModal = ref(false);
const editingRole = ref(null);
const roleForm = reactive({
  roleName: '',
  description: ''
});

// 确认模态框
const showConfirmModal = ref(false);
const confirmMessage = ref('');
const confirmActionFn = ref(null);

// 成功消息
const showSuccessMessage = ref(false);
const successMessage = ref('');

// 检查登录状态
onMounted(() => {
  if (!userStore.getIsAdmin) {
    router.push('/admin/login');
  }
});

// 选择角色
function selectRole(roleId) {
  selectedRoleId.value = roleId;
}

// 检查模块权限是否全部勾选
function isModuleChecked(moduleKey) {
  const module = permissionModules.value.find(m => m.moduleKey === moduleKey);
  if (!module) return false;
  
  return module.permissions.every(permission => 
    hasPermission(permission.permissionKey)
  );
}

// 检查是否有特定权限
function hasPermission(permissionKey) {
  const permissions = rolePermissions.value[selectedRoleId.value] || [];
  return permissions.includes(permissionKey);
}

// 切换模块权限
function toggleModulePermission(moduleKey, checked) {
  const module = permissionModules.value.find(m => m.moduleKey === moduleKey);
  if (!module) return;
  
  module.permissions.forEach(permission => {
    togglePermission(permission.permissionKey, checked);
  });
}

// 切换单个权限
function togglePermission(permissionKey, checked) {
  if (!rolePermissions.value[selectedRoleId.value]) {
    rolePermissions.value[selectedRoleId.value] = [];
  }
  
  const permissions = rolePermissions.value[selectedRoleId.value];
  const index = permissions.indexOf(permissionKey);
  
  if (checked && index === -1) {
    permissions.push(permissionKey);
  } else if (!checked && index !== -1) {
    permissions.splice(index, 1);
  }
}

// 保存权限配置
function savePermissionConfig() {
  // 实际项目中需要调用API保存配置
  showSuccess('权限配置保存成功');
}

// 显示添加角色模态框
function showAddRoleModal() {
  editingRole.value = null;
  roleForm.roleName = '';
  roleForm.description = '';
  showRoleModal.value = true;
}

// 显示编辑角色模态框
function showEditRoleModal(role) {
  editingRole.value = role;
  roleForm.roleName = role.roleName;
  roleForm.description = role.description;
  showRoleModal.value = true;
}

// 关闭角色模态框
function closeRoleModal() {
  showRoleModal.value = false;
}

// 保存角色
function saveRole() {
  if (!roleForm.roleName.trim()) {
    showSuccess('角色名称不能为空');
    return;
  }
  
  if (editingRole.value) {
    // 编辑现有角色
    const index = roleList.value.findIndex(r => r.roleId === editingRole.value.roleId);
    if (index !== -1) {
      roleList.value[index] = {
        ...roleList.value[index],
        roleName: roleForm.roleName,
        description: roleForm.description
      };
      showSuccess('角色编辑成功');
    }
  } else {
    // 添加新角色
    const newRole = {
      roleId: Math.max(...roleList.value.map(r => r.roleId)) + 1,
      roleName: roleForm.roleName,
      description: roleForm.description
    };
    roleList.value.push(newRole);
    rolePermissions.value[newRole.roleId] = [];
    showSuccess('角色添加成功');
  }
  
  closeRoleModal();
}

// 显示删除角色确认
function showDeleteRoleConfirm(roleId) {
  confirmMessage.value = '确定要删除该角色吗？删除后将无法恢复。';
  confirmActionFn.value = () => deleteRole(roleId);
  showConfirmModal.value = true;
}

// 删除角色
function deleteRole(roleId) {
  const index = roleList.value.findIndex(r => r.roleId === roleId);
  if (index !== -1) {
    roleList.value.splice(index, 1);
    delete rolePermissions.value[roleId];
    
    // 如果删除的是当前选中的角色，切换到第一个角色
    if (selectedRoleId.value === roleId && roleList.value.length > 0) {
      selectedRoleId.value = roleList.value[0].roleId;
    }
    
    showSuccess('角色删除成功');
  }
  
  closeConfirmModal();
}

// 关闭确认模态框
function closeConfirmModal() {
  showConfirmModal.value = false;
}

// 执行确认操作
function executeConfirmAction() {
  if (confirmActionFn.value) {
    confirmActionFn.value();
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
.admin-permission-config {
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

.permission-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.permission-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin: 0;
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

.btn-danger {
  background: #f56c6c;
  color: white;
}

.btn-danger:hover {
  background: #f78989;
}

.btn-small {
  padding: 6px 12px;
  font-size: 12px;
}

.role-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}

.role-item {
  padding: 16px;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.role-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.role-item.active {
  border-color: #409eff;
  background: #ecf5ff;
}

.role-info {
  margin-bottom: 12px;
}

.role-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.role-description {
  font-size: 14px;
  color: #606266;
}

.role-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 4px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.edit-role-btn {
  background: #f5f7fa;
  color: #606266;
}

.edit-role-btn:hover {
  background: #e4e7ed;
}

.delete-role-btn {
  background: #fef0f0;
  color: #f56c6c;
}

.delete-role-btn:hover:not(:disabled) {
  background: #fde2e2;
}

.delete-role-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.permission-settings {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #eaeaea;
}

.settings-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 20px;
}

.permission-modules {
  max-width: 600px;
}

.permission-module {
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid #eaeaea;
  border-radius: 8px;
}

.module-header {
  margin-bottom: 12px;
}

.module-checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #333;
  cursor: pointer;
}

.module-name {
  font-size: 16px;
}

.module-permissions {
  padding-left: 24px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
}

.permission-checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #606266;
  cursor: pointer;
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

.form-group {
  margin-bottom: 16px;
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

.form-input, .form-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #409eff;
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
  .role-list {
    grid-template-columns: 1fr;
  }
  
  .module-permissions {
    grid-template-columns: 1fr;
  }
}
</style>