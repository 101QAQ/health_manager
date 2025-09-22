import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    isLoggedIn: false,
    isAdmin: false,
    userInfo: null,
    token: null,
    adminToken: null
  }),

  getters: {
    getUserInfo: (state) => state.userInfo,
    getToken: (state) => state.token,
    getAdminToken: (state) => state.adminToken,
    getIsLoggedIn: (state) => state.isLoggedIn,
    getIsAdmin: (state) => state.isLoggedIn && state.isAdmin
  },

  actions: {
    // 用户登录
    login(userData) {
      try {
        // 这里可以添加实际的登录逻辑，比如调用API
        // 模拟登录成功
        this.isLoggedIn = true
        this.isAdmin = false
        this.userInfo = userData
        this.token = 'mock-jwt-token-' + Date.now()
        this.adminToken = null
        
        // 保存到localStorage
        if (userData.rememberMe) {
          localStorage.setItem('userToken', this.token)
          localStorage.setItem('userInfo', JSON.stringify(userData))
          localStorage.setItem('isAdmin', 'false')
        }
        
        console.log('登录成功:', this.userInfo)
        return true
      } catch (error) {
        console.error('登录失败:', error)
        this.logout()
        return false
      }
    },
    
    // 管理员登录
    adminLogin(adminData) {
      try {
        // 这里可以添加实际的管理员登录逻辑，比如调用API
        // 模拟管理员登录成功
        this.isLoggedIn = true
        this.isAdmin = true
        this.userInfo = adminData
        this.token = null
        this.adminToken = 'mock-admin-token-' + Date.now()
        
        // 保存到localStorage
        if (adminData.rememberMe) {
          localStorage.setItem('adminToken', this.adminToken)
          localStorage.setItem('userInfo', JSON.stringify(adminData))
          localStorage.setItem('isAdmin', 'true')
        }
        
        console.log('管理员登录成功:', this.userInfo)
        return true
      } catch (error) {
        console.error('管理员登录失败:', error)
        this.logout()
        return false
      }
    },

    // 注册
    register(userData) {
      try {
        // 这里可以添加实际的注册逻辑，比如调用API
        // 模拟注册成功
        console.log('注册成功:', userData)
        return true
      } catch (error) {
        console.error('注册失败:', error)
        return false
      }
    },

    // 登出
    logout() {
      this.isLoggedIn = false
      this.isAdmin = false
      this.userInfo = null
      this.token = null
      this.adminToken = null
      
      // 清除localStorage
      localStorage.removeItem('userToken')
      localStorage.removeItem('adminToken')
      localStorage.removeItem('userInfo')
      localStorage.removeItem('isAdmin')
      
      console.log('已登出')
    },

    // 检查登录状态
    checkLoginStatus() {
      const isAdmin = localStorage.getItem('isAdmin') === 'true'
      const token = isAdmin ? localStorage.getItem('adminToken') : localStorage.getItem('userToken')
      const savedUserInfo = localStorage.getItem('userInfo')
      
      if (token && savedUserInfo) {
        this.isLoggedIn = true
        this.isAdmin = isAdmin
        if (isAdmin) {
          this.adminToken = token
        } else {
          this.token = token
        }
        try {
          this.userInfo = JSON.parse(savedUserInfo)
        } catch (error) {
          console.error('解析用户信息失败:', error)
          this.logout()
        }
      }
      
      return this.isLoggedIn
    },

    // 第三方登录
    thirdPartyLogin(provider) {
      try {
        // 这里可以添加实际的第三方登录逻辑
        console.log(`${provider}登录`)
        // 模拟登录成功
        this.isLoggedIn = true
        this.userInfo = { provider, loginTime: new Date().toISOString() }
        this.token = `mock-${provider}-token-${Date.now()}`
        
        return true
      } catch (error) {
        console.error(`${provider}登录失败:`, error)
        return false
      }
    }
  }
})