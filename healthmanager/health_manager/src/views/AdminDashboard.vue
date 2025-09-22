<template>
  <div class="admin-dashboard">
    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <div class="stat-value">{{ totalUsers }}</div>
            <div class="stat-label">总用户数</div>
          </div>
          <div class="stat-change">
            <span class="change-icon">📈</span>
            <span class="change-value">+{{ userGrowthRate }}%</span>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">👨‍⚕️</div>
          <div class="stat-content">
            <div class="stat-value">{{ totalDoctors }}</div>
            <div class="stat-label">健康顾问/医生</div>
          </div>
          <div class="stat-change">
            <span class="change-icon">📈</span>
            <span class="change-value">+{{ doctorGrowthRate }}%</span>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">📚</div>
          <div class="stat-content">
            <div class="stat-value">{{ totalArticles }}</div>
            <div class="stat-label">健康知识文章</div>
          </div>
          <div class="stat-change">
            <span class="change-icon">📈</span>
            <span class="change-value">+{{ articleGrowthRate }}%</span>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">💬</div>
          <div class="stat-content">
            <div class="stat-value">{{ totalConsultations }}</div>
            <div class="stat-label">今日咨询量</div>
          </div>
          <div class="stat-change">
            <span class="change-icon">📉</span>
            <span class="change-value">-{{ consultationChangeRate }}%</span>
          </div>
        </div>
      </div>
      
      <!-- 图表区域 -->
      <div class="charts-section">
        <div class="chart-card">
          <div class="chart-header">
            <h3>用户增长趋势</h3>
            <div class="chart-filter">
              <select v-model="userChartTimeRange" @change="updateUserChart">
                <option value="7">最近7天</option>
                <option value="30">最近30天</option>
                <option value="90">最近90天</option>
              </select>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="userGrowthChart"></canvas>
          </div>
        </div>
        
        <div class="chart-card">
          <div class="chart-header">
            <h3>健康数据异常分布</h3>
            <div class="chart-filter">
              <select v-model="healthDataFilter" @change="updateHealthDataChart">
                <option value="month">本月</option>
                <option value="quarter">本季度</option>
                <option value="year">本年度</option>
              </select>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="healthDataChart"></canvas>
          </div>
        </div>
      </div>
      
      <!-- 最近活动和待处理事项 -->
      <div class="dashboard-sections">
        <div class="section-card">
          <div class="section-header">
            <h3>最近活动</h3>
            <a href="#" class="view-all">查看全部</a>
          </div>
          <div class="activity-list">
            <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
              <div class="activity-icon">{{ activity.icon }}</div>
              <div class="activity-content">
                <div class="activity-text">{{ activity.text }}</div>
                <div class="activity-time">{{ activity.time }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="section-card">
          <div class="section-header">
            <h3>待处理事项</h3>
            <a href="#" class="view-all">查看全部</a>
          </div>
          <div class="todo-list">
            <div v-for="todo in pendingTodos" :key="todo.id" class="todo-item">
              <div class="todo-content">
                <div class="todo-title">{{ todo.title }}</div>
                <div class="todo-deadline">截止日期: {{ todo.deadline }}</div>
              </div>
              <div class="todo-priority" :class="todo.priority">
                {{ todo.priorityText }}
              </div>
            </div>
          </div>
        </div>
      </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../store/user';
import Chart from 'chart.js/auto';

const router = useRouter();
const userStore = useUserStore();

// 检查登录状态
if (!userStore.getIsAdmin) {
  router.push('/admin/login');
}

// 管理员信息
const adminName = ref(userStore.getUserInfo?.username || 'admin');

// 统计数据
const totalUsers = ref(1256);
const totalDoctors = ref(48);
const totalArticles = ref(328);
const totalConsultations = ref(35);
const userGrowthRate = ref(12.5);
const doctorGrowthRate = ref(8.3);
const articleGrowthRate = ref(15.2);
const consultationChangeRate = ref(5.8);

// 图表数据和选项
const userChartTimeRange = ref('30');
const healthDataFilter = ref('month');
let userGrowthChart = null;
let healthDataChart = null;

// 通知相关
const notifications = ref([
  { id: 1, title: '新用户注册', time: '10分钟前', icon: '👤' },
  { id: 2, title: '医生入驻申请', time: '30分钟前', icon: '👨‍⚕️' },
  { id: 3, title: '系统备份完成', time: '2小时前', icon: '💾' },
  { id: 4, title: '健康知识文章待审核', time: '昨天', icon: '📝' }
]);
const unreadNotifications = ref(2);
const showNotifications = ref(false);

// 最近活动
const recentActivities = ref([
  { id: 1, text: '用户「张三」完成了个人信息修改', time: '10分钟前', icon: '👤' },
  { id: 2, text: '健康顾问「李医生」回复了咨询', time: '15分钟前', icon: '👨‍⚕️' },
  { id: 3, text: '新文章「高血压的预防与治疗」已发布', time: '30分钟前', icon: '📚' },
  { id: 4, text: '系统配置已更新', time: '1小时前', icon: '⚙️' },
  { id: 5, text: '用户「王五」上传了健康数据', time: '2小时前', icon: '📊' }
]);

// 待处理事项
const pendingTodos = ref([
  { id: 1, title: '审核医生入驻申请', deadline: '2023-06-15', priority: 'high', priorityText: '高' },
  { id: 2, title: '检查系统日志', deadline: '2023-06-16', priority: 'medium', priorityText: '中' },
  { id: 3, title: '发布每周健康资讯', deadline: '2023-06-17', priority: 'medium', priorityText: '中' },
  { id: 4, title: '备份系统数据', deadline: '2023-06-20', priority: 'low', priorityText: '低' }
]);

// 格式化当前日期
const formatCurrentDate = computed(() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const weekday = weekdays[now.getDay()];
  return `${year}-${month}-${day} ${weekday}`;
});

// 导航到指定页面
function navigateTo(path) {
  router.push(path);
}

// 切换通知面板显示
function toggleNotifications() {
  showNotifications.value = !showNotifications.value;
  // 如果显示通知，标记为已读
  if (showNotifications.value) {
    unreadNotifications.value = 0;
  }
}

// 处理登出
const handleLogout = () => {
  userStore.logout();
  router.push('/admin/login');
}

// 生成模拟用户增长数据
function generateUserGrowthData(days) {
  const labels = [];
  const data = [];
  const now = new Date();
  let baseValue = totalUsers.value - Math.floor(totalUsers.value * 0.1);
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
    
    // 生成随机增长数据
    const growth = Math.floor(Math.random() * 15) + 5;
    baseValue += growth;
    data.push(baseValue);
  }
  
  return { labels, data };
}

// 生成模拟健康数据异常分布
function generateHealthData() {
  const labels = ['血压异常', '血糖异常', '心率异常', '体重异常', '睡眠异常'];
  const data = [35, 28, 22, 18, 15];
  return { labels, data };
}

// 创建用户增长图表
function createUserGrowthChart() {
  const ctx = document.getElementById('userGrowthChart');
  if (!ctx) return;
  
  const { labels, data } = generateUserGrowthData(parseInt(userChartTimeRange.value));
  
  if (userGrowthChart) {
    userGrowthChart.destroy();
  }
  
  userGrowthChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: '用户总数',
        data: data,
        borderColor: '#1890ff',
        backgroundColor: 'rgba(24, 144, 255, 0.1)',
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointRadius: 3,
        pointBackgroundColor: '#1890ff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#1890ff',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 4
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: '#666'
          }
        },
        y: {
          beginAtZero: false,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            color: '#666',
            callback: function(value) {
              return value.toLocaleString();
            }
          }
        }
      }
    }
  });
}

// 创建健康数据异常分布图表
function createHealthDataChart() {
  const ctx = document.getElementById('healthDataChart');
  if (!ctx) return;
  
  const { labels, data } = generateHealthData();
  
  if (healthDataChart) {
    healthDataChart.destroy();
  }
  
  healthDataChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: [
          '#1890ff',
          '#52c41a',
          '#faad14',
          '#f5222d',
          '#722ed1'
        ],
        borderWidth: 0,
        hoverOffset: 10
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            padding: 15,
            color: '#666',
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#1890ff',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 4
        }
      },
      cutout: '70%'
    }
  });
}

// 更新用户增长图表
function updateUserChart() {
  createUserGrowthChart();
}

// 更新健康数据异常分布图表
function updateHealthDataChart() {
  createHealthDataChart();
}

// 页面加载时初始化图表
onMounted(() => {
  nextTick(() => {
    createUserGrowthChart();
    createHealthDataChart();
  });
  
  // 添加点击外部关闭通知面板的事件监听
  document.addEventListener('click', (e) => {
    const notificationPanel = document.querySelector('.notification-panel');
    const notificationBtn = document.querySelector('.notification-btn');
    
    if (notificationPanel && notificationBtn && 
        !notificationPanel.contains(e.target) && 
        !notificationBtn.contains(e.target)) {
      showNotifications.value = false;
    }
  });
});
</script>

<style scoped>
.admin-dashboard {
  display: flex;
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 侧边栏样式 */
.sidebar {
  width: 240px;
  background-color: #1890ff;
  color: white;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}

.sidebar-header {
  padding: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
}

.admin-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.admin-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 600;
}

.admin-details {
  flex: 1;
}

.admin-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
}

.admin-role {
  font-size: 12px;
  opacity: 0.8;
}

.sidebar-nav {
  flex: 1;
  padding: 16px 0;
}

.sidebar-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin-bottom: 4px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: white;
  text-decoration: none;
  transition: all 0.3s;
  border-left: 3px solid transparent;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-item.active .nav-link {
  background-color: rgba(255, 255, 255, 0.2);
  border-left-color: white;
}

.nav-icon {
  font-size: 18px;
}

.nav-text {
  font-size: 14px;
}

.sidebar-footer {
  padding: 16px 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.logout-btn:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

/* 主内容区样式 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-header {
  background-color: white;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  position: relative;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.current-date {
  font-size: 14px;
  color: #666;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.notification-btn,
.settings-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.3s;
  position: relative;
}

.notification-btn:hover,
.settings-btn:hover {
  background-color: #f0f0f0;
}

.notification-badge {
  position: absolute;
  top: 0;
  right: 0;
  background-color: #ff4d4f;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

/* 通知面板样式 */
.notification-panel {
  position: absolute;
  top: 100%;
  right: 24px;
  width: 360px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  margin-top: 8px;
}

.notification-header {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.notification-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.close-notification {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #666;
  padding: 4px;
}

.notification-list {
  max-height: 400px;
  overflow-y: auto;
}

.notification-item {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  transition: background-color 0.3s;
}

.notification-item:hover {
  background-color: #f5f5f5;
}

.notification-item:last-child {
  border-bottom: none;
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

/* 统计卡片样式 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  padding: 24px;
}

.stat-card {
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.change-value {
  font-weight: 500;
}

/* 图表区域样式 */
.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  padding: 0 24px 24px;
}

.chart-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.chart-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.chart-filter select {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 12px;
  background-color: white;
}

.chart-container {
  padding: 20px;
  height: 300px;
}

/* 仪表盘区域样式 */
.dashboard-sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  padding: 0 24px 24px;
}

.section-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.section-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.view-all {
  font-size: 12px;
  color: #1890ff;
  text-decoration: none;
}

.view-all:hover {
  text-decoration: underline;
}

/* 最近活动列表样式 */
.activity-list {
  max-height: 300px;
  overflow-y: auto;
}

.activity-item {
  padding: 12px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  transition: background-color 0.3s;
}

.activity-item:hover {
  background-color: #f5f5f5;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-content {
  flex: 1;
}

.activity-text {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.activity-time {
  font-size: 12px;
  color: #999;
}

/* 待处理事项列表样式 */
.todo-list {
  max-height: 300px;
  overflow-y: auto;
}

.todo-item {
  padding: 12px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background-color 0.3s;
}

.todo-item:hover {
  background-color: #f5f5f5;
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-content {
  flex: 1;
}

.todo-title {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.todo-deadline {
  font-size: 12px;
  color: #666;
}

.todo-priority {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.todo-priority.high {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.todo-priority.medium {
  background-color: #fffbe6;
  color: #faad14;
}

.todo-priority.low {
  background-color: #f6ffed;
  color: #52c41a;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .charts-section,
  .dashboard-sections {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .admin-dashboard {
    flex-direction: column;
  }
  
  .sidebar {
    width: 100%;
    height: auto;
    flex-direction: row;
    align-items: center;
    padding: 0 16px;
  }
  
  .sidebar-header {
    border-bottom: none;
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    padding: 16px 0;
    margin-right: 16px;
  }
  
  .logo {
    margin-bottom: 0;
  }
  
  .admin-info {
    display: none;
  }
  
  .sidebar-nav {
    flex: 1;
    padding: 0;
  }
  
  .sidebar-nav ul {
    display: flex;
    gap: 8px;
  }
  
  .nav-item {
    margin-bottom: 0;
  }
  
  .nav-link {
    padding: 8px 12px;
    border-left: none;
    border-radius: 6px;
  }
  
  .nav-item.active .nav-link {
    border-left: none;
    border-bottom: 3px solid white;
  }
  
  .nav-text {
    display: none;
  }
  
  .sidebar-footer {
    border-top: none;
    padding: 16px 0;
    margin-left: 16px;
  }
  
  .logout-btn {
    padding: 8px 12px;
  }
  
  .logout-text {
    display: none;
  }
  
  .stats-cards {
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    padding: 16px;
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .stat-value {
    font-size: 20px;
  }
  
  .charts-section,
  .dashboard-sections {
    padding: 0 16px 16px;
  }
  
  .chart-container {
    height: 250px;
  }
  
  .notification-panel {
    width: calc(100vw - 48px);
    right: 24px;
  }
}

@media (max-width: 480px) {
  .main-header {
    padding: 12px 16px;
  }
  
  .page-title {
    font-size: 18px;
  }
  
  .current-date {
    display: none;
  }
  
  .sidebar {
    padding: 0 8px;
  }
  
  .sidebar-header {
    margin-right: 8px;
  }
  
  .logo-icon {
    font-size: 24px;
  }
  
  .logo-text {
    display: none;
  }
  
  .sidebar-nav ul {
    gap: 4px;
  }
  
  .nav-link {
    padding: 6px 8px;
  }
  
  .sidebar-footer {
    margin-left: 8px;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .stat-card {
    flex-direction: column;
    text-align: center;
  }
  
  .chart-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>