<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

// 当前页面ID，用于高亮显示当前导航项
const currentPageId = 'doctors'

// 检查登录状态和权限
if (!userStore.getIsLoggedIn || userStore.getUserInfo?.role !== 'admin') {
  router.push('/admin/login')
}

// 搜索条件
const searchParams = reactive({
  keyword: '',
  professionalType: 'all',
  status: 'all',
  professionalField: 'all'
})

// 专业人员列表数据
const professionals = ref([])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 当前选中的专业人员
const selectedProfessional = ref(null)

// 批量操作选中的专业人员ID
const selectedProfessionalIds = ref([])

// 模态框状态
const modalState = reactive({
  addProfessional: false,
  editProfessional: false,
  confirmAction: false,
  viewProfessional: false,
  reviewApplication: false,
  viewConsultationRecord: false
})

// 确认操作类型
const confirmActionType = ref('') // 'enable', 'disable', 'batchEnable', 'batchDisable', 'batchDelete'

// 专业领域列表
const professionalFields = ref([
  { id: 'general', name: '全科医生' },
  { id: 'nutrition', name: '营养师' },
  { id: 'fitness', name: '健身教练' },
  { id: 'psychology', name: '心理咨询师' },
  { id: 'traditional_chinese_medicine', name: '中医' },
  { id: 'cardiology', name: '心血管科' },
  { id: 'endocrinology', name: '内分泌科' },
  { id: 'other', name: '其他' }
])

// 专业类型
const professionalTypes = ref([
  { id: 'doctor', name: '医生' },
  { id: 'advisor', name: '健康顾问' }
])

// 初始化专业人员列表
const initProfessionalList = () => {
  loading.value = true
  
  // 模拟API请求延迟
  setTimeout(() => {
    // 模拟专业人员数据
    professionals.value = generateMockProfessionals()
    pagination.total = professionals.value.length
    loading.value = false
  }, 800)
}

// 生成模拟专业人员数据
const generateMockProfessionals = () => {
  const statuses = ['pending_review', 'approved', 'disabled']
  const mockProfessionals = []
  
  for (let i = 1; i <= 50; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const professionalType = professionalTypes.value[Math.floor(Math.random() * professionalTypes.value.length)].id
    const fieldId = professionalFields.value[Math.floor(Math.random() * professionalFields.value.length)].id
    const rating = (4 + Math.random()).toFixed(1) // 4.0-5.0的评分
    const experience = Math.floor(Math.random() * 20) + 1 // 1-20年经验
    const consultationCount = Math.floor(Math.random() * 1000) + 100 // 100-1100次咨询
    const satisfactionRate = (90 + Math.random() * 10).toFixed(1) // 90-100%满意度
    const applicationDate = new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000)
    
    mockProfessionals.push({
      id: `prof_${i}`,
      name: status === 'pending_review' ? `待审核申请人${i}` : `${professionalType === 'doctor' ? '医生' : '顾问'}${i}`,
      professionalType: professionalType,
      professionalField: fieldId,
      experience: experience,
      rating: rating,
      consultationCount: consultationCount,
      satisfactionRate: satisfactionRate,
      status: status,
      phone: `138****${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      email: `${professionalType === 'doctor' ? 'doctor' : 'advisor'}${i}@example.com`,
      applicationDate: applicationDate.toLocaleDateString('zh-CN'),
      approvalDate: status === 'approved' ? 
        new Date(applicationDate.getTime() + Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000).toLocaleDateString('zh-CN') : 
        '--',
      avatar: `https://picsum.photos/seed/${i}/200/200`,
      // 资质信息（审核时展示）
      qualificationInfo: status === 'pending_review' ? {
        idCardNumber: '110101********1234',
        qualificationCertificate: '医师资格证/营养师证等',
        workExperience: `${experience}年相关工作经验`,
        educationBackground: '医学本科/营养学硕士等',
        otherInfo: '其他相关资质证明'
      } : null,
      // 最近咨询记录（用于展示）
      recentConsultations: [
        {
          id: `cons_${i}_1`,
          userId: `user_${Math.floor(Math.random() * 1000)}`,
          userName: `用户${Math.floor(Math.random() * 1000)}`,
          date: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toLocaleDateString('zh-CN'),
          summary: '关于高血压的咨询',
          rating: (4 + Math.random()).toFixed(1)
        },
        {
          id: `cons_${i}_2`,
          userId: `user_${Math.floor(Math.random() * 1000)}`,
          userName: `用户${Math.floor(Math.random() * 1000)}`,
          date: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toLocaleDateString('zh-CN'),
          summary: '关于饮食调理的咨询',
          rating: (4 + Math.random()).toFixed(1)
        }
      ]
    })
  }
  
  return mockProfessionals
}

// 过滤后的专业人员列表
const filteredProfessionals = computed(() => {
  let result = [...professionals.value]
  
  // 关键词搜索
  if (searchParams.keyword) {
    const keyword = searchParams.keyword.toLowerCase()
    result = result.filter(professional => 
      professional.name.toLowerCase().includes(keyword) ||
      professional.phone.includes(keyword) ||
      professional.email.toLowerCase().includes(keyword)
    )
  }
  
  // 专业类型过滤
  if (searchParams.professionalType !== 'all') {
    result = result.filter(professional => professional.professionalType === searchParams.professionalType)
  }
  
  // 状态过滤
  if (searchParams.status !== 'all') {
    result = result.filter(professional => professional.status === searchParams.status)
  }
  
  // 专业领域过滤
  if (searchParams.professionalField !== 'all') {
    result = result.filter(professional => professional.professionalField === searchParams.professionalField)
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
}

// 重置搜索条件
const resetSearch = () => {
  searchParams.keyword = ''
  searchParams.professionalType = 'all'
  searchParams.status = 'all'
  searchParams.professionalField = 'all'
  pagination.currentPage = 1
  handleSearch()
}

// 添加新专业人员
const addNewProfessional = () => {
  selectedProfessional.value = {
    name: '',
    professionalType: 'doctor',
    professionalField: 'general',
    experience: 1,
    phone: '',
    email: '',
    avatar: '',
    status: 'approved'
  }
  modalState.addProfessional = true
}

// 保存新专业人员
const saveNewProfessional = () => {
  // 在实际应用中，这里应该调用API保存数据
  
  // 模拟保存成功
  const newProfessional = {
    ...selectedProfessional.value,
    id: `prof_${Date.now()}`,
    rating: '5.0',
    consultationCount: 0,
    satisfactionRate: '100.0',
    applicationDate: new Date().toLocaleDateString('zh-CN'),
    approvalDate: selectedProfessional.value.status === 'approved' ? new Date().toLocaleDateString('zh-CN') : '--',
    avatar: selectedProfessional.value.avatar || `https://picsum.photos/seed/${Date.now()}/200/200`,
    recentConsultations: []
  }
  
  professionals.value.unshift(newProfessional)
  modalState.addProfessional = false
  alert('专业人员添加成功')
}

// 编辑专业人员
const editProfessional = (professional) => {
  selectedProfessional.value = { ...professional }
  modalState.editProfessional = true
}

// 保存专业人员编辑
const saveProfessionalEdit = () => {
  // 在实际应用中，这里应该调用API保存数据
  
  // 模拟保存成功
  const index = professionals.value.findIndex(p => p.id === selectedProfessional.value.id)
  if (index !== -1) {
    if (selectedProfessional.value.status === 'approved' && professionals.value[index].status !== 'approved') {
      selectedProfessional.value.approvalDate = new Date().toLocaleDateString('zh-CN')
    }
    professionals.value[index] = { ...selectedProfessional.value }
  }
  
  modalState.editProfessional = false
  alert('专业人员信息更新成功')
}

// 查看专业人员详情
const viewProfessionalDetail = (professional) => {
  selectedProfessional.value = { ...professional }
  modalState.viewProfessional = true
}

// 审核申请
const reviewApplication = (professional) => {
  selectedProfessional.value = { ...professional }
  modalState.reviewApplication = true
}

// 执行审核
const executeReview = (approve) => {
  // 在实际应用中，这里应该调用API执行审核
  
  const index = professionals.value.findIndex(p => p.id === selectedProfessional.value.id)
  if (index !== -1) {
    professionals.value[index].status = approve ? 'approved' : 'disabled'
    if (approve) {
      professionals.value[index].approvalDate = new Date().toLocaleDateString('zh-CN')
    }
  }
  
  modalState.reviewApplication = false
  alert(approve ? '审核通过' : '审核不通过')
}

// 查看咨询记录
const viewConsultationRecord = (professional) => {
  selectedProfessional.value = { ...professional }
  modalState.viewConsultationRecord = true
}

// 确认操作
const confirmAction = (actionType, professionalId = null) => {
  if (actionType.startsWith('batch') && selectedProfessionalIds.value.length === 0) {
    alert('请先选择要操作的专业人员')
    return
  }
  
  confirmActionType.value = actionType
  if (professionalId) {
    selectedProfessionalIds.value = [professionalId]
  }
  modalState.confirmAction = true
}

// 执行操作
const executeAction = () => {
  // 在实际应用中，这里应该调用API执行操作
  
  selectedProfessionalIds.value.forEach(professionalId => {
    const professional = professionals.value.find(p => p.id === professionalId)
    if (professional) {
      if (confirmActionType.value === 'enable' || confirmActionType.value === 'batchEnable') {
        professional.status = 'approved'
        if (!professional.approvalDate) {
          professional.approvalDate = new Date().toLocaleDateString('zh-CN')
        }
      } else if (confirmActionType.value === 'disable' || confirmActionType.value === 'batchDisable') {
        professional.status = 'disabled'
      } else if (confirmActionType.value === 'batchDelete') {
        // 在实际应用中，删除操作应该更加谨慎
        professionals.value = professionals.value.filter(p => p.id !== professionalId)
      }
    }
  })
  
  // 清空选中状态
  selectedProfessionalIds.value = []
  modalState.confirmAction = false
  
  // 更新分页
  pagination.total = professionals.value.length
  
  // 提示成功
  let actionName = ''
  if (confirmActionType.value.includes('enable')) actionName = '启用'
  else if (confirmActionType.value.includes('disable')) actionName = '禁用'
  else if (confirmActionType.value.includes('delete')) actionName = '删除'
  
  alert(`成功${actionName}了 ${selectedProfessionalIds.value.length} 位专业人员`)
}

// 切换专业人员选中状态
const toggleProfessionalSelection = (professionalId, checked) => {
  if (checked) {
    selectedProfessionalIds.value.push(professionalId)
  } else {
    selectedProfessionalIds.value = selectedProfessionalIds.value.filter(id => id !== professionalId)
  }
}

// 全选/取消全选
const toggleSelectAll = (checked) => {
  if (checked) {
    selectedProfessionalIds.value = filteredProfessionals.value.map(professional => professional.id)
  } else {
    selectedProfessionalIds.value = []
  }
}

// 检查是否全选
const isAllSelected = computed(() => {
  return filteredProfessionals.value.length > 0 && 
    selectedProfessionalIds.value.length === filteredProfessionals.value.length
})

// 检查单个专业人员是否被选中
const isProfessionalSelected = (professionalId) => {
  return selectedProfessionalIds.value.includes(professionalId)
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'pending_review': '待审核',
    'approved': '已通过',
    'disabled': '已禁用'
  }
  return statusMap[status] || status
}

// 获取状态样式
const getStatusClass = (status) => {
  const classMap = {
    'pending_review': 'status-pending',
    'approved': 'status-approved',
    'disabled': 'status-disabled'
  }
  return classMap[status] || ''
}

// 获取专业类型名称
const getProfessionalTypeName = (typeId) => {
  const type = professionalTypes.value.find(t => t.id === typeId)
  return type ? type.name : typeId
}

// 获取专业领域名称
const getProfessionalFieldName = (fieldId) => {
  const field = professionalFields.value.find(f => f.id === fieldId)
  return field ? field.name : fieldId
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

// 获取页码列表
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

// 获取确认消息
const getConfirmMessage = () => {
  if (confirmActionType.value === 'enable' || confirmActionType.value === 'batchEnable') {
    return `确定要${confirmActionType.value === 'enable' ? '启用这位' : '批量启用选中的 ' + selectedProfessionalIds.value.length + ' 位'}专业人员吗？启用后将可提供咨询服务。`
  } else if (confirmActionType.value === 'disable' || confirmActionType.value === 'batchDisable') {
    return `确定要${confirmActionType.value === 'disable' ? '禁用这位' : '批量禁用选中的 ' + selectedProfessionalIds.value.length + ' 位'}专业人员吗？禁用后将无法提供咨询服务。`
  } else if (confirmActionType.value === 'batchDelete') {
    return `确定要删除选中的 ${selectedProfessionalIds.value.length} 位专业人员吗？此操作不可撤销。`
  }
  return '确定要执行此操作吗？'
}

// 处理头像上传
const handleAvatarUpload = (event) => {
  const fileInput = event.target
  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0]
    // 检查文件大小
    if (file.size > 2 * 1024 * 1024) {
      alert('文件大小不能超过2MB')
      return
    }
    
    // 检查文件类型
    const validTypes = ['image/jpeg', 'image/png']
    if (!validTypes.includes(file.type)) {
      alert('只支持JPG和PNG格式的图片')
      return
    }
    
    // 在实际应用中，这里应该上传文件到服务器
    // 这里使用picsum.photos作为示例图片源
    selectedProfessional.value.avatar = `https://picsum.photos/seed/${Date.now()}/200/200`
  }
}

// 处理登出
const handleLogout = () => {
  userStore.logout()
  router.push('/admin/login')
}

// 初始化
onMounted(() => {
  initProfessionalList()
})
</script>

<template>
    <div class="page-content">
        <!-- 操作按钮 -->
        <div class="action-buttons">
          <button class="btn primary-btn" @click="addNewProfessional">
            <span class="btn-icon">➕</span>
            添加专业人员
          </button>
          <div class="batch-actions" v-if="selectedProfessionalIds.length > 0">
            <div class="selected-info">
              已选择 {{ selectedProfessionalIds.length }} 位专业人员
            </div>
            <div class="action-buttons">
              <button class="batch-btn enable-btn" @click="confirmAction('batchEnable')">
                批量启用
              </button>
              <button class="batch-btn disable-btn" @click="confirmAction('batchDisable')">
                批量禁用
              </button>
              <button class="batch-btn delete-btn" @click="confirmAction('batchDelete')">
                批量删除
              </button>
              <button class="batch-btn cancel-btn" @click="selectedProfessionalIds = []">
                取消选择
              </button>
            </div>
          </div>
        </div>
        
        <!-- 搜索和筛选区域 -->
        <div class="search-filter-section">
          <div class="search-box">
            <input
              v-model="searchParams.keyword"
              type="text"
              class="search-input"
              placeholder="搜索姓名/手机号/邮箱"
            />
            <button class="search-btn" @click="handleSearch">
              搜索
            </button>
            <button class="reset-btn" @click="resetSearch">
              重置
            </button>
          </div>
          
          <div class="filter-options">
            <select v-model="searchParams.professionalType" class="filter-select">
              <option value="all">全部类型</option>
              <option v-for="type in professionalTypes" :key="type.id" :value="type.id">
                {{ type.name }}
              </option>
            </select>
            
            <select v-model="searchParams.status" class="filter-select">
              <option value="all">全部状态</option>
              <option value="pending_review">待审核</option>
              <option value="approved">已通过</option>
              <option value="disabled">已禁用</option>
            </select>
            
            <select v-model="searchParams.professionalField" class="filter-select">
              <option value="all">全部领域</option>
              <option v-for="field in professionalFields" :key="field.id" :value="field.id">
                {{ field.name }}
              </option>
            </select>
          </div>
        </div>
        
        <!-- 专业人员列表 -->
        <div class="professional-list-container">
          <div class="table-wrapper">
            <table class="professional-table">
              <thead>
                <tr>
                  <th class="checkbox-col">
                    <input
                      type="checkbox"
                      :checked="isAllSelected"
                      @change="toggleSelectAll($event.target.checked)"
                    />
                  </th>
                  <th>专业人员ID</th>
                  <th>姓名</th>
                  <th>类型</th>
                  <th>专业领域</th>
                  <th>经验(年)</th>
                  <th>评分</th>
                  <th>咨询次数</th>
                  <th>满意度(%)</th>
                  <th>状态</th>
                  <th>申请日期</th>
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
                <tr v-else-if="filteredProfessionals.length === 0">
                  <td colspan="13" class="empty-cell">
                    <div class="empty-icon">👨‍⚕️</div>
                    <div class="empty-text">暂无专业人员数据</div>
                    <div class="empty-subtext">请尝试调整搜索条件或添加新专业人员</div>
                  </td>
                </tr>
                <tr v-for="professional in filteredProfessionals" :key="professional.id">
                  <td class="checkbox-col">
                    <input
                      type="checkbox"
                      :checked="isProfessionalSelected(professional.id)"
                      @change="toggleProfessionalSelection(professional.id, $event.target.checked)"
                    />
                  </td>
                  <td class="professional-id">{{ professional.id }}</td>
                  <td class="name">
                    <div class="name-content">
                      <span>{{ professional.name }}</span>
                    </div>
                  </td>
                  <td class="type">
                    <span class="type-tag">
                      {{ getProfessionalTypeName(professional.professionalType) }}
                    </span>
                  </td>
                  <td class="field">
                    <span class="field-tag">
                      {{ getProfessionalFieldName(professional.professionalField) }}
                    </span>
                  </td>
                  <td class="experience">{{ professional.experience }}</td>
                  <td class="rating">{{ professional.rating }}</td>
                  <td class="count">{{ professional.consultationCount }}</td>
                  <td class="satisfaction">{{ professional.satisfactionRate }}</td>
                  <td>
                    <span class="status-badge" :class="getStatusClass(professional.status)">
                      {{ getStatusText(professional.status) }}
                    </span>
                  </td>
                  <td class="date">{{ professional.applicationDate }}</td>
                  <td class="action-col">
                    <button class="action-btn view-btn" @click="viewProfessionalDetail(professional)">
                      查看
                    </button>
                    <button class="action-btn edit-btn" @click="editProfessional(professional)">
                      编辑
                    </button>
                    <template v-if="professional.status === 'pending_review'">
                      <button class="action-btn review-btn" @click="reviewApplication(professional)">
                        审核
                      </button>
                    </template>
                    <template v-else-if="professional.status === 'approved'">
                      <button class="action-btn disable-btn" @click="confirmAction('disable', professional.id)">
                        禁用
                      </button>
                    </template>
                    <template v-else-if="professional.status === 'disabled'">
                      <button class="action-btn enable-btn" @click="confirmAction('enable', professional.id)">
                        启用
                      </button>
                    </template>
                    <template v-if="professional.consultationCount > 0">
                      <button class="action-btn record-btn" @click="viewConsultationRecord(professional)">
                        咨询记录
                      </button>
                    </template>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 分页 -->
          <div class="pagination" v-if="!loading && filteredProfessionals.length > 0">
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
    
    <!-- 添加专业人员模态框 -->
    <div v-if="modalState.addProfessional" class="modal-overlay" @click="modalState.addProfessional = false">
      <div class="modal-content add-professional-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">添加专业人员</h2>
          <button class="close-btn" @click="modalState.addProfessional = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedProfessional" class="professional-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">姓名 <span class="required">*</span></label>
                <input 
                  v-model="selectedProfessional.name" 
                  type="text" 
                  class="form-input"
                  placeholder="请输入姓名"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">专业类型 <span class="required">*</span></label>
                <select v-model="selectedProfessional.professionalType" class="form-select" required>
                  <option v-for="type in professionalTypes" :key="type.id" :value="type.id">
                    {{ type.name }}
                  </option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">专业领域 <span class="required">*</span></label>
                <select v-model="selectedProfessional.professionalField" class="form-select" required>
                  <option v-for="field in professionalFields" :key="field.id" :value="field.id">
                    {{ field.name }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">工作经验(年) <span class="required">*</span></label>
                <input 
                  v-model.number="selectedProfessional.experience" 
                  type="number" 
                  class="form-input"
                  placeholder="请输入工作经验"
                  min="1"
                  max="50"
                  required
                />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">手机号码 <span class="required">*</span></label>
                <input 
                  v-model="selectedProfessional.phone" 
                  type="tel" 
                  class="form-input"
                  placeholder="请输入手机号码"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">邮箱 <span class="required">*</span></label>
                <input 
                  v-model="selectedProfessional.email" 
                  type="email" 
                  class="form-input"
                  placeholder="请输入邮箱"
                  required
                />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">头像</label>
              <div class="avatar-upload-section">
                <div class="avatar-preview">
                  <img :src="selectedProfessional.avatar || 'https://picsum.photos/seed/default/200/200'" alt="头像预览" class="avatar-image" />
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png" 
                    class="avatar-upload-input"
                    @change="handleAvatarUpload"
                  />
                </div>
                <div class="upload-hint">支持JPG、PNG格式，大小不超过2MB</div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">状态</label>
              <select v-model="selectedProfessional.status" class="form-select">
                <option value="approved">已通过</option>
                <option value="disabled">已禁用</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.addProfessional = false">取消</button>
          <button class="btn save-btn" @click="saveNewProfessional">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 编辑专业人员模态框 -->
    <div v-if="modalState.editProfessional" class="modal-overlay" @click="modalState.editProfessional = false">
      <div class="modal-content edit-professional-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">编辑专业人员信息</h2>
          <button class="close-btn" @click="modalState.editProfessional = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedProfessional" class="professional-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">姓名 <span class="required">*</span></label>
                <input 
                  v-model="selectedProfessional.name" 
                  type="text" 
                  class="form-input"
                  placeholder="请输入姓名"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">专业类型 <span class="required">*</span></label>
                <select v-model="selectedProfessional.professionalType" class="form-select" required>
                  <option v-for="type in professionalTypes" :key="type.id" :value="type.id">
                    {{ type.name }}
                  </option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">专业领域 <span class="required">*</span></label>
                <select v-model="selectedProfessional.professionalField" class="form-select" required>
                  <option v-for="field in professionalFields" :key="field.id" :value="field.id">
                    {{ field.name }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">工作经验(年) <span class="required">*</span></label>
                <input 
                  v-model.number="selectedProfessional.experience" 
                  type="number" 
                  class="form-input"
                  placeholder="请输入工作经验"
                  min="1"
                  max="50"
                  required
                />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">手机号码 <span class="required">*</span></label>
                <input 
                  v-model="selectedProfessional.phone" 
                  type="tel" 
                  class="form-input"
                  placeholder="请输入手机号码"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">邮箱 <span class="required">*</span></label>
                <input 
                  v-model="selectedProfessional.email" 
                  type="email" 
                  class="form-input"
                  placeholder="请输入邮箱"
                  required
                />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">头像</label>
              <div class="avatar-upload-section">
                <div class="avatar-preview">
                  <img :src="selectedProfessional.avatar || 'https://picsum.photos/seed/default/200/200'" alt="头像预览" class="avatar-image" />
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png" 
                    class="avatar-upload-input"
                    @change="handleAvatarUpload"
                  />
                </div>
                <div class="upload-hint">支持JPG、PNG格式，大小不超过2MB</div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">状态</label>
              <select v-model="selectedProfessional.status" class="form-select">
                <option value="approved">已通过</option>
                <option value="disabled">已禁用</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.editProfessional = false">取消</button>
          <button class="btn save-btn" @click="saveProfessionalEdit">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 查看专业人员详情模态框 -->
    <div v-if="modalState.viewProfessional" class="modal-overlay" @click="modalState.viewProfessional = false">
      <div class="modal-content view-professional-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">专业人员详情</h2>
          <button class="close-btn" @click="modalState.viewProfessional = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedProfessional" class="professional-detail">
            <div class="detail-header">
              <div class="avatar-large">
                <img :src="selectedProfessional.avatar || 'https://picsum.photos/seed/default/200/200'" alt="头像" class="avatar-image" />
              </div>
              <div class="basic-info">
                <h3 class="detail-name">{{ selectedProfessional.name }}</h3>
                <div class="detail-meta">
                  <span class="meta-item">
                    <span class="meta-label">专业类型：</span>
                    <span class="meta-value type-tag">
                      {{ getProfessionalTypeName(selectedProfessional.professionalType) }}
                    </span>
                  </span>
                  <span class="meta-item">
                    <span class="meta-label">专业领域：</span>
                    <span class="meta-value field-tag">
                      {{ getProfessionalFieldName(selectedProfessional.professionalField) }}
                    </span>
                  </span>
                  <span class="meta-item">
                    <span class="meta-label">工作经验：</span>
                    <span class="meta-value">{{ selectedProfessional.experience }}年</span>
                  </span>
                </div>
                <div class="detail-meta">
                  <span class="meta-item">
                    <span class="meta-label">评分：</span>
                    <span class="meta-value rating">{{ selectedProfessional.rating }} ★</span>
                  </span>
                  <span class="meta-item">
                    <span class="meta-label">咨询次数：</span>
                    <span class="meta-value">{{ selectedProfessional.consultationCount }}</span>
                  </span>
                  <span class="meta-item">
                    <span class="meta-label">满意度：</span>
                    <span class="meta-value">{{ selectedProfessional.satisfactionRate }}%</span>
                  </span>
                </div>
                <div class="detail-meta">
                  <span class="meta-item">
                    <span class="meta-label">状态：</span>
                    <span class="meta-value">
                      <span class="status-badge" :class="getStatusClass(selectedProfessional.status)">
                        {{ getStatusText(selectedProfessional.status) }}
                      </span>
                    </span>
                  </span>
                  <span class="meta-item">
                    <span class="meta-label">申请日期：</span>
                    <span class="meta-value">{{ selectedProfessional.applicationDate }}</span>
                  </span>
                  <span v-if="selectedProfessional.approvalDate !== '--'" class="meta-item">
                    <span class="meta-label">通过日期：</span>
                    <span class="meta-value">{{ selectedProfessional.approvalDate }}</span>
                  </span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4 class="section-title">联系方式</h4>
              <div class="contact-info">
                <div class="contact-item">
                  <span class="contact-label">手机号码：</span>
                  <span class="contact-value">{{ selectedProfessional.phone }}</span>
                </div>
                <div class="contact-item">
                  <span class="contact-label">邮箱：</span>
                  <span class="contact-value">{{ selectedProfessional.email }}</span>
                </div>
              </div>
            </div>
            
            <div v-if="selectedProfessional.qualificationInfo" class="detail-section">
              <h4 class="section-title">资质信息</h4>
              <div class="qualification-info">
                <div class="qualification-item">
                  <span class="qualification-label">身份证号：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.idCardNumber }}</span>
                </div>
                <div class="qualification-item">
                  <span class="qualification-label">资格证书：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.qualificationCertificate }}</span>
                </div>
                <div class="qualification-item">
                  <span class="qualification-label">工作经验：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.workExperience }}</span>
                </div>
                <div class="qualification-item">
                  <span class="qualification-label">教育背景：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.educationBackground }}</span>
                </div>
                <div class="qualification-item">
                  <span class="qualification-label">其他信息：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.otherInfo }}</span>
                </div>
              </div>
            </div>
            
            <div v-if="selectedProfessional.recentConsultations && selectedProfessional.recentConsultations.length > 0" class="detail-section">
              <h4 class="section-title">最近咨询记录</h4>
              <div class="consultation-list">
                <div v-for="consultation in selectedProfessional.recentConsultations" :key="consultation.id" class="consultation-item">
                  <div class="consultation-header">
                    <span class="consultation-user">{{ consultation.userName }}</span>
                    <span class="consultation-date">{{ consultation.date }}</span>
                    <span class="consultation-rating">{{ consultation.rating }} ★</span>
                  </div>
                  <div class="consultation-summary">{{ consultation.summary }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn" @click="modalState.viewProfessional = false">关闭</button>
        </div>
      </div>
    </div>
    
    <!-- 审核申请模态框 -->
    <div v-if="modalState.reviewApplication" class="modal-overlay" @click="modalState.reviewApplication = false">
      <div class="modal-content review-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">审核专业人员申请</h2>
          <button class="close-btn" @click="modalState.reviewApplication = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedProfessional" class="review-content">
            <div class="review-info">
              <div class="info-item">
                <span class="info-label">申请人：</span>
                <span class="info-value">{{ selectedProfessional.name }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">专业类型：</span>
                <span class="info-value">{{ getProfessionalTypeName(selectedProfessional.professionalType) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">专业领域：</span>
                <span class="info-value">{{ getProfessionalFieldName(selectedProfessional.professionalField) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">申请日期：</span>
                <span class="info-value">{{ selectedProfessional.applicationDate }}</span>
              </div>
            </div>
            
            <div v-if="selectedProfessional.qualificationInfo" class="qualification-section">
              <h4 class="section-title">资质信息</h4>
              <div class="qualification-details">
                <div class="qualification-row">
                  <span class="qualification-label">身份证号：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.idCardNumber }}</span>
                </div>
                <div class="qualification-row">
                  <span class="qualification-label">资格证书：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.qualificationCertificate }}</span>
                </div>
                <div class="qualification-row">
                  <span class="qualification-label">工作经验：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.workExperience }}</span>
                </div>
                <div class="qualification-row">
                  <span class="qualification-label">教育背景：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.educationBackground }}</span>
                </div>
                <div class="qualification-row">
                  <span class="qualification-label">其他信息：</span>
                  <span class="qualification-value">{{ selectedProfessional.qualificationInfo.otherInfo }}</span>
                </div>
              </div>
            </div>
            
            <div class="review-action">
              <div class="review-icon">📋</div>
              <div class="review-message">请审核该专业人员的申请资质，确认是否通过。</div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.reviewApplication = false">取消</button>
          <button class="btn reject-btn" @click="executeReview(false)">不通过</button>
          <button class="btn approve-btn" @click="executeReview(true)">通过</button>
        </div>
      </div>
    </div>
    
    <!-- 查看咨询记录模态框 -->
    <div v-if="modalState.viewConsultationRecord" class="modal-overlay" @click="modalState.viewConsultationRecord = false">
      <div class="modal-content consultation-record-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">咨询记录</h2>
          <button class="close-btn" @click="modalState.viewConsultationRecord = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedProfessional" class="consultation-records">
            <div class="record-header">
              <h3 class="record-title">{{ selectedProfessional.name }} 的咨询记录</h3>
              <div class="record-stats">
                <span class="stat-item">
                  总咨询次数：<strong>{{ selectedProfessional.consultationCount }}</strong>
                </span>
                <span class="stat-item">
                  平均满意度：<strong>{{ selectedProfessional.satisfactionRate }}%</strong>
                </span>
              </div>
            </div>
            
            <div class="records-list">
              <div v-if="selectedProfessional.recentConsultations && selectedProfessional.recentConsultations.length > 0">
                <div v-for="consultation in selectedProfessional.recentConsultations" :key="consultation.id" class="record-item">
                  <div class="record-info">
                    <div class="record-user">
                      <span class="user-label">用户：</span>
                      <span class="user-name">{{ consultation.userName }}</span>
                    </div>
                    <div class="record-meta">
                      <span class="record-date">{{ consultation.date }}</span>
                      <span class="record-rating">{{ consultation.rating }} ★</span>
                    </div>
                  </div>
                  <div class="record-summary">
                    <span class="summary-label">咨询内容：</span>
                    <span class="summary-text">{{ consultation.summary }}</span>
                  </div>
                  <div class="record-actions">
                    <button class="view-detail-btn">查看详情</button>
                  </div>
                </div>
              </div>
              <div v-else class="no-records">
                <div class="no-records-icon">📝</div>
                <div class="no-records-text">暂无咨询记录</div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn" @click="modalState.viewConsultationRecord = false">关闭</button>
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
              {{ confirmActionType.includes('delete') ? '⚠️' : '📝' }}
            </div>
            <div class="confirm-text">
              <div class="confirm-message">
                {{ getConfirmMessage() }}
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.confirmAction = false">取消</button>
          <button 
            class="btn confirm-btn"
            :class="confirmActionType.includes('delete') ? 'delete-btn' : 'primary-btn'"
            @click="executeAction"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 管理后台布局样式 */
.admin-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.admin-sidebar {
  width: 240px;
  background-color: #001529;
  color: white;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}

.sidebar-header {
  padding: 24px;
  border-bottom: 1px solid #002140;
}

.admin-logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
}

.nav-menu {
  flex: 1;
  padding: 20px 0;
}

.nav-menu ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin-bottom: 4px;
}

.nav-item.active {
  background-color: #1890ff;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 24px;
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
  transition: all 0.3s;
}

.nav-link:hover {
  background-color: rgba(24, 144, 255, 0.2);
  color: white;
}

.nav-item.active .nav-link {
  color: white;
}

.nav-icon {
  font-size: 18px;
}

.nav-text {
  font-size: 14px;
}

.admin-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background-color: white;
  border-bottom: 1px solid #f0f0f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-right: 16px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background-color: #1890ff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.user-role {
  font-size: 12px;
  color: #999;
}

.logout-btn {
  padding: 8px 16px;
  background-color: #ff4d4f;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.logout-btn:hover {
  background-color: #ff7875;
}

.page-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: #f0f2f5;
}

/* 操作按钮 */
.action-buttons {
  margin-bottom: 20px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-icon {
  font-size: 16px;
}

.primary-btn {
  background-color: #1890ff;
  color: white;
}

.primary-btn:hover {
  background-color: #40a9ff;
}

/* 批量操作区域 */
.batch-actions {
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 8px;
  padding: 16px 20px;
  margin-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.selected-info {
  font-size: 14px;
  color: #1890ff;
  font-weight: 500;
}

.batch-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  margin-left: 8px;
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

.review-btn {
  background-color: #1890ff;
  color: white;
}

.review-btn:hover {
  background-color: #40a9ff;
}

.approve-btn {
  background-color: #52c41a;
  color: white;
}

.approve-btn:hover {
  background-color: #73d13d;
}

.reject-btn {
  background-color: #faad14;
  color: white;
}

.reject-btn:hover {
  background-color: #ffc53d;
}

.save-btn {
  background-color: #52c41a;
  color: white;
}

.save-btn:hover {
  background-color: #73d13d;
}

.record-btn {
  background-color: #722ed1;
  color: white;
}

.record-btn:hover {
  background-color: #9254de;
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

.filter-select {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s;
}

.filter-select:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

/* 专业人员列表容器 */
.professional-list-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.table-wrapper {
  overflow-x: auto;
}

.professional-table {
  width: 100%;
  border-collapse: collapse;
}

.professional-table th,
.professional-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.professional-table th {
  background-color: #fafafa;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  white-space: nowrap;
}

.professional-table td {
  font-size: 14px;
  color: #666;
}

.checkbox-col {
  width: 40px;
  padding: 12px 8px;
}

.professional-id {
  font-family: monospace;
  color: #999;
}

.name-content {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 150px;
}

.type-tag,
.field-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.type-tag {
  background-color: #e6f7ff;
  color: #1890ff;
}

.field-tag {
  background-color: #fff7e6;
  color: #fa8c16;
}

.rating {
  color: #faad14;
  font-weight: 500;
}

.count {
  font-weight: 500;
  color: #333;
}

.satisfaction {
  color: #52c41a;
  font-weight: 500;
}

.date {
  color: #999;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.status-pending {
  background-color: #fff7e6;
  color: #fa8c16;
}

.status-approved {
  background-color: #f6ffed;
  color: #52c41a;
}

.status-disabled {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.action-col {
  white-space: nowrap;
}

.action-btn {
  padding: 4px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
  margin-right: 8px;
}

.view-btn {
  background-color: #e6f7ff;
  color: #1890ff;
}

.view-btn:hover {
  background-color: #bae7ff;
}

.edit-btn {
  background-color: #f6ffed;
  color: #52c41a;
}

.edit-btn:hover {
  background-color: #d9f7be;
}

/* 加载状态 */
.loading-cell {
  text-align: center;
  padding: 60px 20px;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 空数据状态 */
.empty-cell {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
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
  padding: 20px;
  border-top: 1px solid #f0f0f0;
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
  cursor: not-allowed;
  opacity: 0.5;
}

.page-numbers {
  display: flex;
  align-items: center;
  gap: 4px;
}

.page-ellipsis {
  padding: 0 8px;
  color: #999;
}

.page-size-select {
  padding: 4px 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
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
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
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
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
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
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #f0f0f0;
}

/* 表单样式 */
.professional-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.required {
  color: #ff4d4f;
}

.form-input,
.form-select {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

/* 头像上传 */
.avatar-upload-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.avatar-preview {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #d9d9d9;
  cursor: pointer;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-upload-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.upload-hint {
  font-size: 12px;
  color: #999;
}

/* 专业人员详情 */
.professional-detail {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-header {
  display: flex;
  gap: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.avatar-large {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #f0f0f0;
}

.basic-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-name {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.detail-meta {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.meta-item {
  font-size: 14px;
  color: #666;
}

.meta-label {
  font-weight: 500;
}

.meta-value {
  margin-left: 4px;
}

/* 详情部分 */
.detail-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 联系方式 */
.contact-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.contact-item {
  font-size: 14px;
  color: #666;
}

.contact-label {
  font-weight: 500;
  margin-right: 8px;
}

.contact-value {
  color: #333;
}

/* 资质信息 */
.qualification-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qualification-item {
  font-size: 14px;
  color: #666;
}

.qualification-label {
  font-weight: 500;
  margin-right: 8px;
}

.qualification-value {
  color: #333;
}

/* 咨询记录列表 */
.consultation-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.consultation-item {
  padding: 16px;
  background-color: #fafafa;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
}

.consultation-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}

.consultation-user {
  font-weight: 500;
  color: #333;
}

.consultation-date {
  color: #999;
  font-size: 13px;
}

.consultation-rating {
  color: #faad14;
  font-weight: 500;
  font-size: 13px;
}

.consultation-summary {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
}

/* 审核申请内容 */
.review-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 6px;
}

.info-item {
  font-size: 14px;
  color: #666;
}

.info-label {
  font-weight: 500;
  margin-right: 8px;
}

.info-value {
  color: #333;
}

.qualification-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.qualification-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  background-color: #fff7e6;
  border-radius: 6px;
  border: 1px solid #ffd591;
}

.qualification-row {
  font-size: 14px;
  color: #666;
}

.review-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  background-color: #f6ffed;
  border-radius: 8px;
  border: 1px solid #d9f7be;
  text-align: center;
}

.review-icon {
  font-size: 32px;
  margin-bottom: 12px;
}

.review-message {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

/* 咨询记录模态框 */
.consultation-record-modal {
  max-width: 800px;
}

.consultation-records {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.record-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.record-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-end;
}

.stat-item {
  font-size: 14px;
  color: #666;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.record-item {
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-user {
  font-size: 14px;
}

.user-label {
  font-weight: 500;
  color: #666;
  margin-right: 8px;
}

.user-name {
  color: #333;
  font-weight: 500;
}

.record-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.record-summary {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.summary-label {
  font-weight: 500;
  margin-right: 8px;
}

.record-actions {
  align-self: flex-end;
}

.view-detail-btn {
  padding: 6px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.view-detail-btn:hover {
  background-color: #40a9ff;
}

.no-records {
  text-align: center;
  padding: 40px 20px;
}

.no-records-icon {
  font-size: 36px;
  margin-bottom: 12px;
}

.no-records-text {
  font-size: 16px;
  color: #999;
}

/* 确认模态框 */
.confirm-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  text-align: center;
}

.confirm-icon {
  font-size: 36px;
  margin-bottom: 16px;
}

.confirm-text {
  font-size: 16px;
  color: #333;
  line-height: 1.6;
}

/* 页面内容样式 */
  .page-content {
    padding: 20px;
    height: 100%;
    overflow-y: auto;
  }

  /* 响应式设计 */
  @media (max-width: 1200px) {
    .form-row {
      flex-direction: column;
    }
    
    .filter-options {
      flex-wrap: wrap;
    }
    
    .detail-header {
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
  }

  @media (max-width: 768px) {
    .page-content {
      padding: 16px;
    }
    
    .modal-content {
      width: 95%;
      max-height: 90vh;
    }
    
    .pagination {
      flex-direction: column;
      gap: 16px;
      align-items: flex-start;
    }
    
    .record-header {
      flex-direction: column;
      gap: 12px;
    }
    
    .record-stats {
      align-items: flex-start;
    }
    
    .record-info {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }
  }

  @media (max-width: 480px) {
    .search-box {
      flex-direction: column;
    }
    
    .modal-header,
    .modal-body,
    .modal-footer {
      padding: 16px 20px;
    }
    
    .modal-title {
      font-size: 16px;
    }
    
    .modal-footer {
      flex-direction: column;
    }
    
    .modal-footer .btn {
      width: 100%;
    }
  }
</style>