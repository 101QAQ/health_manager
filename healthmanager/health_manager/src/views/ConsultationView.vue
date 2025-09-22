<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

// 检查登录状态
if (!userStore.getIsLoggedIn) {
  router.push('/login')
}

// 当前激活的标签页
const activeTab = ref('onlineConsult') // onlineConsult, consultHistory, healthKnowledge

// 模拟顾问列表
const consultants = ref([
  {
    id: '1',
    name: '李医生',
    title: '心血管内科主任医师',
    hospital: '北京协和医院',
    avatar: '👨‍⚕️',
    rating: 4.9,
    consultationCount: 1256,
    responseTime: '5分钟内',
    specialties: ['高血压', '冠心病', '心律失常'],
    isAvailable: true
  },
  {
    id: '2',
    name: '张医生',
    title: '内分泌科副主任医师',
    hospital: '上海交通大学医学院附属瑞金医院',
    avatar: '👨‍⚕️',
    rating: 4.8,
    consultationCount: 987,
    responseTime: '10分钟内',
    specialties: ['糖尿病', '甲状腺疾病', '代谢综合征'],
    isAvailable: true
  },
  {
    id: '3',
    name: '王医生',
    title: '神经内科主治医师',
    hospital: '中国医学科学院神经科学研究所',
    avatar: '👨‍⚕️',
    rating: 4.7,
    consultationCount: 765,
    responseTime: '15分钟内',
    specialties: ['头痛', '眩晕', '睡眠障碍'],
    isAvailable: false
  },
  {
    id: '4',
    name: '陈医生',
    title: '全科医生',
    hospital: '广州市第一人民医院',
    avatar: '👩‍⚕️',
    rating: 4.9,
    consultationCount: 1567,
    responseTime: '5分钟内',
    specialties: ['常见病诊疗', '健康管理', '慢性病管理'],
    isAvailable: true
  }
])

// 模拟咨询记录
const consultationHistory = ref([
  {
    id: '1',
    consultantName: '李医生',
    consultantTitle: '心血管内科主任医师',
    consultationDate: '2024-03-15 14:30',
    duration: '25分钟',
    contentSummary: '咨询高血压用药问题',
    status: '已完成',
    rating: 5
  },
  {
    id: '2',
    consultantName: '张医生',
    consultantTitle: '内分泌科副主任医师',
    consultationDate: '2024-02-28 09:15',
    duration: '30分钟',
    contentSummary: '咨询糖尿病饮食控制',
    status: '已完成',
    rating: 4
  },
  {
    id: '3',
    consultantName: '陈医生',
    consultantTitle: '全科医生',
    consultationDate: '2024-03-10 16:45',
    duration: '20分钟',
    contentSummary: '咨询常规体检项目',
    status: '已完成',
    rating: 5
  },
  {
    id: '4',
    consultantName: '王医生',
    consultantTitle: '神经内科主治医师',
    consultationDate: '2024-01-20 11:20',
    duration: '15分钟',
    contentSummary: '咨询失眠问题',
    status: '已完成',
    rating: 4
  }
])

// 切换标签页
const switchTab = (tabName) => {
  activeTab.value = tabName
}

// 发起咨询
const startConsultation = (consultant) => {
  alert(`即将开始与${consultant.name}的在线咨询！`)
}

// 查看咨询详情
const viewConsultationDetails = (record) => {
  alert(`查看${record.consultantName}的咨询记录详情！`)
}


</script>

<template>
  <div class="dashboard-container">
    <!-- 页面内容 -->
    <div class="page-content">
        <div class="page-header">
          <h1 class="page-title">在线咨询</h1>
          <p class="page-description">与专业医生进行在线咨询，获取健康建议</p>
        </div>
        
        <!-- 标签页导航 -->
        <div class="tabs">
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'onlineConsult' }"
            @click="switchTab('onlineConsult')"
          >
            在线咨询
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'consultHistory' }"
            @click="switchTab('consultHistory')"
          >
            咨询记录
          </button>
        </div>
        
        <!-- 在线咨询标签页内容 -->
        <div v-if="activeTab === 'onlineConsult'" class="tab-content">
          <div class="section-header">
            <h2 class="section-title">选择咨询医生</h2>
            <p class="section-description">选择适合您健康问题的专业医生进行在线咨询</p>
          </div>
          
          <!-- 医生列表 -->
          <div class="consultants-grid">
            <div 
              v-for="consultant in consultants" 
              :key="consultant.id"
              class="consultant-card"
            >
              <div class="consultant-header">
                <div class="consultant-avatar">{{ consultant.avatar }}</div>
                <div class="consultant-info">
                  <div class="consultant-name">{{ consultant.name }}</div>
                  <div class="consultant-title">{{ consultant.title }}</div>
                  <div class="consultant-hospital">{{ consultant.hospital }}</div>
                </div>
                <div class="consultant-status" v-if="consultant.isAvailable">
                  <span class="status-dot online"></span>
                  <span class="status-text">在线</span>
                </div>
                <div class="consultant-status" v-else>
                  <span class="status-dot offline"></span>
                  <span class="status-text">离线</span>
                </div>
              </div>
              
              <div class="consultant-metrics">
                <div class="metric-item">
                  <span class="metric-label">评分</span>
                  <span class="metric-value">{{ consultant.rating }}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">咨询量</span>
                  <span class="metric-value">{{ consultant.consultationCount }}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">响应时间</span>
                  <span class="metric-value">{{ consultant.responseTime }}</span>
                </div>
              </div>
              
              <div class="consultant-specialties">
                <span class="specialty-tag" v-for="specialty in consultant.specialties" :key="specialty">
                  {{ specialty }}
                </span>
              </div>
              
              <button 
                class="consult-btn" 
                @click="startConsultation(consultant)"
                :disabled="!consultant.isAvailable"
              >
                {{ consultant.isAvailable ? '立即咨询' : '医生离线' }}
              </button>
            </div>
          </div>
        </div>
        
        <!-- 咨询记录标签页内容 -->
        <div v-if="activeTab === 'consultHistory'" class="tab-content">
          <div class="section-header">
            <h2 class="section-title">咨询记录</h2>
            <p class="section-description">查看您的历史咨询记录和医生回复</p>
          </div>
          
          <!-- 咨询记录列表 -->
          <div class="history-list">
            <div 
              v-for="record in consultationHistory" 
              :key="record.id"
              class="history-item"
              @click="viewConsultationDetails(record)"
            >
              <div class="history-header">
                <div class="consultant-info">
                  <div class="consultant-name">{{ record.consultantName }}</div>
                  <div class="consultant-title">{{ record.consultantTitle }}</div>
                </div>
                <div class="consultation-date">{{ record.consultationDate }}</div>
              </div>
              
              <div class="history-body">
                <div class="content-summary">{{ record.contentSummary }}</div>
                <div class="history-metrics">
                  <span class="metric-item">
                    <span class="metric-label">时长:</span>
                    <span class="metric-value">{{ record.duration }}</span>
                  </span>
                  <span class="metric-item">
                    <span class="metric-label">状态:</span>
                    <span class="metric-value status-{{ record.status.toLowerCase() }}">{{ record.status }}</span>
                  </span>
                  <div class="rating">
                    <span class="rating-label">评分:</span>
                    <div class="stars">
                      <span 
                        class="star" 
                        v-for="i in 5" 
                        :key="i"
                        :class="{ filled: i <= record.rating }"
                      >
                        ★
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="view-details">
                <span>查看详情</span>
                <span class="arrow">→</span>
              </div>
            </div>
          </div>
        </div>
      </div>
  </div>
</template>

<style scoped>

/* 侧边栏样式与之前相同 */
.sidebar {
  width: 240px;
  background-color: #001529;
  color: white;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #002140;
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

.nav-item.warning {
  position: relative;
}

.nav-item.warning::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background-color: #ff4d4f;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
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

.alert-badge {
  margin-left: auto;
  background-color: #ff4d4f;
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}

/* 主内容区域样式 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background-color: white;
  border-bottom: 1px solid #f0f0f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-left {
  flex: 1;
}

.search-box {
  max-width: 400px;
}

.search-input {
  width: 100%;
  padding: 8px 16px;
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

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-btn {
  position: relative;
  width: 40px;
  height: 40px;
  border: none;
  background-color: transparent;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.header-btn:hover {
  background-color: #f5f5f5;
}

.btn-icon {
  font-size: 18px;
}

.notification-badge,
.message-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background-color: #ff4d4f;
  color: white;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.user-profile:hover {
  background-color: #f5f5f5;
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

/* 页面内容样式 */
.page-content {
  flex: 1;
  padding: 24px;
  background-color: #f0f2f5;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.page-description {
  font-size: 14px;
  color: #666;
}

/* 标签页样式 */
.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  background-color: white;
  padding: 4px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.tab-btn {
  flex: 1;
  padding: 12px 24px;
  border: none;
  background-color: transparent;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.tab-btn:hover {
  color: #1890ff;
}

.tab-btn.active {
  background-color: #1890ff;
  color: white;
}

/* 标签页内容通用样式 */
.tab-content {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.section-description {
  font-size: 14px;
  color: #666;
}

/* 医生列表样式 */
.consultants-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.consultant-card {
  padding: 20px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  background-color: white;
  transition: all 0.3s;
}

.consultant-card:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.consultant-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.consultant-avatar {
  font-size: 48px;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f9ff;
  border-radius: 50%;
}

.consultant-info {
  flex: 1;
}

.consultant-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.consultant-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.consultant-hospital {
  font-size: 13px;
  color: #999;
}

.consultant-status {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.online {
  background-color: #52c41a;
}

.status-dot.offline {
  background-color: #d9d9d9;
}

.status-text {
  font-size: 13px;
  color: #666;
}

.consultant-metrics {
  display: flex;
  justify-content: space-around;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.metric-item {
  text-align: center;
}

.metric-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.metric-value {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.consultant-specialties {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.specialty-tag {
  padding: 4px 12px;
  background-color: #f0f9ff;
  color: #1890ff;
  border-radius: 16px;
  font-size: 12px;
}

.consult-btn {
  width: 100%;
  padding: 10px 20px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.consult-btn:hover:not(:disabled) {
  background-color: #40a9ff;
}

.consult-btn:disabled {
  background-color: #d9d9d9;
  cursor: not-allowed;
}

/* 咨询记录列表样式 */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.history-item {
  padding: 20px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  background-color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.history-item:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.content-summary {
  font-size: 14px;
  color: #333;
  margin-bottom: 12px;
  line-height: 1.4;
}

.history-metrics {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 12px;
}

.metric-value.status-已完成 {
  color: #52c41a;
  font-weight: 500;
}

.rating {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rating-label {
  font-size: 13px;
  color: #666;
}

.stars {
  display: flex;
  gap: 2px;
}

.star {
  font-size: 14px;
  color: #d9d9d9;
  transition: color 0.3s;
}

.star.filled {
  color: #faad14;
}

.view-details {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #1890ff;
  font-size: 13px;
}

.arrow {
  font-size: 12px;
  transition: transform 0.3s;
}

.history-item:hover .arrow {
  transform: translateX(4px);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .consultants-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
}

@media (max-width: 768px) {
  .sidebar {
    width: 80px;
  }
  
  .logo-text,
  .nav-text {
    display: none;
  }
  
  .tabs {
    flex-direction: column;
  }
  
  .consultants-grid {
    grid-template-columns: 1fr;
  }
  
  .history-metrics {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .header-left {
    display: none;
  }
}
</style>