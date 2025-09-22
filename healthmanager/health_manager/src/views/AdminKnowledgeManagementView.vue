<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

// 检查登录状态和权限
if (!userStore.getIsLoggedIn || userStore.getUserInfo?.role !== 'admin') {
  router.push('/admin/login')
}

// 搜索条件
const searchParams = reactive({
  keyword: '',
  category: 'all',
  status: 'all',
  dateRange: {
    start: '',
    end: ''
  }
})

// 文章列表数据
const articles = ref([])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 当前选中的文章
const selectedArticle = ref(null)

// 批量操作选中的文章ID
const selectedArticleIds = ref([])

// 模态框状态
const modalState = reactive({
  addArticle: false,
  editArticle: false,
  confirmAction: false,
  viewArticle: false,
  uploadCover: false
})

// 确认操作类型
const confirmActionType = ref('') // 'publish', 'draft', 'delete', 'batchPublish', 'batchDraft', 'batchDelete'

// 审核操作类型
const reviewActionType = ref('') // 'approve', 'reject'

// 文章分类列表
const categories = ref([
  { id: 'diet', name: '饮食健康' },
  { id: 'exercise', name: '运动健康' },
  { id: 'disease', name: '疾病预防' },
  { id: 'mental', name: '心理健康' },
  { id: 'lifestyle', name: '生活方式' },
  { id: 'medical', name: '医学知识' }
])

// 初始化文章列表
const initArticleList = () => {
  loading.value = true
  
  // 模拟API请求延迟
  setTimeout(() => {
    // 模拟文章数据
    articles.value = generateMockArticles()
    pagination.total = articles.value.length
    loading.value = false
  }, 800)
}

// 生成模拟文章数据
const generateMockArticles = () => {
  const statuses = ['published', 'draft', 'pending_review', 'rejected']
  const mockArticles = []
  
  for (let i = 1; i <= 50; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const categoryId = categories.value[Math.floor(Math.random() * categories.value.length)].id
    const publishDate = new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000)
    const views = Math.floor(Math.random() * 10000)
    const favorites = Math.floor(Math.random() * 1000)
    const shares = Math.floor(Math.random() * 500)
    
    mockArticles.push({
      id: `article_${i}`,
      title: `健康知识文章${i}: 如何保持良好的${i % 2 === 0 ? '饮食习惯' : i % 3 === 0 ? '运动习惯' : i % 5 === 0 ? '睡眠质量' : '心理健康'}`,
      category: categoryId,
      author: `作者${i % 5 + 1}`,
      status: status,
      publishDate: status === 'published' ? publishDate.toLocaleDateString('zh-CN') : '--',
      views: views,
      favorites: favorites,
      shares: shares,
      coverImage: `https://picsum.photos/seed/${i}/800/450`,
      content: `这是一篇关于健康的文章，主要介绍了如何保持良好的生活习惯和健康状态...\n\n### 为什么保持健康很重要\n健康是人生最宝贵的财富，拥有健康的身体才能更好地享受生活和工作。\n\n### 如何保持健康\n1. 均衡饮食\n2. 适量运动\n3. 充足睡眠\n4. 良好心态\n\n希望这篇文章能对您有所帮助。`
    })
  }
  
  return mockArticles
}

// 过滤后的文章列表
const filteredArticles = computed(() => {
  let result = [...articles.value]
  
  // 关键词搜索
  if (searchParams.keyword) {
    const keyword = searchParams.keyword.toLowerCase()
    result = result.filter(article => 
      article.title.toLowerCase().includes(keyword) ||
      article.author.toLowerCase().includes(keyword)
    )
  }
  
  // 分类过滤
  if (searchParams.category !== 'all') {
    result = result.filter(article => article.category === searchParams.category)
  }
  
  // 状态过滤
  if (searchParams.status !== 'all') {
    result = result.filter(article => article.status === searchParams.status)
  }
  
  // 日期范围过滤
  if (searchParams.dateRange.start && searchParams.dateRange.end) {
    const startDate = new Date(searchParams.dateRange.start)
    const endDate = new Date(searchParams.dateRange.end)
    endDate.setHours(23, 59, 59, 999) // 设置为当天结束时间
    
    result = result.filter(article => {
      if (article.status !== 'published') return false
      const publishDate = new Date(article.publishDate)
      return publishDate >= startDate && publishDate <= endDate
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
}

// 重置搜索条件
const resetSearch = () => {
  searchParams.keyword = ''
  searchParams.category = 'all'
  searchParams.status = 'all'
  searchParams.dateRange.start = ''
  searchParams.dateRange.end = ''
  pagination.currentPage = 1
  handleSearch()
}

// 添加新文章
const addNewArticle = () => {
  selectedArticle.value = {
    title: '',
    category: 'diet',
    status: 'draft',
    content: '',
    coverImage: ''
  }
  modalState.addArticle = true
}

// 保存新文章
const saveNewArticle = () => {
  // 在实际应用中，这里应该调用API保存数据
  
  // 模拟保存成功
  const newArticle = {
    ...selectedArticle.value,
    id: `article_${Date.now()}`,
    author: '系统管理员',
    publishDate: selectedArticle.value.status === 'published' ? new Date().toLocaleDateString('zh-CN') : '--',
    views: 0,
    favorites: 0,
    shares: 0
  }
  
  articles.value.unshift(newArticle)
  modalState.addArticle = false
  alert('文章添加成功')
}

// 编辑文章
const editArticle = (article) => {
  selectedArticle.value = { ...article }
  modalState.editArticle = true
}

// 保存文章编辑
const saveArticleEdit = () => {
  // 在实际应用中，这里应该调用API保存数据
  
  // 模拟保存成功
  const index = articles.value.findIndex(a => a.id === selectedArticle.value.id)
  if (index !== -1) {
    if (selectedArticle.value.status === 'published' && !articles.value[index].publishDate) {
      selectedArticle.value.publishDate = new Date().toLocaleDateString('zh-CN')
    }
    articles.value[index] = { ...selectedArticle.value }
  }
  
  modalState.editArticle = false
  alert('文章更新成功')
}

// 查看文章详情
const viewArticleDetail = (article) => {
  selectedArticle.value = { ...article }
  modalState.viewArticle = true
}

// 确认操作
const confirmAction = (actionType, articleId = null) => {
  if (actionType.startsWith('batch') && selectedArticleIds.value.length === 0) {
    alert('请先选择要操作的文章')
    return
  }
  
  confirmActionType.value = actionType
  if (articleId) {
    selectedArticleIds.value = [articleId]
  }
  modalState.confirmAction = true
}

// 执行操作
const executeAction = () => {
  // 在实际应用中，这里应该调用API执行操作
  
  selectedArticleIds.value.forEach(articleId => {
    const article = articles.value.find(a => a.id === articleId)
    if (article) {
      if (confirmActionType.value === 'publish' || confirmActionType.value === 'batchPublish') {
        article.status = 'published'
        if (!article.publishDate) {
          article.publishDate = new Date().toLocaleDateString('zh-CN')
        }
      } else if (confirmActionType.value === 'draft' || confirmActionType.value === 'batchDraft') {
        article.status = 'draft'
      } else if (confirmActionType.value === 'delete' || confirmActionType.value === 'batchDelete') {
        // 在实际应用中，删除操作应该更加谨慎
        articles.value = articles.value.filter(a => a.id !== articleId)
      } else if (confirmActionType.value === 'approve') {
        article.status = 'published'
        if (!article.publishDate) {
          article.publishDate = new Date().toLocaleDateString('zh-CN')
        }
      } else if (confirmActionType.value === 'reject') {
        article.status = 'rejected'
      }
    }
  })
  
  // 清空选中状态
  selectedArticleIds.value = []
  modalState.confirmAction = false
  
  // 更新分页
  pagination.total = articles.value.length
  
  // 提示成功
  let actionName = ''
  if (confirmActionType.value.includes('publish')) actionName = '发布'
  else if (confirmActionType.value.includes('draft')) actionName = '保存为草稿'
  else if (confirmActionType.value.includes('delete')) actionName = '删除'
  else if (confirmActionType.value === 'approve') actionName = '审核通过'
  else if (confirmActionType.value === 'reject') actionName = '驳回'
  
  alert(`成功${actionName}了 ${selectedArticleIds.value.length} 篇文章`)
}

// 切换文章选中状态
const toggleArticleSelection = (articleId, checked) => {
  if (checked) {
    selectedArticleIds.value.push(articleId)
  } else {
    selectedArticleIds.value = selectedArticleIds.value.filter(id => id !== articleId)
  }
}

// 全选/取消全选
const toggleSelectAll = (checked) => {
  if (checked) {
    selectedArticleIds.value = filteredArticles.value.map(article => article.id)
  } else {
    selectedArticleIds.value = []
  }
}

// 检查是否全选
const isAllSelected = computed(() => {
  return filteredArticles.value.length > 0 && 
    selectedArticleIds.value.length === filteredArticles.value.length
})

// 检查单个文章是否被选中
const isArticleSelected = (articleId) => {
  return selectedArticleIds.value.includes(articleId)
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'published': '已发布',
    'draft': '草稿',
    'pending_review': '待审核',
    'rejected': '已驳回'
  }
  return statusMap[status] || status
}

// 获取状态样式
const getStatusClass = (status) => {
  const classMap = {
    'published': 'status-published',
    'draft': 'status-draft',
    'pending_review': 'status-pending',
    'rejected': 'status-rejected'
  }
  return classMap[status] || ''
}

// 获取分类名称
const getCategoryName = (categoryId) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category ? category.name : categoryId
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
  initArticleList()
})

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

// 获取确认消息
const getConfirmMessage = () => {
  if (confirmActionType.value === 'publish' || confirmActionType.value === 'batchPublish') {
    return `确定要${confirmActionType.value === 'publish' ? '发布这篇' : '批量发布选中的 ' + selectedArticleIds.value.length + ' 篇'}文章吗？发布后用户将可以查看。`
  } else if (confirmActionType.value === 'draft' || confirmActionType.value === 'batchDraft') {
    return `确定要将${confirmActionType.value === 'draft' ? '这篇' : '选中的 ' + selectedArticleIds.value.length + ' 篇'}文章转为草稿吗？转为草稿后用户将无法查看。`
  } else if (confirmActionType.value === 'delete' || confirmActionType.value === 'batchDelete') {
    return `确定要删除${confirmActionType.value === 'delete' ? '这篇' : '选中的 ' + selectedArticleIds.value.length + ' 篇'}文章吗？此操作不可撤销。`
  } else if (confirmActionType.value === 'approve') {
    return '确定要审核通过这篇文章吗？审核通过后文章将自动发布。'
  } else if (confirmActionType.value === 'reject') {
    return '确定要驳回这篇文章吗？驳回后作者可以修改并重新提交。'
  }
  return '确定要执行此操作吗？'
}

// 处理封面上传
const handleCoverUpload = (event) => {
  const fileInput = event.target
  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0]
    // 检查文件大小
    if (file.size > 5 * 1024 * 1024) {
      alert('文件大小不能超过5MB')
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
    selectedArticle.value.coverImage = `https://picsum.photos/seed/${Date.now()}/800/450`
  }
}

// 处理登出
const handleLogout = () => {
  userStore.logout()
  router.push('/admin/login')
}
</script>

<template>
  <div class="admin-container">  
    <!-- 主内容区域 -->
    <main class="admin-content">
      <!-- 页面内容 -->
      <div class="page-content">
        <!-- 操作按钮 -->
        <div class="action-buttons">
          <button class="btn primary-btn" @click="addNewArticle">
            <span class="btn-icon">➕</span>
            添加文章
          </button>
          <div class="batch-actions" v-if="selectedArticleIds.length > 0">
            <div class="selected-info">
              已选择 {{ selectedArticleIds.length }} 篇文章
            </div>
            <div class="action-buttons">
              <button class="batch-btn publish-btn" @click="confirmAction('batchPublish')">
                批量发布
              </button>
              <button class="batch-btn draft-btn" @click="confirmAction('batchDraft')">
                批量保存为草稿
              </button>
              <button class="batch-btn delete-btn" @click="confirmAction('batchDelete')">
                批量删除
              </button>
              <button class="batch-btn cancel-btn" @click="selectedArticleIds = []">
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
              placeholder="搜索文章标题/作者"
            />
            <button class="search-btn" @click="handleSearch">
              搜索
            </button>
            <button class="reset-btn" @click="resetSearch">
              重置
            </button>
          </div>
          
          <div class="filter-options">
            <select v-model="searchParams.category" class="filter-select">
              <option value="all">全部分类</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
            
            <select v-model="searchParams.status" class="filter-select">
              <option value="all">全部状态</option>
              <option value="published">已发布</option>
              <option value="draft">草稿</option>
              <option value="pending_review">待审核</option>
              <option value="rejected">已驳回</option>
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
        
        <!-- 文章列表 -->
        <div class="article-list-container">
          <div class="table-wrapper">
            <table class="article-table">
              <thead>
                <tr>
                  <th class="checkbox-col">
                    <input
                      type="checkbox"
                      :checked="isAllSelected"
                      @change="toggleSelectAll($event.target.checked)"
                    />
                  </th>
                  <th>文章ID</th>
                  <th>标题</th>
                  <th>分类</th>
                  <th>作者</th>
                  <th>状态</th>
                  <th>发布日期</th>
                  <th>浏览量</th>
                  <th>收藏量</th>
                  <th>分享量</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="11" class="loading-cell">
                    <div class="loading-spinner"></div>
                    <span>加载中...</span>
                  </td>
                </tr>
                <tr v-else-if="filteredArticles.length === 0">
                  <td colspan="11" class="empty-cell">
                    <div class="empty-icon">📚</div>
                    <div class="empty-text">暂无文章数据</div>
                    <div class="empty-subtext">请尝试调整搜索条件或添加新文章</div>
                  </td>
                </tr>
                <tr v-for="article in filteredArticles" :key="article.id">
                  <td class="checkbox-col">
                    <input
                      type="checkbox"
                      :checked="isArticleSelected(article.id)"
                      @change="toggleArticleSelection(article.id, $event.target.checked)"
                    />
                  </td>
                  <td class="article-id">{{ article.id }}</td>
                  <td class="article-title">
                    <div class="title-content">
                      <span>{{ article.title }}</span>
                    </div>
                  </td>
                  <td class="category">
                    <span class="category-tag">
                      {{ getCategoryName(article.category) }}
                    </span>
                  </td>
                  <td class="author">{{ article.author }}</td>
                  <td>
                    <span class="status-badge" :class="getStatusClass(article.status)">
                      {{ getStatusText(article.status) }}
                    </span>
                  </td>
                  <td class="date">{{ article.publishDate }}</td>
                  <td class="number">{{ article.views }}</td>
                  <td class="number">{{ article.favorites }}</td>
                  <td class="number">{{ article.shares }}</td>
                  <td class="action-col">
                    <button class="action-btn view-btn" @click="viewArticleDetail(article)">
                      查看
                    </button>
                    <button class="action-btn edit-btn" @click="editArticle(article)">
                      编辑
                    </button>
                    <template v-if="article.status === 'draft'">
                      <button class="action-btn publish-btn" @click="confirmAction('publish', article.id)">
                        发布
                      </button>
                    </template>
                    <template v-else-if="article.status === 'published'">
                      <button class="action-btn draft-btn" @click="confirmAction('draft', article.id)">
                        转为草稿
                      </button>
                    </template>
                    <template v-if="article.status === 'pending_review'">
                      <button class="action-btn approve-btn" @click="confirmAction('approve', article.id)">
                        通过
                      </button>
                      <button class="action-btn reject-btn" @click="confirmAction('reject', article.id)">
                        驳回
                      </button>
                    </template>
                    <button class="action-btn delete-btn" @click="confirmAction('delete', article.id)">
                      删除
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 分页 -->
          <div class="pagination" v-if="!loading && filteredArticles.length > 0">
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
    </main>
    
    <!-- 添加文章模态框 -->
    <div v-if="modalState.addArticle" class="modal-overlay" @click="modalState.addArticle = false">
      <div class="modal-content add-article-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">添加健康知识文章</h2>
          <button class="close-btn" @click="modalState.addArticle = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedArticle" class="article-form">
            <div class="form-group">
              <label class="form-label">文章标题 <span class="required">*</span></label>
              <input 
                v-model="selectedArticle.title" 
                type="text" 
                class="form-input"
                placeholder="请输入文章标题"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label">文章分类 <span class="required">*</span></label>
              <select v-model="selectedArticle.category" class="form-select" required>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">封面图片</label>
              <div class="cover-upload-section">
                <div v-if="selectedArticle.coverImage" class="cover-preview">
                  <img :src="selectedArticle.coverImage" alt="封面预览" class="cover-image" />
                  <button class="remove-cover-btn" @click.stop="selectedArticle.coverImage = ''">
                    ×
                  </button>
                </div>
                <div v-else class="cover-upload-placeholder">
                  <span class="upload-icon">🖼️</span>
                  <span class="upload-text">点击上传封面图片</span>
                  <span class="upload-hint">支持JPG、PNG格式，大小不超过5MB</span>
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png" 
                    class="cover-upload-input"
                    @change="handleCoverUpload"
                  />
                </div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">文章内容 <span class="required">*</span></label>
              <div class="editor-container">
                <!-- 简化的编辑器，实际应用中应使用富文本编辑器 -->
                <textarea 
                  v-model="selectedArticle.content" 
                  class="article-editor"
                  placeholder="请输入文章内容，支持Markdown格式"
                  rows="12"
                  required
                ></textarea>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.addArticle = false">取消</button>
          <div class="save-options">
            <button class="btn draft-btn" @click="selectedArticle.status = 'draft'; saveNewArticle">
              保存为草稿
            </button>
            <button class="btn publish-btn" @click="selectedArticle.status = 'published'; saveNewArticle">
              发布文章
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 编辑文章模态框 -->
    <div v-if="modalState.editArticle" class="modal-overlay" @click="modalState.editArticle = false">
      <div class="modal-content edit-article-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">编辑健康知识文章</h2>
          <button class="close-btn" @click="modalState.editArticle = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedArticle" class="article-form">
            <div class="form-group">
              <label class="form-label">文章标题 <span class="required">*</span></label>
              <input 
                v-model="selectedArticle.title" 
                type="text" 
                class="form-input"
                placeholder="请输入文章标题"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label">文章分类 <span class="required">*</span></label>
              <select v-model="selectedArticle.category" class="form-select" required>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">封面图片</label>
              <div class="cover-upload-section">
                <div v-if="selectedArticle.coverImage" class="cover-preview">
                  <img :src="selectedArticle.coverImage" alt="封面预览" class="cover-image" />
                  <button class="remove-cover-btn" @click.stop="selectedArticle.coverImage = ''">
                    ×
                  </button>
                </div>
                <div v-else class="cover-upload-placeholder">
                  <span class="upload-icon">🖼️</span>
                  <span class="upload-text">点击上传封面图片</span>
                  <span class="upload-hint">支持JPG、PNG格式，大小不超过5MB</span>
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png" 
                    class="cover-upload-input"
                    @change="handleCoverUpload"
                  />
                </div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">文章内容 <span class="required">*</span></label>
              <div class="editor-container">
                <!-- 简化的编辑器，实际应用中应使用富文本编辑器 -->
                <textarea 
                  v-model="selectedArticle.content" 
                  class="article-editor"
                  placeholder="请输入文章内容，支持Markdown格式"
                  rows="12"
                  required
                ></textarea>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">文章状态</label>
              <select v-model="selectedArticle.status" class="form-select">
                <option value="published">已发布</option>
                <option value="draft">草稿</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn cancel-btn" @click="modalState.editArticle = false">取消</button>
          <button class="btn save-btn" @click="saveArticleEdit">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 查看文章模态框 -->
    <div v-if="modalState.viewArticle" class="modal-overlay" @click="modalState.viewArticle = false">
      <div class="modal-content view-article-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">文章详情</h2>
          <button class="close-btn" @click="modalState.viewArticle = false">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedArticle" class="article-detail">
            <h1 class="detail-title">{{ selectedArticle.title }}</h1>
            <div class="detail-meta">
              <span class="meta-item">
                <span class="meta-label">分类：</span>
                <span class="meta-value">{{ getCategoryName(selectedArticle.category) }}</span>
              </span>
              <span class="meta-item">
                <span class="meta-label">作者：</span>
                <span class="meta-value">{{ selectedArticle.author }}</span>
              </span>
              <span class="meta-item">
                <span class="meta-label">状态：</span>
                <span class="meta-value">
                  <span class="status-badge" :class="getStatusClass(selectedArticle.status)">
                    {{ getStatusText(selectedArticle.status) }}
                  </span>
                </span>
              </span>
              <span v-if="selectedArticle.publishDate !== '--'" class="meta-item">
                <span class="meta-label">发布日期：</span>
                <span class="meta-value">{{ selectedArticle.publishDate }}</span>
              </span>
              <span class="meta-item">
                <span class="meta-label">浏览量：</span>
                <span class="meta-value">{{ selectedArticle.views }}</span>
              </span>
              <span class="meta-item">
                <span class="meta-label">收藏量：</span>
                <span class="meta-value">{{ selectedArticle.favorites }}</span>
              </span>
              <span class="meta-item">
                <span class="meta-label">分享量：</span>
                <span class="meta-value">{{ selectedArticle.shares }}</span>
              </span>
            </div>
            
            <div v-if="selectedArticle.coverImage" class="detail-cover">
              <img :src="selectedArticle.coverImage" alt="文章封面" class="cover-image" />
            </div>
            
            <div class="detail-content">
              <pre>{{ selectedArticle.content }}</pre>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn" @click="modalState.viewArticle = false">关闭</button>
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
              {{ confirmActionType.includes('delete') ? '⚠️' : confirmActionType.includes('reject') ? '❌' : '📝' }}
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
            :class="confirmActionType.includes('delete') || confirmActionType.includes('reject') ? 'delete-btn' : 'primary-btn'"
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

.publish-btn {
  background-color: #52c41a;
  color: white;
}

.publish-btn:hover {
  background-color: #73d13d;
}

.draft-btn {
  background-color: #faad14;
  color: white;
}

.draft-btn:hover {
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

/* 文章列表容器 */
.article-list-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.table-wrapper {
  overflow-x: auto;
}

.article-table {
  width: 100%;
  border-collapse: collapse;
}

.article-table th,
.article-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.article-table th {
  background-color: #fafafa;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  white-space: nowrap;
}

.article-table td {
  font-size: 14px;
  color: #666;
}

.checkbox-col {
  width: 40px;
  padding: 12px 8px;
}

.article-id {
  font-family: monospace;
  color: #999;
}

.article-title {
  max-width: 300px;
}

.title-content {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.category-tag {
  display: inline-block;
  padding: 4px 12px;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.status-published {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.status-draft {
  background-color: #f5f5f5;
  color: #999;
  border: 1px solid #d9d9d9;
}

.status-pending {
  background-color: #fffbe6;
  color: #faad14;
  border: 1px solid #ffe58f;
}

.status-rejected {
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
  width: 250px;
  white-space: nowrap;
}

.action-btn {
  padding: 4px 8px;
  margin-right: 4px;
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

/* 加载和空状态 */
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

.add-article-modal,
.edit-article-modal {
  width: 800px;
}

.view-article-modal {
  width: 900px;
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

/* 文章表单样式 */
.article-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.required {
  color: #ff4d4f;
}

.form-input,
.form-select {
  padding: 10px 16px;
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

/* 封面上传样式 */
.cover-upload-section {
  position: relative;
}

.cover-preview {
  position: relative;
  width: 100%;
  max-width: 400px;
  height: 225px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  overflow: hidden;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-cover-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border: none;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border-radius: 50%;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.remove-cover-btn:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

.cover-upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 400px;
  height: 225px;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  background-color: #fafafa;
  cursor: pointer;
  transition: all 0.3s;
}

.cover-upload-placeholder:hover {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.upload-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.upload-text {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.upload-hint {
  font-size: 12px;
  color: #999;
}

.cover-upload-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

/* 编辑器样式 */
.editor-container {
  position: relative;
}

.article-editor {
  width: 100%;
  padding: 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.article-editor:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

/* 保存选项 */
.save-options {
  display: flex;
  gap: 12px;
}

.save-btn {
  background-color: #52c41a;
  color: white;
}

.save-btn:hover {
  background-color: #73d13d;
}

/* 文章详情样式 */
.article-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  margin: 0;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
}

.meta-label {
  color: #999;
}

.meta-value {
  color: #333;
}

.detail-cover {
  width: 100%;
  border-radius: 6px;
  overflow: hidden;
}

.detail-content {
  font-size: 16px;
  line-height: 1.8;
  color: #333;
  white-space: pre-wrap;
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

/* 响应式设计 */
@media (max-width: 1200px) {
  .admin-sidebar {
    width: 200px;
  }
  
  .add-article-modal,
  .edit-article-modal,
  .view-article-modal {
    width: 90%;
  }
  
  .action-col {
    width: 200px;
  }
  
  .action-btn {
    padding: 3px 6px;
    font-size: 11px;
    margin-right: 2px;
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
  
  .article-table th,
  .article-table td {
    padding: 8px 12px;
    font-size: 12px;
  }
  
  .detail-meta {
    flex-direction: column;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .page-content {
    padding: 12px;
  }
  
  .search-filter-section,
  .article-list-container {
    border-radius: 6px;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
  
  .save-options {
    flex-direction: column;
  }
}
</style>