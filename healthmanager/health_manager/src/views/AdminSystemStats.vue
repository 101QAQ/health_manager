<template>
  <div class="admin-system-stats">
    <!-- 头部 -->
    <div class="admin-header">
      <h1 class="page-title">系统运营统计</h1>
      <div class="header-actions">
        <button class="export-btn" @click="exportSystemData">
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

      <!-- 系统核心指标 -->
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-value">{{ systemMetrics.activeUsers.toLocaleString() }}</div>
          <div class="metric-label">活跃用户数</div>
          <div class="metric-change" :class="{ positive: systemMetrics.activeUsersChange > 0, negative: systemMetrics.activeUsersChange < 0 }">
            {{ systemMetrics.activeUsersChange > 0 ? '+' : '' }}{{ systemMetrics.activeUsersChange }}%
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ systemMetrics.dailyVisits.toLocaleString() }}</div>
          <div class="metric-label">日均访问量</div>
          <div class="metric-change" :class="{ positive: systemMetrics.dailyVisitsChange > 0, negative: systemMetrics.dailyVisitsChange < 0 }">
            {{ systemMetrics.dailyVisitsChange > 0 ? '+' : '' }}{{ systemMetrics.dailyVisitsChange }}%
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ systemMetrics.averageSession }}分钟</div>
          <div class="metric-label">平均会话时长</div>
          <div class="metric-change" :class="{ positive: systemMetrics.averageSessionChange > 0, negative: systemMetrics.averageSessionChange < 0 }">
            {{ systemMetrics.averageSessionChange > 0 ? '+' : '' }}{{ systemMetrics.averageSessionChange }}分钟
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ systemMetrics.uptimeRate }}%</div>
          <div class="metric-label">系统可用率</div>
          <div class="metric-change" :class="{ positive: systemMetrics.uptimeRate >= 99, negative: systemMetrics.uptimeRate < 99 }">
            {{ systemMetrics.uptimeRate >= 99 ? '优秀' : '需关注' }}
          </div>
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="charts-section">
        <!-- 用户活跃度趋势图 -->
        <div class="chart-card">
          <h3 class="chart-title">用户活跃度趋势</h3>
          <div id="userActivityTrendChart" ref="userActivityTrendChartRef" class="chart-container"></div>
        </div>

        <!-- 访问来源分布图 -->
        <div class="chart-card">
          <h3 class="chart-title">访问来源分布</h3>
          <div id="sourceDistributionChart" ref="sourceDistributionChartRef" class="chart-container"></div>
        </div>
      </div>

      <!-- 系统性能指标和功能使用情况 -->
      <div class="charts-section">
        <!-- 系统性能指标 -->
        <div class="chart-card">
          <h3 class="chart-title">系统性能指标</h3>
          <div id="systemPerformanceChart" ref="systemPerformanceChartRef" class="chart-container"></div>
        </div>

        <!-- 功能使用情况 -->
        <div class="chart-card">
          <h3 class="chart-title">功能使用情况</h3>
          <div id="featureUsageChart" ref="featureUsageChartRef" class="chart-container"></div>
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

// 系统运营指标
const systemMetrics = ref({
  activeUsers: 1256,
  activeUsersChange: 12.5,
  dailyVisits: 892,
  dailyVisitsChange: 18.2,
  averageSession: 28,
  averageSessionChange: 3.5,
  uptimeRate: 99.8
})

// 图表实例
const userActivityTrendChart = ref(null)
const userActivityTrendChartRef = ref(null)
const sourceDistributionChart = ref(null)
const sourceDistributionChartRef = ref(null)
const systemPerformanceChart = ref(null)
const systemPerformanceChartRef = ref(null)
const featureUsageChart = ref(null)
const featureUsageChartRef = ref(null)

// 应用日期预设
function applyDatePreset(preset) {
  selectedPreset.value = preset
  // 在实际应用中，这里应该根据预设更新日期范围和数据
  updateCharts()
}

// 更新图表数据
function updateCharts() {
  if (userActivityTrendChart.value) {
    userActivityTrendChart.value.setOption(getUserActivityTrendOption())
  }
  if (sourceDistributionChart.value) {
    sourceDistributionChart.value.setOption(getSourceDistributionOption())
  }
  if (systemPerformanceChart.value) {
    systemPerformanceChart.value.setOption(getSystemPerformanceOption())
  }
  if (featureUsageChart.value) {
    featureUsageChart.value.setOption(getFeatureUsageOption())
  }
}

// 用户活跃度趋势图表配置
function getUserActivityTrendOption() {
  // 模拟数据
  const dates = []
  const activeUsersData = []
  const newUsersData = []
  const now = new Date()
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    // 生成随机数据作为示例
    activeUsersData.push(Math.floor(Math.random() * 300) + 900)
    newUsersData.push(Math.floor(Math.random() * 50) + 30)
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
      data: ['活跃用户', '新增用户'],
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
      type: 'value',
      name: '用户数',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: '活跃用户',
        type: 'line',
        data: activeUsersData,
        smooth: true,
        lineStyle: {
          color: '#1890ff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(24, 144, 255, 0.5)' },
            { offset: 1, color: 'rgba(24, 144, 255, 0.1)' }
          ])
        },
        emphasis: {
          focus: 'series'
        }
      },
      {
        name: '新增用户',
        type: 'line',
        data: newUsersData,
        smooth: true,
        lineStyle: {
          color: '#52c41a'
        },
        emphasis: {
          focus: 'series'
        }
      }
    ]
  }
}

// 访问来源分布图表配置
function getSourceDistributionOption() {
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
      data: ['直接访问', '搜索引擎', '社交媒体', '外部链接', '其他']
    },
    series: [
      {
        name: '访问来源',
        type: 'pie',
        radius: ['30%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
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
          { value: 420, name: '直接访问' },
          { value: 250, name: '搜索引擎' },
          { value: 180, name: '社交媒体' },
          { value: 120, name: '外部链接' },
          { value: 80, name: '其他' }
        ]
      }
    ]
  }
}

// 系统性能指标图表配置
function getSystemPerformanceOption() {
  // 模拟数据
  const times = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']
  const cpuUsage = [15, 12, 25, 40, 35, 28]
  const memoryUsage = [30, 28, 35, 50, 45, 38]
  const responseTime = [150, 120, 180, 250, 220, 190]
  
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
      data: ['CPU使用率(%)', '内存使用率(%)', '响应时间(ms)'],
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
      data: times
    },
    yAxis: [
      {
        type: 'value',
        name: '使用率(%)',
        position: 'left',
        max: 100,
        axisLabel: {
          formatter: '{value}%'
        }
      },
      {
        type: 'value',
        name: '响应时间(ms)',
        position: 'right',
        max: 300,
        axisLabel: {
          formatter: '{value}ms'
        }
      }
    ],
    series: [
      {
        name: 'CPU使用率(%)',
        type: 'line',
        yAxisIndex: 0,
        data: cpuUsage,
        smooth: true,
        lineStyle: {
          color: '#1890ff'
        },
        symbol: 'emptyCircle',
        symbolSize: 6
      },
      {
        name: '内存使用率(%)',
        type: 'line',
        yAxisIndex: 0,
        data: memoryUsage,
        smooth: true,
        lineStyle: {
          color: '#52c41a'
        },
        symbol: 'emptyCircle',
        symbolSize: 6
      },
      {
        name: '响应时间(ms)',
        type: 'line',
        yAxisIndex: 1,
        data: responseTime,
        smooth: true,
        lineStyle: {
          color: '#faad14'
        },
        symbol: 'emptyCircle',
        symbolSize: 6
      }
    ]
  }
}

// 功能使用情况图表配置
function getFeatureUsageOption() {
  // 模拟数据
  const features = ['健康记录', '数据分析', '计划管理', '通知提醒', '社区互动', '知识库']
  const usageRate = [85, 65, 78, 90, 45, 60]
  const satisfaction = [92, 80, 85, 88, 75, 82]
  
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      borderColor: '#333',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      data: ['使用率(%)', '满意度(%)'],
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
      data: features,
      axisLabel: {
        rotate: 15
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      },
      max: 100
    },
    series: [
      {
        name: '使用率(%)',
        type: 'bar',
        data: usageRate,
        itemStyle: {
          color: '#1890ff'
        },
        emphasis: {
          focus: 'series'
        },
        barGap: '0%',
        barCategoryGap: '30%'
      },
      {
        name: '满意度(%)',
        type: 'bar',
        data: satisfaction,
        itemStyle: {
          color: '#52c41a'
        },
        emphasis: {
          focus: 'series'
        }
      }
    ]
  }
}

// 导出系统数据
function exportSystemData() {
  // 模拟数据导出
  showSuccess('系统数据导出成功')
}

// 显示成功消息
function showSuccess(message) {
  // 实际应用中可以使用Element Plus的Message组件
  alert(message)
}

// 初始化图表
function initCharts() {
  // 初始化用户活跃度趋势图
  if (userActivityTrendChartRef.value) {
    userActivityTrendChart.value = echarts.init(userActivityTrendChartRef.value)
    userActivityTrendChart.value.setOption(getUserActivityTrendOption())
  }
  
  // 初始化访问来源分布图
  if (sourceDistributionChartRef.value) {
    sourceDistributionChart.value = echarts.init(sourceDistributionChartRef.value)
    sourceDistributionChart.value.setOption(getSourceDistributionOption())
  }
  
  // 初始化系统性能指标图
  if (systemPerformanceChartRef.value) {
    systemPerformanceChart.value = echarts.init(systemPerformanceChartRef.value)
    systemPerformanceChart.value.setOption(getSystemPerformanceOption())
  }
  
  // 初始化功能使用情况图
  if (featureUsageChartRef.value) {
    featureUsageChart.value = echarts.init(featureUsageChartRef.value)
    featureUsageChart.value.setOption(getFeatureUsageOption())
  }
}

// 处理窗口大小变化
function handleResize() {
  if (userActivityTrendChart.value) {
    userActivityTrendChart.value.resize()
  }
  if (sourceDistributionChart.value) {
    sourceDistributionChart.value.resize()
  }
  if (systemPerformanceChart.value) {
    systemPerformanceChart.value.resize()
  }
  if (featureUsageChart.value) {
    featureUsageChart.value.resize()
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
  if (userActivityTrendChart.value) {
    userActivityTrendChart.value.dispose()
  }
  if (sourceDistributionChart.value) {
    sourceDistributionChart.value.dispose()
  }
  if (systemPerformanceChart.value) {
    systemPerformanceChart.value.dispose()
  }
  if (featureUsageChart.value) {
    featureUsageChart.value.dispose()
  }
})
</script>

<style scoped>
/* 主容器样式 */
.admin-system-stats {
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
  margin-bottom: 20px;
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
  height: 350px;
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
  .admin-system-stats {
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