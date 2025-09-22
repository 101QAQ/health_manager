<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../store/user'
import { ElMenu, ElMenuItem, ElSubMenu, ElMenuItemGroup } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 检查登录状态和权限
onMounted(() => {
  if (!userStore.getIsLoggedIn || userStore.getUserInfo?.role !== 'admin') {
    router.push('/admin/login')
  }
})

// 管理员信息
const adminName = ref(userStore.getUserInfo?.username || 'admin')

// 通知面板显示状态
const showNotifications = ref(false)

// 未读通知数量
const unreadNotifications = ref(3)

// 模拟通知数据
const notifications = ref([
  {
    id: 1,
    icon: '👤',
    title: '张三完成了个人信息填写',
    time: '10分钟前'
  },
  {
    id: 2,
    icon: '📊',
    title: '今日新增了3位用户',
    time: '1小时前'
  },
  {
    id: 3,
    icon: '🔔',
    title: '系统维护通知',
    time: '2小时前'
  }
])

// 菜单项配置
const menuItems = [
  {
    path: '/admin/dashboard',
    icon: '📊',
    text: '仪表盘',
    index: '1'
  },
  {
    path: '/admin/users',
    icon: '👥',
    text: '用户管理',
    index: '2'
  },
  {
    path: '/admin/knowledge',
    icon: '📚',
    text: '健康知识管理',
    index: '3'
  },
  {
    path: '/admin/doctors',
    icon: '👨‍⚕️',
    text: '医生管理',
    index: '4'
  },
  {
    index: '5',
    icon: '⚙️',
    text: '系统配置',
    children: [
      {
        path: '/admin/system/basic',
        text: '基础配置',
        index: '5-1'
      },
      {
        path: '/admin/system/permission',
        text: '权限配置',
        index: '5-2'
      },
      {
        path: '/admin/system/notification',
        text: '通知配置',
        index: '5-3'
      },
      {
        path: '/admin/system/backup',
        text: '数据备份与恢复',
        index: '5-4'
      }
    ]
  }
]

// 导航到指定页面
const navigateTo = (path) => {
  router.push(path)
}

// 处理登出
const handleLogout = () => {
  userStore.logout()
  router.push('/admin/login')
}

// 切换通知面板显示
const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
}

// 获取当前页面标题
  const pageTitle = computed(() => {
    // 根据当前路由返回对应的页面标题
    const titles = {
      '/admin/dashboard': '仪表盘',
      '/admin/users': '用户管理',
      '/admin/knowledge': '健康知识管理',
      '/admin/doctors': '医生管理',
      '/admin/system/basic': '基础配置',
      '/admin/system/permission': '权限配置',
      '/admin/system/notification': '通知配置',
      '/admin/system/backup': '数据备份与恢复',
      '/admin/analytics': '数据统计分析',
      '/admin/analytics/user': '用户数据统计',
      '/admin/analytics/health': '健康数据统计',
      '/admin/analytics/operation': '系统运营统计',
      '/admin/analytics/reports': '数据报表生成'
    }
    
    // 处理子路由
    for (const key in titles) {
      if (route.path === key) {
        return titles[key]
      }
    }
    
    return '健康管理系统'
  })

// 格式化当前日期
const formatCurrentDate = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const weekday = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()]
  return `${year}-${month}-${day} 星期${weekday}`
})


</script>

<template>
  <div class="admin-layout">
    <!-- 侧边栏导航 -->
    <aside class="admin-sidebar">
      <div class="sidebar-header">
        <div class="admin-logo">
          <span class="logo-icon">⚙️</span>
          <span class="logo-text">健康管理系统</span>
        </div>
        <div class="admin-info">
          <div class="admin-avatar">{{ adminName.charAt(0).toUpperCase() }}</div>
          <div class="admin-details">
            <div class="admin-name">{{ adminName }}</div>
            <div class="admin-role">超级管理员</div>
          </div>
        </div>
      </div>
      
      <nav class="nav-menu">
        <el-menu 
          default-active="1" 
          class="el-menu-vertical-demo"
          text-color="#fff"
          active-text-color="#ffd04b"
          background-color="transparent"
          router
        >
          <!-- 菜单项 -->
          <template v-for="menuItem in menuItems" :key="menuItem.index">
            <!-- 普通菜单项 -->
            <el-menu-item 
              v-if="!menuItem.children"
              :index="menuItem.path"
              :route="{ path: menuItem.path }"
            >
              <span class="nav-icon">{{ menuItem.icon }}</span>
              <span>{{ menuItem.text }}</span>
            </el-menu-item>
            
            <!-- 带下拉菜单的菜单项 -->
            <el-sub-menu v-else :index="menuItem.index">
              <template #title>
                <span class="nav-icon">{{ menuItem.icon }}</span>
                <span>{{ menuItem.text }}</span>
              </template>
              <el-menu-item 
                v-for="child in menuItem.children" 
                :key="child.index"
                :index="child.path"
                :route="{ path: child.path }"
              >
                <span>{{ child.text }}</span>
              </el-menu-item>
            </el-sub-menu>
          </template>
          
          <!-- 数据统计分析 - 带分组的下拉菜单 -->
          <el-sub-menu index="6">
            <template #title>
              <span class="nav-icon">📈</span>
              <span>数据统计分析</span>
            </template>
            
            <!-- 分组一 -->
            <el-menu-item-group title="用户与健康数据">
              <el-menu-item index="/admin/analytics/user" :route="{ path: '/admin/analytics/user' }">
                <span>用户数据统计</span>
              </el-menu-item>
              <el-menu-item index="/admin/analytics/health" :route="{ path: '/admin/analytics/health' }">
                <span>健康数据统计</span>
              </el-menu-item>
            </el-menu-item-group>
            
            <!-- 分组二 -->
            <el-menu-item-group title="系统统计">
              <el-menu-item index="/admin/analytics/operation" :route="{ path: '/admin/analytics/operation' }">
                <span>系统运营统计</span>
              </el-menu-item>
            </el-menu-item-group>
            
            <!-- 嵌套子菜单 -->
            <el-sub-menu index="6-1">
              <template #title>
                <span>报表与分析</span>
              </template>
              <el-menu-item index="/admin/analytics/reports" :route="{ path: '/admin/analytics/reports' }">
                <span>数据报表生成</span>
              </el-menu-item>
            </el-sub-menu>
          </el-sub-menu>
        </el-menu>
      </nav>
      
      <div class="sidebar-footer">
        <button class="logout-btn" @click="handleLogout">
          <span class="logout-icon">🚪</span>
          <span class="logout-text">退出登录</span>
        </button>
      </div>
    </aside>
    
    <!-- 主内容区域 -->
    <main class="admin-content">
      <!-- 顶部导航栏 -->
      <header class="admin-header">
        <div class="header-left">
          <h1 class="page-title">{{ pageTitle }}</h1>
          <div class="current-date">{{ formatCurrentDate }}</div>
        </div>
        <div class="header-right">
          <button class="notification-btn" @click="toggleNotifications">
            <span class="notification-icon">🔔</span>
            <span v-if="unreadNotifications > 0" class="notification-badge">{{ unreadNotifications }}</span>
          </button>
          <button class="settings-btn">
            <span class="settings-icon">⚙️</span>
          </button>
          <div class="user-profile" style="cursor: pointer;" title="用户信息">
            <span class="user-avatar">{{ adminName.charAt(0).toUpperCase() }}</span>
            <div class="user-info">
              <span class="user-name">{{ adminName }}</span>
              <span class="user-role">超级管理员</span>
            </div>
          </div>
        </div>
      </header>
      

      
      <!-- 页面内容 -->
      <div class="page-content">
        <router-view />
      </div>
    </main>
    
    <!-- 通知面板 -->
    <div v-if="showNotifications" class="notification-panel">
      <div class="notification-header">
        <h3>通知</h3>
        <button class="close-notification" @click="toggleNotifications">&times;</button>
      </div>
      <div class="notification-list">
        <div v-for="notification in notifications" :key="notification.id" class="notification-item">
          <div class="notification-icon">{{ notification.icon }}</div>
          <div class="notification-content">
            <div class="notification-title">{{ notification.title }}</div>
            <div class="notification-time">{{ notification.time }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 管理后台布局 */
.admin-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
}

/* 侧边栏样式 */
.admin-sidebar {
  width: 240px;
  background-color: #1890ff;
  color: white;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}

.sidebar-header {
  padding: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.admin-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
}

.admin-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.admin-avatar {
  width: 40px;
  height: 40px;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 16px;
}

.admin-details {
  flex: 1;
}

.admin-name {
  font-size: 14px;
  font-weight: 500;
}

.admin-role {
  font-size: 12px;
  opacity: 0.8;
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
  position: relative;
}

.nav-item.active .nav-link {
  background-color: rgba(255, 255, 255, 0.2);
}

.nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 24px;
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  transition: all 0.3s;
  cursor: pointer;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
}

.nav-link.active {
  color: white;
}

.nav-icon {
  font-size: 18px;
}

.nav-text {
  font-size: 14px;
  flex: 1;
}

.submenu-arrow {
  font-size: 12px;
  transition: transform 0.3s;
}

.sidebar-footer {
  padding: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.logout-btn {
  width: 100%;
  padding: 12px;
  background-color: transparent;
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s;
}

.logout-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

/* 主内容区域样式 */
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
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.current-date {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.notification-btn,
.settings-btn {
  width: 40px;
  height: 40px;
  border: none;
  background-color: transparent;
  cursor: pointer;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  position: relative;
}

.notification-btn:hover,
.settings-btn:hover {
  background-color: #f0f0f0;
}

.notification-icon,
.settings-icon {
  font-size: 20px;
  color: #666;
}

.notification-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 16px;
  height: 16px;
  background-color: #ff4d4f;
  color: white;
  font-size: 12px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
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
  font-size: 12px;
}

.user-info {
  display: flex;
  flex-direction: column;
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

/* 二级导航栏样式 */
.secondary-nav {
  background-color: #1890ff;
  border-bottom: 1px solid #f0f0f0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}

.secondary-nav-items {
  display: flex;
  padding: 0 24px;
}

.secondary-nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s;
}

.secondary-nav-item:hover {
  color: white;
  background-color: rgba(255, 255, 255, 0.1);
}

.secondary-nav-item.active {
  color: white;
  background-color: rgba(255, 255, 255, 0.2);
  font-weight: 500;
}

/* 页面内容样式 */
.page-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: #f5f5f5;
}

/* 通知面板样式 */
.notification-panel {
  position: absolute;
  top: 70px;
  right: 24px;
  width: 360px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.notification-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.close-notification {
  width: 24px;
  height: 24px;
  border: none;
  background-color: transparent;
  cursor: pointer;
  font-size: 20px;
  color: #999;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s;
}

.close-notification:hover {
  background-color: #f0f0f0;
  color: #666;
}

.notification-list {
  max-height: 400px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.3s;
}

.notification-item:hover {
  background-color: #f5f5f5;
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-icon {
  font-size: 20px;
  margin-top: 2px;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.notification-time {
  font-size: 12px;
  color: #999;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .admin-sidebar {
    width: 200px;
  }
}

@media (max-width: 768px) {
  .admin-sidebar {
    width: 60px;
  }
  
  .logo-text,
  .nav-text,
  .admin-details,
  .logout-text {
    display: none;
  }
  
  .nav-link {
    justify-content: center;
    padding: 14px 10px;
  }
  
  .secondary-nav-items {
    padding: 0 10px;
  }
  
  .secondary-nav-item {
    padding: 16px 12px;
    font-size: 12px;
  }
  
  .secondary-nav-item .nav-text {
    display: none;
  }
  
  .notification-panel {
    width: 90%;
    right: 5%;
    left: 5%;
  }
}
</style>
