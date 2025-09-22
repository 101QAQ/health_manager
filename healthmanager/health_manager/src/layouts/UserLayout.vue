<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

// 安全退出登录
const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}

// 用户信息
const userInfo = ref({
  name: '张健康',
  role: '普通用户'
})

// 导航到其他功能页面
const navigateTo = (route) => {
  router.push(route)
}

// 导航菜单项
const menuItems = [
  {
    path: '/dashboard',
    icon: '📊',
    text: '数据概览',
    isActive: false,
    isWarning: false
  },
  {
    path: '/user-info',
    icon: '👤',
    text: '个人信息',
    isActive: false,
    isWarning: false
  },
  {
    path: '/health-data',
    icon: '📝',
    text: '健康数据记录',
    isActive: false,
    isWarning: false
  },
  {
    path: '/data-analysis',
    icon: '📈',
    text: '数据统计分析',
    isActive: false,
    isWarning: false
  },
  {
    path: '/health-report',
    icon: '📋',
    text: '健康报告',
    isActive: false,
    isWarning: false
  },
  {
    path: '/health-plan',
    icon: '📅',
    text: '我的健康计划',
    isActive: false,
    isWarning: false
  },
  {
    path: '/consultation',
    icon: '💬',
    text: '在线咨询',
    isActive: false,
    isWarning: false
  },
  {
      path: '/knowledge-base',
      icon: '📚',
      text: '健康知识库',
      isActive: false,
      isWarning: false
    },
  // 删除系统设置导航项
  { 
    path: '/alert',
    icon: '⚠️',
    text: '健康预警',
    isActive: false,
    isWarning: true,
    badge: 3
  }
]

// 设置当前活动路由项
const setActiveRoute = () => {
  const currentPath = router.currentRoute.value.path
  menuItems.forEach(item => {
    item.isActive = item.path === currentPath
  })
}

// 组件挂载时设置初始活动路由
onMounted(() => {
  setActiveRoute()
})

// 监听路由变化，更新活动路由
watch(
  () => router.currentRoute.value.path,
  () => {
    setActiveRoute()
  }
)
</script>

<template>
  <div class="dashboard-container">
    <!-- 侧边栏导航 -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="app-logo">
          <span class="logo-icon">💙</span>
          <span class="logo-text">健康管理系统</span>
        </div>
      </div>
      
      <nav class="nav-menu">
        <ul>
          <li v-for="(item, index) in menuItems" :key="index" :class="['nav-item', { active: item.isActive, warning: item.isWarning }]">
            <a href="#" class="nav-link" @click.prevent="navigateTo(item.path)">
              <span class="nav-icon">{{ item.icon }}</span>
              <span class="nav-text">{{ item.text }}</span>
              <span v-if="item.badge" class="alert-badge">{{ item.badge }}</span>
            </a>
          </li>
        </ul>
      </nav>
      
      <!-- 退出登录按钮 -->
      <div class="sidebar-footer">
        <button class="logout-btn" @click="handleLogout">
          <span class="logout-icon">🚪</span>
          <span class="logout-text">退出登录</span>
        </button>
      </div>
    </aside>
    
    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 顶部导航栏 -->
      <header class="main-header">
        <div class="header-left">
          <div class="search-box">
            <input type="text" placeholder="搜索功能或帮助..." class="search-input" />
          </div>
        </div>
        <div class="header-right">
          <button class="header-btn notification-btn">
            <span class="btn-icon">🔔</span>
            <span class="notification-badge">5</span>
          </button>
          <button class="header-btn message-btn">
            <span class="btn-icon">📩</span>
            <span class="message-badge">2</span>
          </button>
          <div class="user-profile" style="cursor: pointer;" title="用户信息">
            <span class="user-avatar">{{ userInfo.name.charAt(0) }}</span>
            <div class="user-info">
              <span class="user-name">{{ userInfo.name }}</span>
              <span class="user-role">{{ userInfo.role }}</span>
            </div>
          </div>
        </div>
      </header>
      
      <!-- 动态内容区域 -->
      <div class="router-view-container">
        <router-view />
      </div>
    </main>
  </div>
</template>

<style scoped>
/* 整体布局 */
.dashboard-container {
  width: 100%;
  height: 100vh;
  background-color: #f0f5f5;
  overflow: auto;
}

/* 侧边栏样式 */
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: 220px;
  background-color: #1f2937;
  color: #f9fafb;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #374151;
}

.app-logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
}

/* 导航菜单样式 */
.nav-menu {
  flex: 1;
  padding: 20px 0;
}

.nav-menu ul {
  list-style: none;
}

.nav-item {
  margin-bottom: 5px;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #d1d5db;
  text-decoration: none;
  transition: all 0.3s ease;
  border-radius: 0 20px 20px 0;
}

.nav-link:hover {
  background-color: #374151;
  color: #f9fafb;
}

.nav-item.active .nav-link {
  background-color: #3b82f6;
  color: #ffffff;
}

.nav-item.warning .nav-link {
  position: relative;
}

.alert-badge {
  background-color: #ef4444;
  color: white;
  border-radius: 10px;
  padding: 2px 8px;
  font-size: 12px;
  margin-left: auto;
}

.nav-icon {
  margin-right: 10px;
  font-size: 16px;
}

.nav-text {
  font-size: 14px;
}

/* 主内容区域样式 */
.main-content {
  margin-left: 220px;
  width: calc(100% - 220px);
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f0f5f5;
}

/* 路由视图容器样式 - 允许内容滚动 */
.main-content > .router-view-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

/* 顶部导航栏样式 */
.main-header {
  background-color: #ffffff;
  padding: 15px 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.header-left {
  flex: 1;
}

.search-box {
  max-width: 400px;
}

.search-input {
  width: 100%;
  padding: 8px 15px;
  border: 1px solid #d1d5db;
  border-radius: 20px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  position: relative;
  color: #4b5563;
  transition: color 0.3s ease;
}

.header-btn:hover {
  color: #1f2937;
}

.btn-icon {
  font-size: 18px;
}

.notification-badge,
.message-badge {
  position: absolute;
  top: 0;
  right: 0;
  background-color: #ef4444;
  color: white;
  border-radius: 10px;
  padding: 2px 6px;
  font-size: 10px;
  font-weight: bold;
}

/* 侧边栏底部退出按钮样式 */
.sidebar-footer {
  padding: 20px;
  border-top: 1px solid #374151;
}

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px;
  background-color: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background-color: rgba(239, 68, 68, 0.2);
  color: #dc2626;
}

.logout-icon {
  font-size: 16px;
}

/* 用户头像样式 */
.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px;
  border-radius: 8px;
  transition: background-color 0.3s ease;
}

.user-profile:hover {
  background-color: #f3f4f6;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background-color: #3b82f6;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}

.user-role {
  font-size: 12px;
  color: #6b7280;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .sidebar {
    width: 60px;
  }
  
  .logo-text,
  .nav-text {
    display: none;
  }
  
  .nav-link {
    justify-content: center;
  }
  
  .nav-icon {
    margin-right: 0;
  }
}
</style>