<template>
  <div class="admin-health-stats">
    <!-- 头部 -->
    <div class="admin-header">
      <h1 class="page-title">健康数据统计</h1>
      <div class="header-actions">
        <button class="export-btn" @click="exportHealthData">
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

      <!-- 健康数据核心指标 -->
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-value">{{ healthMetrics.totalRecords.toLocaleString() }}</div>
          <div class="metric-label">健康记录总数</div>
          <div class="metric-change" :class="{ positive: healthMetrics.totalRecordsChange > 0, negative: healthMetrics.totalRecordsChange < 0 }">
            {{ healthMetrics.totalRecordsChange > 0 ? '+' : '' }}{{ healthMetrics.totalRecordsChange }}%
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ healthMetrics.abnormalRecords }}</div>
          <div class="metric-label">异常记录数</div>
          <div class="metric-change" :class="{ positive: healthMetrics.abnormalRecordsChange < 0, negative: healthMetrics.abnormalRecordsChange >= 0 }">
            {{ healthMetrics.abnormalRecordsChange > 0 ? '+' : '' }}{{ healthMetrics.abnormalRecordsChange }}%
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ healthMetrics.planCompletionRate }}%</div>
          <div class="metric-label">健康计划完成率</div>
          <div class="metric-change" :class="{ positive: healthMetrics.planCompletionRate > 80, negative: healthMetrics.planCompletionRate <= 80 }">
            {{ healthMetrics.planCompletionRate > 80 ? '良好' : '需提升' }}
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-value">{{ healthMetrics.avgActivityScore }}</div>
          <div class="metric-label">平均活动得分</div>
          <div class="metric-change" :class="{ positive: healthMetrics.avgActivityScoreChange > 0, negative: healthMetrics.avgActivityScoreChange < 0 }">
            {{ healthMetrics.avgActivityScoreChange > 0 ? '+' : '' }}{{ healthMetrics.avgActivityScoreChange }}
          </div>
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="charts-section">
        <!-- 健康数据趋势图 -->
        <div class="chart-card">
          <h3 class="chart-title">健康数据趋势</h3>
          <div id="healthDataTrendChart" ref="healthDataTrendChartRef" class="chart-container"></div>
        </div>

        <!-- 健康异常分布 -->
        <div class="chart-card">
          <h3 class="chart-title">健康异常分布</h3>
          <div id="healthAbnormalChart" ref="healthAbnormalChartRef" class="chart-container"></div>
        </div>
      </div>

      <!-- 健康计划完成情况 -->
      <div class="chart-card">
        <h3 class="chart-title">健康计划完成情况</h3>
        <div id="healthPlanCompletionChart" ref="healthPlanCompletionChartRef" class="chart-container large"></div>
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

// 健康数据指标
const healthMetrics = ref({
  totalRecords: 15820,
  totalRecordsChange: 15.3,
  abnormalRecords: 1256,
  abnormalRecordsChange: -5.2,
  planCompletionRate: 82.5,
  avgActivityScore: 78.3,
  avgActivityScoreChange: 2.8
})

// 图表实例
const healthDataTrendChart = ref(null)
const healthDataTrendChartRef = ref(null)
const healthAbnormalChart = ref(null)
const healthAbnormalChartRef = ref(null)
const healthPlanCompletionChart = ref(null)
const healthPlanCompletionChartRef = ref(null)

// 应用日期预设
function applyDatePreset(preset) {
  selectedPreset.value = preset
  // 在实际应用中，这里应该根据预设更新日期范围和数据
  updateCharts()
}

// 更新图表数据
function updateCharts() {
  if (healthDataTrendChart.value) {
    healthDataTrendChart.value.setOption(getHealthDataTrendOption())
  }
  if (healthAbnormalChart.value) {
    healthAbnormalChart.value.setOption(getHealthAbnormalOption())
  }
  if (healthPlanCompletionChart.value) {
    healthPlanCompletionChart.value.setOption(getHealthPlanCompletionOption())
  }
}

// 健康数据趋势图表配置
function getHealthDataTrendOption() {
  // 模拟数据
  const dates = []
  const recordsData = []
  const stepsData = []
  const sleepData = []
  const now = new Date()
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    // 生成随机数据作为示例
    recordsData.push(Math.floor(Math.random() * 200) + 400)
    stepsData.push(Math.floor(Math.random() * 2000) + 5000)
    sleepData.push(Math.floor(Math.random() * 3) + 6)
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
      data: ['健康记录数', '日均步数', '平均睡眠时间(小时)'],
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
    yAxis: [
      {
        type: 'value',
        name: '记录数',
        position: 'left',
        axisLine: {
          show: true,
          lineStyle: {
            color: '#1890ff'
          }
        },
        axisLabel: {
          formatter: '{value}'
        }
      },
      {
        type: 'value',
        name: '步数/睡眠',
        position: 'right',
        axisLine: {
          show: true,
          lineStyle: {
            color: '#52c41a'
          }
        },
        axisLabel: {
          formatter: '{value}'
        }
      }
    ],
    series: [
      {
        name: '健康记录数',
        type: 'line',
        yAxisIndex: 0,
        data: recordsData,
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
        name: '日均步数',
        type: 'line',
        yAxisIndex: 1,
        data: stepsData,
        smooth: true,
        lineStyle: {
          color: '#52c41a'
        },
        symbol: 'emptyCircle',
        symbolSize: 6
      },
      {
        name: '平均睡眠时间(小时)',
        type: 'line',
        yAxisIndex: 1,
        data: sleepData,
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

// 健康异常分布图表配置
function getHealthAbnormalOption() {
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
      data: ['血压异常', '血糖异常', '心率异常', '体重异常', '其他异常']
    },
    series: [
      {
        name: '健康异常分布',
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
          { value: 420, name: '血压异常' },
          { value: 310, name: '血糖异常' },
          { value: 260, name: '心率异常' },
          { value: 180, name: '体重异常' },
          { value: 86, name: '其他异常' }
        ]
      }
    ]
  }
}

// 健康计划完成情况图表配置
function getHealthPlanCompletionOption() {
  // 模拟数据
  const planNames = ['每日步数', '定期体检', '健康饮食', '睡眠管理', '运动计划', '压力管理']
  const completionRates = [85, 65, 78, 82, 70, 62]
  
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
        label: {
          show: true
        }
      },
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      borderColor: '#333',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      data: ['完成率'],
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
      data: planNames,
      axisLabel: {
        rotate: 0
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
        name: '完成率',
        type: 'bar',
        data: completionRates.map(rate => ({
          value: rate,
          itemStyle: {
            color: rate > 80 ? '#52c41a' : rate > 70 ? '#faad14' : '#ff4d4f'
          }
        })),
        label: {
          show: true,
          position: 'top',
          formatter: '{c}%'
        },
        barWidth: '60%'
      }
    ]
  }
}

// 导出健康数据
function exportHealthData() {
  // 模拟数据导出
  showSuccess('健康数据导出成功')
}

// 显示成功消息
function showSuccess(message) {
  // 实际应用中可以使用Element Plus的Message组件
  alert(message)
}

// 初始化图表
function initCharts() {
  // 初始化健康数据趋势图
  if (healthDataTrendChartRef.value) {
    healthDataTrendChart.value = echarts.init(healthDataTrendChartRef.value)
    healthDataTrendChart.value.setOption(getHealthDataTrendOption())
  }
  
  // 初始化健康异常分布图
  if (healthAbnormalChartRef.value) {
    healthAbnormalChart.value = echarts.init(healthAbnormalChartRef.value)
    healthAbnormalChart.value.setOption(getHealthAbnormalOption())
  }
  
  // 初始化健康计划完成情况图
  if (healthPlanCompletionChartRef.value) {
    healthPlanCompletionChart.value = echarts.init(healthPlanCompletionChartRef.value)
    healthPlanCompletionChart.value.setOption(getHealthPlanCompletionOption())
  }
}

// 处理窗口大小变化
function handleResize() {
  if (healthDataTrendChart.value) {
    healthDataTrendChart.value.resize()
  }
  if (healthAbnormalChart.value) {
    healthAbnormalChart.value.resize()
  }
  if (healthPlanCompletionChart.value) {
    healthPlanCompletionChart.value.resize()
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
  if (healthDataTrendChart.value) {
    healthDataTrendChart.value.dispose()
  }
  if (healthAbnormalChart.value) {
    healthAbnormalChart.value.dispose()
  }
  if (healthPlanCompletionChart.value) {
    healthPlanCompletionChart.value.dispose()
  }
})
</script>

<style scoped>
/* 主容器样式 */
.admin-health-stats {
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
  height: 400px;
}

.chart-container.large {
  height: 500px;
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
  .admin-health-stats {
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
  
  .chart-container.large {
    height: 400px;
  }
}
</style>