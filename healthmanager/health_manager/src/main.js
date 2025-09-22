import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import LoginView from './views/LoginView.vue'
import RegisterView from './views/RegisterView.vue'
import DashboardView from './views/DashboardView.vue'
import HealthDataView from './views/HealthDataView.vue'
import HealthPlanView from './views/HealthPlanView.vue'
import HealthReportView from './views/HealthReportView.vue'
import UserInfoView from './views/UserInfoView.vue'
import ConsultationView from './views/ConsultationView.vue'
import DataAnalysisView from './views/DataAnalysisView.vue'
import AlertView from './views/AlertView.vue'
import KnowledgeBaseView from './views/KnowledgeBaseView.vue'
import { useUserStore } from './store/user.js'

// 管理员页面
import AdminLoginView from './views/AdminLoginView.vue'
import AdminDashboard from './views/AdminDashboard.vue'
import AdminUserManagementView from './views/AdminUserManagementView.vue'
import AdminKnowledgeManagementView from './views/AdminKnowledgeManagementView.vue'
import AdminDoctorManagementView from './views/AdminDoctorManagementView.vue'
import AdminUserDataStats from './views/AdminUserDataStats.vue'
import AdminHealthDataStats from './views/AdminHealthDataStats.vue'
import AdminSystemStats from './views/AdminSystemStats.vue'
import AdminReportAnalysis from './views/AdminReportAnalysis.vue'
import UserLayout from './layouts/UserLayout.vue'

// 路由配置
const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView
  },
  // 用户布局路由
  {
    path: '',
    component: UserLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '/dashboard',
        name: 'dashboard',
        component: DashboardView
      },
      {
        path: '/health-data',
        name: 'healthData',
        component: HealthDataView
      },
      {
        path: '/health-plan',
        name: 'healthPlan',
        component: HealthPlanView
      },
      {
        path: '/health-report',
        name: 'healthReport',
        component: HealthReportView
      },
      {
        path: '/user-info',
        name: 'userInfo',
        component: UserInfoView
      },
      {
        path: '/consultation',
        name: 'consultation',
        component: ConsultationView
      },
      {
        path: '/data-analysis',
        name: 'dataAnalysis',
        component: DataAnalysisView
      },
      {
        path: '/alert',
        name: 'alert',
        component: AlertView
      },
      {
        path: '/knowledge-base',
        name: 'knowledgeBase',
        component: KnowledgeBaseView
      }
    ]
  },
  // 管理员登录路由（不使用布局）
  {
    path: '/admin/login',
    name: 'adminLogin',
    component: AdminLoginView
  },
  // 管理员路由（使用AdminLayout布局）
  {
    path: '/admin',
    name: 'admin',
    component: () => import('./layouts/AdminLayout.vue'),
    children: [
      {
        path: 'dashboard',
        name: 'adminDashboard',
        component: AdminDashboard
      },
      {
        path: 'users',
        name: 'adminUsers',
        component: AdminUserManagementView
      },
      {
        path: 'knowledge',
        name: 'adminKnowledge',
        component: AdminKnowledgeManagementView
      },
      {
        path: 'doctors',
        name: 'adminDoctors',
        component: AdminDoctorManagementView
      },
      {
        path: 'system',
        name: 'adminSystem',
        redirect: '/admin/system/basic',
        children: [
          {
            path: 'basic',
            name: 'adminBasicConfig',
            component: () => import('./views/AdminBasicConfig.vue')
          },
          {
            path: 'permission',
            name: 'adminPermissionConfig',
            component: () => import('./views/AdminPermissionConfig.vue')
          },
          {
            path: 'notification',
            name: 'adminNotificationConfig',
            component: () => import('./views/AdminNotificationConfig.vue')
          },
          {
            path: 'backup',
            name: 'adminBackupConfig',
            component: () => import('./views/AdminBackupConfig.vue')
          }
        ]
      },
      {
          path: 'analytics',
          name: 'adminAnalytics',
          component: DataAnalysisView
        },
        {
          path: 'analytics/user',
          name: 'adminAnalyticsUser',
          component: AdminUserDataStats
        },
        {
          path: 'analytics/health',
          name: 'adminAnalyticsHealth',
          component: AdminHealthDataStats
        },
        {
          path: 'analytics/operation',
          name: 'adminAnalyticsOperation',
          component: AdminSystemStats
        },
        {
          path: 'analytics/reports',
          name: 'adminAnalyticsReports',
          component: AdminReportAnalysis
        }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 全局路由导航守卫
router.beforeEach((to, from, next) => {
  // 从store中获取用户登录状态
  const userStore = useUserStore()
  
  // 检查是否需要认证
  const requiresAuth = to.matched.some(record => record.meta && record.meta.requiresAuth)
  
  // 检查登录状态
  const isLoggedIn = userStore.getIsLoggedIn
  
  if (requiresAuth && !isLoggedIn) {
    // 需要认证但未登录，跳转到登录页
    next('/login')
  } else {
    // 不需要认证或已登录，允许访问
    next()
  }
})

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.use(router)
app.use(ElementPlus)
app.mount('#app')
