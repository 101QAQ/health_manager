<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

// 当前页面ID，用于高亮显示当前导航项
const currentPageId = 'users';

// 检查登录状态和权限
if (!userStore.getIsLoggedIn || userStore.getUserInfo?.role !== 'admin') {
  router.push('/admin/login')
}

// 搜索条件
const searchParams = reactive({
  keyword: '',
  status: 'all',
  dateRange: {
    start: '',
    end: ''
  }
})

// 用户列表数据
const users = ref([])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)
const loadingDetail = ref(false)

// 当前选中的用户
const selectedUser = ref(null)

// 批量操作选中的用户ID
const selectedUserIds = ref([])

// 模态框状态
const modalState = reactive({
  userDetail: false,
  editUser: false,
  confirmAction: false,
  bulkAction: false
})

// 确认操作类型
const confirmActionType = ref('') // 'disable', 'enable', 'delete'

// 初始化用户列表
const initUserList = () => {
  loading.value = true
  
  // 模拟API请求延迟
  setTimeout(() => {
    // 模拟用户数据
    users.value = generateMockUsers()
    pagination.total = users.value.length
    loading.value = false
  }, 800)
}

// 生成模拟用户数据
const generateMockUsers = () => {
  const statuses = ['active', 'disabled', 'frozen']
  const mockUsers = []
  
  for (let i = 1; i <= 50; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const registerDate = new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000)
    
    mockUsers.push({
      id: `user_${i}`,
      username: `user${i}`,
      name: `用户${i}`,
      phone: `1380013800${i % 10}`,
      email: `user${i}@example.com`,
      status: status,
      registerDate: registerDate.toLocaleDateString('zh-CN'),
      lastLoginDate: status === 'active' ? new Date(Date.now() - Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000).toLocaleDateString('zh-CN') : '--',
      healthDataCount: Math.floor(Math.random() * 300),
      planCount: Math.floor(Math.random() * 10),
      reportCount: Math.floor(Math.random() * 20)
    })
  }
  
  return mockUsers
}

// 过滤后的用户列表
const filteredUsers = computed(() => {
  let result = [...users.value]
  
  // 关键词搜索
  if (searchParams.keyword) {
    const keyword = searchParams.keyword.toLowerCase()
    result = result.filter(user => 
      user.username.toLowerCase().includes(keyword) ||
      user.name.toLowerCase().includes(keyword) ||
      user.phone.includes(keyword) ||
      user.email.toLowerCase().includes(keyword)
    )
  }
  
  // 状态过滤
  if (searchParams.status !== 'all') {
    result = result.filter(user => user.status === searchParams.status)
  }
  
  // 日期范围过滤
  if (searchParams.dateRange.start && searchParams.dateRange.end) {
    const startDate = new Date(searchParams.dateRange.start)
    const endDate = new Date(searchParams.dateRange.end)
    endDate.setHours(23, 59, 59, 999) // 设置为当天结束时间
    
    result = result.filter(user => {
      const registerDate = new Date(user.registerDate)
      return registerDate >= startDate && registerDate <= endDate
    })
  }
  
  // 更新总数
  pagination.total = result.length
  
  // 分页
  const startIndex = (pagination.currentPage - 1) * pagination.pageSize
  const endIndex = startIndex + pagination.pageSize
  return result.slice(startIndex, endIndex)
})

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  // 在实际应用中，这里应该调用API重新获取数据
  // 这里使用模拟数据，所以不需要重新获取
}

// 重置搜索条件
const resetSearch = () => {
  searchParams.keyword = ''
  searchParams.status = 'all'
  searchParams.dateRange.start = ''
  searchParams.dateRange.end = ''
  pagination.currentPage = 1
  handleSearch()
}

// 查看用户详情
const viewUserDetail = (user) => {
  loadingDetail.value = true
  
  // 模拟API请求延迟
  setTimeout(() => {
    selectedUser.value = { ...user }
    modalState.userDetail = true
    loadingDetail.value = false
  }, 500)
}

// 编辑用户
const editUser = (user) => {
  selectedUser.value = { ...user }
  modalState.editUser = true
}

// 保存用户编辑
const saveUserEdit = () => {
  // 在实际应用中，这里应该调用API保存数据
  
  // 模拟保存成功
  const index = users.value.findIndex(u => u.id === selectedUser.value.id)
  if (index !== -1) {
    users.value[index] = { ...selectedUser.value }
  }
  
  modalState.editUser = false
  alert('用户信息更新成功')
}

// 处理用户状态变更
const handleStatusChange = (userId, newStatus) => {
  // 在实际应用中，这里应该调用API更新用户状态
  
  const user = users.value.find(u => u.id === userId)
  if (user) {
    user.status = newStatus
  }
}

// 确认批量操作
const confirmBulkAction = (actionType) => {
  if (selectedUserIds.value.length === 0) {
    alert('请先选择要操作的用户')
    return
  }
  
  confirmActionType.value = actionType
  modalState.confirmAction = true
}

// 执行批量操作
const executeBulkAction = () => {
  // 在实际应用中，这里应该调用API执行批量操作
  
  selectedUserIds.value.forEach(userId => {
    const user = users.value.find(u => u.id === userId)
    if (user) {
      if (confirmActionType.value === 'disable') {
        user.status = 'disabled'
      } else if (confirmActionType.value === 'enable') {
        user.status = 'active'
      } else if (confirmActionType.value === 'delete') {
        // 在实际应用中，删除操作应该更加谨慎
        // 这里仅做演示，实际不应该从列表中直接删除
        users.value = users.value.filter(u => u.id !== userId)
      }
    }
  })
  
  // 清空选中状态
  selectedUserIds.value = []
  modalState.confirmAction = false
  
  // 更新分页
  pagination.total = users.value.length
  
  // 提示成功
  let actionName = ''
  if (confirmActionType.value === 'disable') actionName = '禁用'
  else if (confirmActionType.value === 'enable') actionName = '启用'
  else if (confirmActionType.value === 'delete') actionName = '删除'
  
  alert(`成功${actionName}了 ${selectedUserIds.value.length} 个用户`)
}

// 切换用户选中状态
const toggleUserSelection = (userId, checked) => {
  if (checked) {
    selectedUserIds.value.push(userId)
  } else {
    selectedUserIds.value = selectedUserIds.value.filter(id => id !== userId)
  }
}

// 全选/取消全选
const toggleSelectAll = (checked) => {
  if (checked) {
    selectedUserIds.value = filteredUsers.value.map(user => user.id)
  } else {
    selectedUserIds.value = []
  }
}

// 检查是否全选
const isAllSelected = computed(() => {
  return filteredUsers.value.length > 0 && 
    selectedUserIds.value.length === filteredUsers.value.length
})

// 检查单个用户是否被选中
const isUserSelected = (userId) => {
  return selectedUserIds.value.includes(userId)
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'active': '正常',
    'disabled': '禁用',
    'frozen': '冻结'
  }
  return statusMap[status] || status
}

// 获取状态样式
const getStatusClass = (status) => {
  const classMap = {
    'active': 'status-active',
    'disabled': 'status-disabled',
    'frozen': 'status-frozen'
  }
  return classMap[status] || ''
}

// 分页处理
const handlePageChange = (page) => {
  // 如果page是'...'，不执行任何操作
  if (page === '...') return
  
  const totalPages = Math.ceil(pagination.total / pagination.pageSize)
  // 确保页码在有效范围内
  if (page >= 1 && page <= totalPages) {
    pagination.currentPage = page
  }
}

const handlePageSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
}

// 初始化
onMounted(() => {
  initUserList()
})

// 处理登出
const handleLogout = () => {
  userStore.logout();
  router.push('/admin/login');
}

// 分页逻辑 - 获取页码列表
const getPageNumbers = () => {
  const totalPages = Math.ceil(pagination.total / pagination.pageSize)
  const maxDisplay = 5
  const pageNumbers = []
  
  // 确保总页数至少为1
  const validTotalPages = Math.max(totalPages, 1)
  // 确保当前页码在有效范围内
  pagination.currentPage = Math.max(1, Math.min(pagination.currentPage, validTotalPages))
  
  if (validTotalPages <= maxDisplay) {
    for (let i = 1; i <= validTotalPages; i++) {
      pageNumbers.push(i)
    }
  } else {
    if (pagination.currentPage <= 3) {
      for (let i = 1; i <= 4; i++) {
        pageNumbers.push(i)
      }
      pageNumbers.push('...')
      pageNumbers.push(validTotalPages)
    } else if (pagination.currentPage >= validTotalPages - 2) {
      pageNumbers.push(1)
      pageNumbers.push('...')
      for (let i = validTotalPages - 3; i <= validTotalPages; i++) {
        pageNumbers.push(i)
      }
    } else {
      pageNumbers.push(1)
      pageNumbers.push('...')
      for (let i = pagination.currentPage - 1; i <= pagination.currentPage + 1; i++) {
        pageNumbers.push(i)
      }
      pageNumbers.push('...')
      pageNumbers.push(validTotalPages)
    }
  }
  return pageNumbers
}
</script>

<template>
    <div class="page-content">
        <!-- 搜索和筛选区域 -->
        <div class="search-filter-section">
          <div class="search-box">
            <input
              v-model="searchParams.keyword"
              type="text"
              class="search-input"
              placeholder="搜索用户名/姓名/手机号/邮箱"
            />
            <button class="search-btn" @click="handleSearch">
              搜索
            </button>
            <button class="reset-btn" @click="resetSearch">
              重置
            </button>
          </div>
          
          <div class="filter-options">
            <select v-model="searchParams.status" class="filter-select">
              <option value="all">全部状态</option>
              <option value="active">正常</option>
              <option value="disabled">禁用</option>
              <option value="frozen">冻结</option>
            </select>
            
            <div class="date-range">
              <input
                v-model="searchParams.dateRange.start"
                type="date"
                class="date-input"
                placeholder="开始日期"
              />
              <span class="date-separator">至</span>
              <input
                v-model="searchParams.dateRange.end"
                type="date"
                class="date-input"
                placeholder="结束日期"
              />
            </div>
          </div>
        </div>
        
        <!-- 批量操作区域 -->
        <div class="batch-actions" v-if="selectedUserIds.length > 0">
          <div class="selected-info">
            已选择 {{ selectedUserIds.length }} 个用户
          </div>
          <div class="action-buttons">
            <button class="batch-btn enable-btn" @click="confirmBulkAction('enable')">
              批量启用
            </button>
            <button class="batch-btn disable-btn" @click="confirmBulkAction('disable')">
              批量禁用
            </button>
            <button class="batch-btn delete-btn" @click="confirmBulkAction('delete')">
              批量删除
            </button>
            <button class="batch-btn cancel-btn" @click="selectedUserIds = []">
              取消选择
            </button>
          </div>
        </div>
        
        <!-- 用户列表 -->
        <div class="user-list-container">
          <div class="table-wrapper">
            <table class="user-table">
              <thead>
                <tr>
                  <th class="checkbox-col">
                    <input
                      type="checkbox"
                      :checked="isAllSelected"
                      @change="toggleSelectAll($event.target.checked)"
                    />
                  </th>
                  <th>用户ID</th>
                  <th>用户名</th>
                  <th>姓名</th>
                  <th>手机号</th>
                  <th>邮箱</th>
                  <th>状态</th>
                  <th>注册日期</th>
                  <th>最后登录</th>
                  <th>健康数据</th>
                  <th>健康计划</th>
                  <th>健康报告</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="13" class="loading-cell">
                    <div class="loading-spinner"></div>
                    <span>加载中...</span>
                  </td>
                </tr>
                <tr v-else-if="filteredUsers.length === 0">
                  <td colspan="13" class="empty-cell">
                    <div class="empty-icon">📋</div>
                    <div class="empty-text">暂无用户数据</div>
                    <div class="empty-subtext">请尝试调整搜索条件</div>
                  </td>
                </tr>
                <tr v-for="user in filteredUsers" :key="user.id">
                  <td class="checkbox-col">
                    <input
                      type="checkbox"
                      :checked="isUserSelected(user.id)"
                      @change="toggleUserSelection(user.id, $event.target.checked)"
                    />
                  </td>
                  <td class="user-id">{{ user.id }}</td>
                  <td class="username">{{ user.username }}</td>
                  <td class="name">{{ user.name }}</td>
                  <td class="phone">{{ user.phone }}</td>
                  <td class="email">{{ user.email }}</td>
                  <td>
                    <span class="status-badge" :class="getStatusClass(user.status)">
                      {{ getStatusText(user.status) }}
                    </span>
                  </td>
                  <td class="date">{{ user.registerDate }}</td>
                  <td class="date">{{ user.lastLoginDate }}</td>
                  <td class="number">{{ user.healthDataCount }}</td>
                  <td class="number">{{ user.planCount }}</td>
                  <td class="number">{{ user.reportCount }}</td>
                  <td class="action-col">
                    <button class="action-btn view-btn" @click="viewUserDetail(user)">
                      查看
                    </button>
                    <button class="action-btn edit-btn" @click="editUser(user)">
                      编辑
                    </button>
                    <button 
                      class="action-btn status-btn"
                      :class="user.status === 'active' ? 'disable-btn' : 'enable-btn'"
                      @click="handleStatusChange(user.id, user.status === 'active' ? 'disabled' : 'active')"
                    >
                      {{ user.status === 'active' ? '禁用' : '启用' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 分页 -->
          <div class="pagination" v-if="!loading && filteredUsers.length > 0">
            <div class="pagination-info">
              共 {{ pagination.total }} 条记录，当前显示第 {{ (pagination.currentPage - 1) * pagination.pageSize + 1 }}-{{ Math.min(pagination.currentPage * pagination.pageSize, pagination.total) }} 条
            </div>
            <div class="pagination-controls">
              <button 
                class="page-btn"
                @click="handlePageChange(pagination.currentPage - 1)"
                :disabled="pagination.currentPage === 1"
              >
                上一页
              </button>
              <div class="page-numbers">
                <button 
                  v-for="page in getPageNumbers()"
                  :key="page"
                  class="page-btn"
                  :class="{ active: page === pagination.currentPage }"
                  @click="handlePageChange(page)"
                >
                  {{ page }}
                </button>
              </div>
              <button 
                class="page-btn"
                @click="handlePageChange(pagination.currentPage + 1)"
                :disabled="pagination.currentPage * pagination.pageSize >= pagination.total"
              >
                下一页
              </button>
              <select v-model="pagination.pageSize" class="page-size-select" @change="handlePageSizeChange(pagination.pageSize)">
                <option value="10">10条/页</option>
                <option value="20">20条/页</option>
                <option value="50">50条/页</option>
                <option value="100">100条/页</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    
    <!-- 用户详情模态框 -->
    <div v-if="modalState.userDetail" class="modal-overlay" @click="modalState.userDetail = false">
      <div class="modal-content user-detail-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">用户详情</h2>
          <button class="close-btn" @click="modalState.userDetail = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="loadingDetail" class="loading-detail">
            <div class="loading-spinner"></div>
            <span>加载中...</span>
          </div>
          <div v-else-if="selectedUser" class="user-detail-content">
            <div class="detail-row">
              <div class="detail-label">用户ID:</div>
              <div class="detail-value">{{ selectedUser.id }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">用户名:</div>
              <div class="detail-value">{{ selectedUser.username }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">姓名:</div>
              <div class="detail-value">{{ selectedUser.name }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">手机号:</div>
              <div class="detail-value">{{ selectedUser.phone }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">邮箱:</div>
              <div class="detail-value">{{ selectedUser.email }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">状态:</div>
              <div class="detail-value">
                <span class="status-badge" :class="getStatusClass(selectedUser.status)">
                  {{ getStatusText(selectedUser.status) }}
                </span>
              </div>
            </div>
            <div class="detail-row">
              <div class="detail-label">注册日期:</div>
              <div class="detail-value">{{ selectedUser.registerDate }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">最后登录:</div>
              <div class="detail-value">{{ selectedUser.lastLoginDate }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">健康数据总数:</div>
              <div class="detail-value">{{ selectedUser.healthDataCount }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">健康计划数量:</div>
              <div class="detail-value">{{ selectedUser.planCount }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">健康报告数量:</div>
              <div class="detail-value">{{ selectedUser.reportCount }}</div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.userDetail = false">关闭</button>
        </div>
      </div>
    </div>
    
    <!-- 编辑用户模态框 -->
    <div v-if="modalState.editUser" class="modal-overlay" @click="modalState.editUser = false">
      <div class="modal-content edit-user-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">编辑用户</h2>
          <button class="close-btn" @click="modalState.editUser = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedUser" class="edit-form">
            <div class="form-group">
              <label class="form-label">用户ID:</label>
              <input type="text" class="form-input disabled" :value="selectedUser.id" disabled />
            </div>
            <div class="form-group">
              <label class="form-label">用户名:</label>
              <input type="text" class="form-input disabled" :value="selectedUser.username" disabled />
            </div>
            <div class="form-group">
              <label class="form-label">姓名:</label>
              <input v-model="selectedUser.name" type="text" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">手机号:</label>
              <input v-model="selectedUser.phone" type="tel" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">邮箱:</label>
              <input v-model="selectedUser.email" type="email" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label">状态:</label>
              <select v-model="selectedUser.status" class="form-select">
                <option value="active">正常</option>
                <option value="disabled">禁用</option>
                <option value="frozen">冻结</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.editUser = false">取消</button>
          <button class="btn save-btn" @click="saveUserEdit">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 确认操作模态框 -->
    <div v-if="modalState.confirmAction" class="modal-overlay" @click="modalState.confirmAction = false">
      <div class="modal-content confirm-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">确认操作</h2>
          <button class="close-btn" @click="modalState.confirmAction = false">×</button>
        </div>
        <div class="modal-body">
          <div class="confirm-content">
            <div class="confirm-icon">
              {{ confirmActionType === 'delete' ? '⚠️' : '📝' }}
            </div>
            <div class="confirm-text">
              <div class="confirm-message">
                {{ confirmActionType === 'delete' ? '确定要删除选中的用户吗？此操作不可撤销。' : confirmActionType === 'disable' ? '确定要禁用选中的用户吗？' : '确定要启用选中的用户吗？' }}
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.confirmAction = false">取消</button>
          <button class="btn confirm-btn" :class="confirmActionType === 'delete' ? 'delete-btn' : 'primary-btn'" @click="executeBulkAction">
            确定
          </button>
        </div>
      </div>
    </div>
</template>

<style scoped>
/* 管理后台布局 */
.admin-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
}

/* 页面内容样式 */
.page-content {
  padding: 24px;
  min-height: calc(100vh - 64px);
  background-color: #f0f2f5;
}

/* 搜索和筛选区域 */
.search-filter-section {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.search-box {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.search-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.search-btn,
.reset-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.search-btn {
  background-color: #1890ff;
  color: white;
}

.search-btn:hover {
  background-color: #40a9ff;
}

.reset-btn {
  background-color: #f5f5f5;
  color: #666;
}

.reset-btn:hover {
  background-color: #d9d9d9;
  color: #333;
}

.filter-options {
  display: flex;
  gap: 16px;
  align-items: center;
}

.filter-select,
.date-input {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s;
}

.filter-select:focus,
.date-input:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.date-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-separator {
  color: #666;
  font-size: 14px;
}

/* 批量操作区域 */
.batch-actions {
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.selected-info {
  font-size: 14px;
  color: #1890ff;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.batch-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.enable-btn {
  background-color: #52c41a;
  color: white;
}

.enable-btn:hover {
  background-color: #73d13d;
}

.disable-btn {
  background-color: #faad14;
  color: white;
}

.disable-btn:hover {
  background-color: #ffc53d;
}

.delete-btn {
  background-color: #ff4d4f;
  color: white;
}

.delete-btn:hover {
  background-color: #ff7875;
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #666;
}

.cancel-btn:hover {
  background-color: #d9d9d9;
  color: #333;
}

/* 用户列表容器 */
.user-list-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.table-wrapper {
  overflow-x: auto;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
}

.user-table th,
.user-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.user-table th {
  background-color: #fafafa;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  white-space: nowrap;
}

.user-table td {
  font-size: 14px;
  color: #666;
}

.checkbox-col {
  width: 40px;
  padding: 12px 8px;
}

.user-id {
  font-family: monospace;
  color: #999;
}

.username {
  font-weight: 500;
  color: #333;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.status-active {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.status-disabled {
  background-color: #f5f5f5;
  color: #999;
  border: 1px solid #d9d9d9;
}

.status-frozen {
  background-color: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

.date {
  color: #999;
}

.number {
  font-weight: 500;
  color: #1890ff;
}

.action-col {
  width: 180px;
  white-space: nowrap;
}

.action-btn {
  padding: 4px 12px;
  margin-right: 8px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.view-btn {
  background-color: #e6f7ff;
  color: #1890ff;
}

.view-btn:hover {
  background-color: #bae7ff;
}

.edit-btn {
  background-color: #fff7e6;
  color: #fa8c16;
}

.edit-btn:hover {
  background-color: #ffe7ba;
}

.status-btn {
  font-size: 12px;
}

.loading-cell,
.empty-cell {
  text-align: center;
  padding: 60px 20px !important;
}

.loading-spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 8px;
  vertical-align: middle;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-detail {
  text-align: center;
  padding: 40px;
}

.empty-icon {
  font-size: 32px;
  margin-bottom: 12px;
}

.empty-text {
  font-size: 16px;
  font-weight: 500;
  color: #666;
  margin-bottom: 4px;
}

.empty-subtext {
  font-size: 14px;
  color: #999;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-top: 1px solid #f0f0f0;
  background-color: #fafafa;
}

.pagination-info {
  font-size: 14px;
  color: #666;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  background-color: white;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.page-btn:hover:not(:disabled) {
  color: #1890ff;
  border-color: #1890ff;
}

.page-btn.active {
  background-color: #1890ff;
  color: white;
  border-color: #1890ff;
}

.page-btn:disabled {
  color: #d9d9d9;
  border-color: #d9d9d9;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 4px;
}

.page-size-select {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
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
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
  max-width: 90%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.user-detail-modal {
  width: 600px;
}

.edit-user-modal {
  width: 500px;
}

.confirm-modal {
  width: 400px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background-color: transparent;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
}

.close-btn:hover {
  background-color: #f5f5f5;
  color: #666;
}

.modal-body {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
  background-color: #fafafa;
}

/* 用户详情内容 */
.user-detail-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.detail-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  color: #999;
  font-weight: 500;
}

.detail-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* 编辑表单样式 */
.edit-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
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

.form-input.disabled {
  background-color: #f5f5f5;
  color: #999;
  cursor: not-allowed;
}

/* 确认模态框内容 */
.confirm-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 0;
}

.confirm-icon {
  font-size: 48px;
}

.confirm-message {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}

/* 按钮样式 */
.btn {
  padding: 8px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.primary-btn {
  background-color: #1890ff;
  color: white;
}

.primary-btn:hover {
  background-color: #40a9ff;
}

.save-btn {
  background-color: #52c41a;
  color: white;
}

.save-btn:hover {
  background-color: #73d13d;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .admin-sidebar {
    width: 200px;
  }
  
  .user-detail-content {
    grid-template-columns: 1fr;
  }
  
  .action-col {
    width: 150px;
  }
  
  .action-btn {
    padding: 3px 8px;
    font-size: 11px;
    margin-right: 4px;
  }
}

@media (max-width: 768px) {
  .admin-sidebar {
    width: 60px;
  }
  
  .logo-text,
  .nav-text {
    display: none;
  }
  
  .search-box {
    flex-direction: column;
  }
  
  .filter-options {
    flex-direction: column;
    align-items: stretch;
  }
  
  .batch-actions {
    flex-direction: column;
    gap: 12px;
  }
  
  .pagination {
    flex-direction: column;
    gap: 12px;
  }
  
  .modal-content {
    width: 95%;
  }
  
  .user-table th,
  .user-table td {
    padding: 8px 12px;
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .page-content {
    padding: 12px;
  }
  
  .search-filter-section,
  .user-list-container {
    border-radius: 6px;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}

/* 分页逻辑 - 函数已移至script部分 */
/* getPageNumbers函数现在位于script标签末尾 */

/* 退出登录按钮样式已在其他地方定义 */
</style>