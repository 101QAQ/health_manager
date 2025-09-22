<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../store/user'
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()

// 检查登录状态
if (!userStore.getIsLoggedIn) {
  router.push('/login')
}

// 文章分类
const categories = [
  { id: 'all', name: '全部' },
  { id: 'diet', name: '饮食健康' },
  { id: 'exercise', name: '运动健康' },
  { id: 'prevention', name: '疾病预防' },
  { id: 'mental', name: '心理健康' },
  { id: 'lifestyle', name: '生活方式' }
]

// 搜索关键词
const searchKeyword = ref('')

// 当前分类
const currentCategory = ref('all')

// 模拟文章数据
const articles = ref([
  {
    id: 1,
    title: '科学饮食：平衡膳食的重要性',
    content: '平衡膳食是健康生活的基础，本文介绍了如何科学搭配膳食，摄入各类营养素...',
    category: 'diet',
    author: '营养师 李婷',
    publishDate: '2024-04-15',
    readCount: 1245,
    image: 'https://picsum.photos/id/292/300/200',
    isFavorite: false
  },
  {
    id: 2,
    title: '每日30分钟有氧运动对身体的益处',
    content: '有氧运动可以提高心肺功能，增强免疫力，本文详细介绍了有氧运动的各种好处...',
    category: 'exercise',
    author: '健身教练 王明',
    publishDate: '2024-04-10',
    readCount: 982,
    image: 'https://picsum.photos/id/176/300/200',
    isFavorite: true
  },
  {
    id: 3,
    title: '春季如何预防流感和其他常见疾病',
    content: '春季是流感高发季节，本文提供了一系列预防措施，帮助您和家人度过健康的春季...',
    category: 'prevention',
    author: '医生 张伟',
    publishDate: '2024-03-28',
    readCount: 1567,
    image: 'https://picsum.photos/id/96/300/200',
    isFavorite: false
  },
  {
    id: 4,
    title: '工作压力大？这些方法帮你缓解焦虑',
    content: '现代生活节奏快，工作压力大，本文介绍了几种简单有效的缓解焦虑和压力的方法...',
    category: 'mental',
    author: '心理咨询师 刘芳',
    publishDate: '2024-04-05',
    readCount: 2134,
    image: 'https://picsum.photos/id/119/300/200',
    isFavorite: false
  },
  {
    id: 5,
    title: '良好睡眠习惯的养成与睡眠质量的提升',
    content: '睡眠对身体健康至关重要，本文介绍了如何养成良好的睡眠习惯，提高睡眠质量...',
    category: 'lifestyle',
    author: '健康管理师 陈强',
    publishDate: '2024-04-01',
    readCount: 1876,
    image: 'https://picsum.photos/id/1069/300/200',
    isFavorite: false
  },
  {
    id: 6,
    title: '适合中老年人的温和运动方式推荐',
    content: '中老年人需要选择适合自己的运动方式，本文推荐了几种温和且有效的运动项目...',
    category: 'exercise',
    author: '健身教练 王明',
    publishDate: '2024-03-25',
    readCount: 876,
    image: 'https://picsum.photos/id/26/300/200',
    isFavorite: true
  }
])

// 过滤后的文章列表
const filteredArticles = computed(() => {
  let result = [...articles.value]
  
  // 按分类过滤
  if (currentCategory.value !== 'all') {
    result = result.filter(article => article.category === currentCategory.value)
  }
  
  // 按关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(article => 
      article.title.toLowerCase().includes(keyword) || 
      article.content.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

// 切换分类
const changeCategory = (categoryId) => {
  currentCategory.value = categoryId
}

// 收藏/取消收藏文章
const toggleFavorite = (articleId) => {
  const article = articles.value.find(a => a.id === articleId)
  if (article) {
    article.isFavorite = !article.isFavorite
  }
}

// 分享文章
const shareArticle = (articleId) => {
  const article = articles.value.find(a => a.id === articleId)
  if (article) {
    // 这里可以实现实际的分享逻辑，这里只是模拟
    alert(`分享文章：${article.title}\n\n由于浏览器安全限制，实际分享功能需要在真实环境中实现`)
  }
}

// 查看文章详情
const viewArticleDetail = (articleId) => {
  // 实际项目中可以跳转到文章详情页
  alert(`查看文章ID：${articleId} 的详情`)
}

// 搜索文章
const searchArticles = () => {
  // 搜索逻辑已经在computed中实现
  console.log(`搜索关键词：${searchKeyword.value}`)
}

// 组件挂载时检查收藏状态（从localStorage或其他存储中恢复）
onMounted(() => {
  // 实际项目中可以从localStorage或API加载用户的收藏状态
  console.log('健康知识库组件已加载')
})
</script>

<template>
  <div class="knowledge-base-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>健康知识库</h1>
      <p>探索科学健康知识，拥抱健康生活方式</p>
    </div>

    <!-- 搜索和筛选区域 -->
    <div class="search-filter-section">
      <div class="search-box">
        <input 
          type="text" 
          v-model="searchKeyword" 
          placeholder="搜索健康知识文章..."
          @keyup.enter="searchArticles"
          class="search-input"
        />
        <button @click="searchArticles" class="search-btn">
          🔍 搜索
        </button>
      </div>
      
      <div class="category-tabs">
        <button 
          v-for="category in categories" 
          :key="category.id"
          :class="['category-tab', { active: currentCategory === category.id }]"
          @click="changeCategory(category.id)"
        >
          {{ category.name }}
        </button>
      </div>
    </div>

    <!-- 文章列表 -->
    <div class="article-list">
      <div v-if="filteredArticles.length === 0" class="no-articles">
        <p>没有找到符合条件的文章</p>
      </div>
      
      <div v-for="article in filteredArticles" :key="article.id" class="article-card">
        <div class="article-image">
          <img :src="article.image" :alt="article.title" class="article-thumbnail" />
        </div>
        <div class="article-content">
          <div class="article-header">
            <h3 class="article-title" @click="viewArticleDetail(article.id)">{{ article.title }}</h3>
            <div class="article-actions">
              <button 
                @click.stop="toggleFavorite(article.id)" 
                class="action-btn favorite-btn"
                :class="{ active: article.isFavorite }"
                title="收藏文章"
              >
                {{ article.isFavorite ? '❤️' : '🤍' }} 收藏
              </button>
              <button 
                @click.stop="shareArticle(article.id)" 
                class="action-btn share-btn"
                title="分享文章"
              >
                📤 分享
              </button>
            </div>
          </div>
          <p class="article-excerpt">{{ article.content }}</p>
          <div class="article-meta">
            <span class="article-author">{{ article.author }}</span>
            <span class="article-date">{{ article.publishDate }}</span>
            <span class="article-views">👁️ {{ article.readCount }}</span>
            <span class="article-category">{{ categories.find(c => c.id === article.category)?.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.knowledge-base-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 28px;
  color: #1f2937;
  margin-bottom: 10px;
}

.page-header p {
  font-size: 16px;
  color: #6b7280;
}

/* 搜索和筛选区域 */
.search-filter-section {
  margin-bottom: 30px;
}

.search-box {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.search-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search-btn {
  padding: 12px 24px;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.search-btn:hover {
  background-color: #2563eb;
}

/* 分类标签 */
.category-tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.category-tab {
  padding: 8px 16px;
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-tab:hover {
  background-color: #e5e7eb;
}

.category-tab.active {
  background-color: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

/* 文章列表 */
.article-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

.no-articles {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  color: #6b7280;
}

/* 文章卡片 */
.article-card {
  display: flex;
  flex-direction: column;
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.article-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.article-image {
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.article-thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.article-card:hover .article-thumbnail {
  transform: scale(1.05);
}

.article-content {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.article-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.article-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  cursor: pointer;
  flex: 1;
  margin-right: 10px;
}

.article-title:hover {
  color: #3b82f6;
}

.article-actions {
  display: flex;
  gap: 5px;
}

.action-btn {
  padding: 4px 8px;
  background: none;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background-color: #f3f4f6;
}

.favorite-btn.active {
  background-color: #fee2e2;
  border-color: #f87171;
  color: #dc2626;
}

.share-btn:hover {
  background-color: #dbeafe;
  border-color: #93c5fd;
}

.article-excerpt {
  font-size: 14px;
  color: #4b5563;
  line-height: 1.6;
  margin-bottom: 15px;
  flex: 1;
}

.article-meta {
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: #6b7280;
  flex-wrap: wrap;
}

.article-category {
  background-color: #f3f4f6;
  padding: 2px 8px;
  border-radius: 4px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .knowledge-base-container {
    padding: 10px;
  }
  
  .article-list {
    grid-template-columns: 1fr;
  }
  
  .search-box {
    flex-direction: column;
  }
  
  .search-btn {
    width: 100%;
  }
}
</style>