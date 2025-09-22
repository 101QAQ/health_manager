<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useUserStore } from '../store/user'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'

const userStore = useUserStore()
const router = useRouter()

// 模拟用户信息
const userInfo = {
  name: '张健康',
  healthScore: 86,
  steps: 8752,
  sleepHours: 7.5,
  pendingTasks: 2
}

// 体重变化趋势数据 - 周视图
const weekWeightData = [
  { day: '周一', weight: 69.2 },
  { day: '周二', weight: 69.0 },
  { day: '周三', weight: 68.8 },
  { day: '周四', weight: 68.6 },
  { day: '周五', weight: 68.4 },
  { day: '周六', weight: 68.3 },
  { day: '周日', weight: 68.2 }
]

// 体重变化趋势数据 - 月视图
const monthWeightData = [
  { day: '1月', weight: 69.5 },
  { day: '2月', weight: 69.2 },
  { day: '3月', weight: 68.8 },
  { day: '4月', weight: 68.5 },
  { day: '5月', weight: 68.3 },
  { day: '6月', weight: 68.1 },
  { day: '7月', weight: 67.9 },
  { day: '8月', weight: 67.8 },
  { day: '9月', weight: 67.7 },
  { day: '10月', weight: 67.6 },
  { day: '11月', weight: 67.5 },
  { day: '12月', weight: 67.4 }
]

// 体重变化趋势数据 - 年视图
const yearWeightData = [
  { day: '第一年', weight: 72.0 },
  { day: '第二年', weight: 70.5 },
  { day: '第三年', weight: 69.0 },
  { day: '第四年', weight: 68.0 },
  { day: '第五年', weight: 67.5 }
]

// 图表引用
const weightChartRef = ref(null)
let weightChart = null

// 当前时间范围
const currentRange = ref('周')

// 检查登录状态
if (!userStore.getIsLoggedIn) {
  router.push('/login')
}

// 初始化图表
const initChart = () => {
  if (weightChartRef.value && !weightChart) {
    weightChart = echarts.init(weightChartRef.value)
    updateChartData()
  }
}

// 更新图表数据
const updateChartData = () => {
  // 根据当前时间范围选择相应的数据
  let currentData, yMin, yMax, yInterval
  
  switch (currentRange.value) {
    case '周':
      currentData = weekWeightData
      yMin = 67.5
      yMax = 69.5
      yInterval = 0.5
      break
    case '月':
      currentData = monthWeightData
      yMin = 67
      yMax = 70
      yInterval = 0.5
      break
    case '年':
      currentData = yearWeightData
      yMin = 67
      yMax = 73
      yInterval = 1
      break
    default:
      currentData = weekWeightData
      yMin = 67.5
      yMax = 69.5
      yInterval = 0.5
  }
  
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c} kg'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: currentData.map(item => item.day),
      axisLine: {
        lineStyle: {
          color: '#e8e8e8'
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: '#666',
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      name: '体重 (kg)',
      min: yMin,
      max: yMax,
      interval: yInterval,
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: '#666',
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: '#f5f5f5',
          type: 'dashed'
        }
      }
    },
    series: [{
      type: 'line',
      data: currentData.map(item => item.weight),
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: {
        width: 3,
        color: '#1890ff'
      },
      itemStyle: {
        color: '#fff',
        borderColor: '#1890ff',
        borderWidth: 2
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
          offset: 0,
          color: 'rgba(24, 144, 255, 0.2)'
        }, {
          offset: 1,
          color: 'rgba(24, 144, 255, 0.05)'
        }])
      },
      emphasis: {
        scale: true,
        symbolSize: 8,
        itemStyle: {
          color: '#fff',
          borderColor: '#1890ff',
          borderWidth: 2
        }
      }
    }]
  }
  
  weightChart.setOption(option)
}

// 切换时间范围
const changeRange = (range) => {
  currentRange.value = range
  // 在实际应用中，这里会根据时间范围重新获取数据
  updateChartData()
}

// 组件挂载时初始化图表
onMounted(() => {
  initChart()
  
  // 窗口大小变化时重新调整图表大小
  window.addEventListener('resize', () => {
    if (weightChart) {
      weightChart.resize()
    }
  })
})

// 组件卸载时销毁图表
onUnmounted(() => {
  if (weightChart) {
    weightChart.dispose()
    weightChart = null
  }
})
</script>

<template>
  <div class="page-content">
        <div class="page-header">
          <h1 class="page-title">仪表盘</h1>
          <p class="welcome-message">欢迎回来，{{ userInfo.name }}！以下是您的健康状况预览</p>
        </div>
        
        <!-- 健康指标卡片 -->
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-header">
              <h3 class="metric-title">健康评分</h3>
              <span class="metric-icon">⭐</span>
            </div>
            <div class="metric-value">{{ userInfo.healthScore }}分</div>
            <div class="metric-trend positive">+3分 较上周</div>
          </div>
          
          <div class="metric-card">
            <div class="metric-header">
              <h3 class="metric-title">今日步数</h3>
              <span class="metric-icon">🚶</span>
            </div>
            <div class="metric-value">{{ userInfo.steps.toLocaleString() }}步</div>
            <div class="metric-trend positive">+12% 较昨日</div>
          </div>
          
          <div class="metric-card">
            <div class="metric-header">
              <h3 class="metric-title">睡眠时长</h3>
              <span class="metric-icon">😴</span>
            </div>
            <div class="metric-value">{{ userInfo.sleepHours }}小时</div>
            <div class="metric-trend positive">+0.5h 较昨日</div>
          </div>
          
          <div class="metric-card">
            <div class="metric-header">
              <h3 class="metric-title">未完成任务</h3>
              <span class="metric-icon">📋</span>
            </div>
            <div class="metric-value">{{ userInfo.pendingTasks }}项</div>
            <div class="metric-trend negative">+1项 较昨日</div>
          </div>
        </div>
        
        <!-- 图表和数据区域 -->
        <div class="charts-container">
          <!-- 体重变化趋势图 -->
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">体重变化趋势</h3>
              <div class="chart-options">
                <button 
                  class="chart-option-btn"
                  :class="{ active: currentRange === '周' }"
                  @click="changeRange('周')">周</button>
                <button 
                  class="chart-option-btn"
                  :class="{ active: currentRange === '月' }"
                  @click="changeRange('月')">月</button>
                <button 
                  class="chart-option-btn"
                  :class="{ active: currentRange === '年' }"
                  @click="changeRange('年')">年</button>
              </div>
            </div>
            <div class="chart-content">
              <div 
                ref="weightChartRef" 
                class="weight-chart"
                style="width: 100%; height: 220px;">
              </div>
            </div>
          </div>
          
          <!-- 本周健康数据 -->
          <div class="data-card">
            <div class="data-header">
              <h3 class="data-title">本周健康数据</h3>
              <button class="data-more-btn">
                <span class="more-icon">ⓘ</span>
              </button>
            </div>
            <div class="data-content">
              <div class="data-item">
                <span class="data-label">平均血压</span>
                <span class="data-value">120/80 mmHg</span>
              </div>
              <div class="data-item">
                <span class="data-label">平均心率</span>
                <span class="data-value">72 次/分</span>
              </div>
              <div class="data-item">
                <span class="data-label">平均血糖</span>
                <span class="data-value">5.2 mmol/L</span>
              </div>
              <div class="data-item">
                <span class="data-label">平均体温</span>
                <span class="data-value">36.5 °C</span>
              </div>
              <div class="data-item">
                <span class="data-label">运动总时长</span>
                <span class="data-value">5.2 小时</span>
              </div>
              <div class="data-item">
                <span class="data-label">平均睡眠时长</span>
                <span class="data-value">7.2 小时</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 今日任务 -->
        <div class="tasks-container">
          <div class="tasks-header">
            <h3 class="tasks-title">今日任务</h3>
            <button class="tasks-add-btn">+ 添加任务</button>
          </div>
          <div class="tasks-list">
            <div class="task-item completed">
              <input type="checkbox" checked class="task-checkbox" />
              <span class="task-name">测量血压和心率</span>
              <span class="task-time">09:00</span>
            </div>
            <div class="task-item">
              <input type="checkbox" class="task-checkbox" />
              <span class="task-name">30分钟有氧运动</span>
              <span class="task-time">18:00</span>
            </div>
            <div class="task-item">
              <input type="checkbox" class="task-checkbox" />
              <span class="task-name">记录今日饮食</span>
              <span class="task-time">20:00</span>
            </div>
          </div>
        </div>
      </div>
    </template>
    
    <style scoped>
      /* 页面内容样式 */
      .page-content {
        padding: 24px;
        overflow-y: auto;
        background-color: #f0f2f5;
        height: 100%;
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

.welcome-message {
  font-size: 14px;
  color: #666;
}

/* 指标卡片样式 */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.metric-card {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.metric-title {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.metric-icon {
  font-size: 20px;
}

.metric-value {
  font-size: 32px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.metric-trend {
  font-size: 12px;
}

.metric-trend.positive {
  color: #52c41a;
}

.metric-trend.negative {
  color: #ff4d4f;
}

/* 图表容器样式 */
.charts-container {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

.chart-card,
.data-card {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart-header,
.data-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-title,
.data-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.chart-options {
  display: flex;
  gap: 8px;
}

.chart-option-btn {
  padding: 4px 12px;
  border: 1px solid #d9d9d9;
  background-color: white;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.chart-option-btn.active {
  background-color: #1890ff;
  color: white;
  border-color: #1890ff;
}

.chart-option-btn:hover:not(.active) {
  border-color: #1890ff;
  color: #1890ff;
}

.data-more-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
}

.data-more-btn:hover {
  color: #1890ff;
}

.more-icon {
  font-size: 16px;
}

.chart-content {
  height: 200px;
}

.weight-chart {
  width: 100%;
  height: 100%;
}

.data-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.data-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.data-item:last-child {
  border-bottom: none;
}

.data-label {
  font-size: 14px;
  color: #666;
}

.data-value {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

/* 任务列表样式 */
.tasks-container {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.tasks-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.tasks-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.tasks-add-btn {
  padding: 6px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.tasks-add-btn:hover {
  background-color: #40a9ff;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  transition: all 0.3s;
}

.task-item:hover {
  border-color: #1890ff;
}

.task-item.completed .task-name {
  text-decoration: line-through;
  color: #999;
}

.task-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.task-name {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.task-time {
  font-size: 12px;
  color: #999;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .charts-container {
    grid-template-columns: 1fr;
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
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .header-left {
    display: none;
  }
}
</style>