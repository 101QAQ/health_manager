<template>
  <div class="admin-user-stats">
    <!-- 头部 -->
    <div class="admin-header">
      <h1 class="page-title">用户数据统计</h1>
      <div class="header-actions">
        <button class="export-btn" @click="exportUserData">
          <span class="export-icon">📤</span>
          <span class="export-text">导出数据</span>
        </button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="stats-container">
      <!-- 统计筛选栏 -->
      <div class="filter-bar">
        <div class="date-range">
          <label>时间范围：</label>
          <input type="date" v-model="dateRange.startDate">
          <span>至</span>
          <input type="date" v-model="dateRange.endDate">
        </div>
        <div class="date-presets">
          <button 
            v-for="preset in datePresets" 
            :key="preset.value"
            class="preset-btn"
            :class="{ active: selectedPreset === preset.value }"
            @click="applyDatePreset(preset.value)"
          >
            {{ preset.label }}
          </button>
        </div>
      </div>

      <!-- 用户核心指标 -->
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-value">{{ userMetrics.totalUsers }}</div>
          <div class="metric-label">用户总数</div>
          <div class="metric-change" :class="{ positive: userMetrics.totalUsersChange > 0, negative: userMetrics.totalUsersChange < 0 }">
            {{ userMetrics.totalUsersChange > 0 ? '+' : '' }}{{ userMetrics.totalUsersChange }}%
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ userMetrics.newUsers }}</div>
          <div class="metric-label">新增用户</div>
          <div class="metric-change" :class="{ positive: userMetrics.newUsersChange > 0, negative: userMetrics.newUsersChange < 0 }">
            {{ userMetrics.newUsersChange > 0 ? '+' : '' }}{{ userMetrics.newUsersChange }}%
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ userMetrics.activeUsers }}</div>
          <div class="metric-label">活跃用户</div>
          <div class="metric-change" :class="{ positive: userMetrics.activeUsersChange > 0, negative: userMetrics.activeUsersChange < 0 }">
            {{ userMetrics.activeUsersChange > 0 ? '+' : '' }}{{ userMetrics.activeUsersChange }}%
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ userMetrics.retentionRate }}%</div>
          <div class="metric-label">用户留存率</div>
          <div class="metric-change" :class="{ positive: userMetrics.retentionRate > 70, negative: userMetrics.retentionRate <= 70 }">
            {{ userMetrics.retentionRate > 70 ? '良好' : '需提升' }}
          </div>
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="charts-section">
        <!-- 用户增长趋势图 -->
        <div class="chart-card">
          <h3 class="chart-title">用户增长趋势</h3>
          <div id="userGrowthChart" ref="userGrowthChartRef" class="chart-container"></div>
        </div>

        <!-- 用户构成分析图 -->
        <div class="chart-card">
          <h3 class="chart-title">用户构成分析</h3>
          <div id="userCompositionChart" ref="userCompositionChartRef" class="chart-container"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

// 日期范围
const dateRange = ref({
  startDate: '',
  endDate: ''
})

// 日期预设选项
const datePresets = [
  { label: '最近7天', value: '7d' },
  { label: '最近30天', value: '30d' },
  { label: '最近90天', value: '90d' },
  { label: '本月', value: 'month' },
  { label: '上月', value: 'lastMonth' },
  { label: '本季度', value: 'quarter' },
  { label: '本年度', value: 'year' }
]

// 选中的日期预设
const selectedPreset = ref('30d')

// 用户指标数据
const userMetrics = ref({
  totalUsers: 1256,
  totalUsersChange: 12.5,
  newUsers: 234,
  newUsersChange: 18.2,
  activeUsers: 892,
  activeUsersChange: 8.7,
  retentionRate: 76.3
})

// 图表实例
const userGrowthChart = ref(null)
const userGrowthChartRef = ref(null)
const userCompositionChart = ref(null)
const userCompositionChartRef = ref(null)

// 应用日期预设
function applyDatePreset(preset) {
  selectedPreset.value = preset
  // 在实际应用中，这里应该根据预设更新日期范围和数据
  updateCharts()
}

// 更新图表数据
function updateCharts() {
  if (userGrowthChart.value) {
    userGrowthChart.value.setOption(getUserGrowthOption())
  }
  if (userCompositionChart.value) {
    userCompositionChart.value.setOption(getUserCompositionOption())
  }
}

// 用户增长趋势图表配置
function getUserGrowthOption() {
  // 模拟数据
  const dates = []
  const newUsersData = []
  const activeUsersData = []
  const now = new Date()
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    // 生成随机数据作为示例
    newUsersData.push(Math.floor(Math.random() * 30) + 5)
    activeUsersData.push(Math.floor(Math.random() * 200) + 600)
  }
  
  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      borderColor: '#333',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      data: ['新增用户', '活跃用户'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
      axisLabel: {
        rotate: 45,
        interval: 2
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增用户',
        type: 'line',
        stack: 'Total',
        data: newUsersData,
        smooth: true,
        lineStyle: {
          color: '#1890ff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(24, 144, 255, 0.5)' },
            { offset: 1, color: 'rgba(24, 144, 255, 0.1)' }
          ])
        }
      },
      {
        name: '活跃用户',
        type: 'line',
        stack: 'Total',
        data: activeUsersData,
        smooth: true,
        lineStyle: {
          color: '#52c41a'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(82, 196, 26, 0.5)' },
            { offset: 1, color: 'rgba(82, 196, 26, 0.1)' }
          ])
        }
      }
    ]
  }
}

// 用户构成分析图表配置
function getUserCompositionOption() {
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      borderColor: '#333',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      orient: 'vertical',
      left: 10,
      top: 'center',
      data: ['男性用户', '女性用户', '18-25岁', '26-35岁', '36-50岁', '50岁以上']
    },
    series: [
      {
        name: '性别分布',
        type: 'pie',
        radius: ['15%', '40%'],
        center: ['30%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '16',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 580, name: '男性用户' },
          { value: 676, name: '女性用户' }
        ]
      },
      {
        name: '年龄分布',
        type: 'pie',
        radius: ['15%', '40%'],
        center: ['70%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '16',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 240, name: '18-25岁' },
          { value: 480, name: '26-35岁' },
          { value: 360, name: '36-50岁' },
          { value: 176, name: '50岁以上' }
        ]
      }
    ]
  }
}

// 导出用户数据
function exportUserData() {
  // 模拟数据导出
  showSuccess('用户数据导出成功')
}

// 显示成功消息
function showSuccess(message) {
  // 实际应用中可以使用Element Plus的Message组件
  alert(message)
}

// 初始化图表
function initCharts() {
  // 初始化用户增长趋势图
  if (userGrowthChartRef.value) {
    userGrowthChart.value = echarts.init(userGrowthChartRef.value)
    userGrowthChart.value.setOption(getUserGrowthOption())
  }
  
  // 初始化用户构成分析图
  if (userCompositionChartRef.value) {
    userCompositionChart.value = echarts.init(userCompositionChartRef.value)
    userCompositionChart.value.setOption(getUserCompositionOption())
  }
}

// 处理窗口大小变化
function handleResize() {
  if (userGrowthChart.value) {
    userGrowthChart.value.resize()
  }
  if (userCompositionChart.value) {
    userCompositionChart.value.resize()
  }
}

// 组件挂载时初始化
onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (userGrowthChart.value) {
    userGrowthChart.value.dispose()
  }
  if (userCompositionChart.value) {
    userCompositionChart.value.dispose()
  }
})
</script>

<style scoped>
/* 主容器样式 */
.admin-user-stats {
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;
  padding: 20px;
}

/* 头部样式 */
.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 20px;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.export-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background-color: #fff;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.export-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
  background-color: #e6f7ff;
}

.export-icon {
  font-size: 16px;
}

/* 内容区域样式 */
.stats-container {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 20px;
}

/* 筛选栏样式 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
}

.date-range input[type="date"] {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
}

.date-presets {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.preset-btn {
  padding: 6px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background-color: #fff;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.preset-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.preset-btn.active {
  border-color: #1890ff;
  background-color: #1890ff;
  color: #fff;
}

/* 指标卡片网格 */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.metric-card {
  padding: 20px;
  background-color: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  transition: all 0.3s;
}

.metric-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.metric-value {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin-bottom: 8px;
}

.metric-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.metric-change {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-block;
}

.metric-change.positive {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.metric-change.negative {
  background-color: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

/* 图表区域 */
.charts-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.chart-card {
  background-color: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 20px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
}

.chart-container {
  width: 100%;
  height: 400px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .charts-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .admin-user-stats {
    padding: 12px;
  }
  
  .admin-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    align-self: stretch;
    justify-content: flex-end;
  }
  
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .date-range {
    justify-content: space-between;
  }
  
  .date-presets {
    justify-content: space-between;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .chart-container {
    height: 300px;
  }
}
</style>