<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'
import * as echarts from 'echarts'

const router = useRouter()
const userStore = useUserStore()

// 检查登录状态
if (!userStore.getIsLoggedIn) {
  router.push('/login')
}

// 查询条件
const queryConditions = reactive({
  timeRange: 'week', // day, week, month, year
  dataType: 'all', // all, weight, pressure, heartRate, bloodSugar, exercise, diet, sleep
  sortOrder: 'desc', // asc, desc
  startDate: '',
  endDate: ''
})

// 统计结果
const statistics = ref({
  averageWeight: 0,
  averagePressure: { systolic: 0, diastolic: 0 },
  averageHeartRate: 0,
  averageBloodSugar: 0,
  totalExerciseTime: 0,
  totalCalories: 0,
  averageSleepTime: 0,
  abnormalCount: 0
})

// 图表数据
const chartData = ref({
  weightTrend: [],
  pressureTrend: { systolic: [], diastolic: [] },
  heartRateTrend: [],
  bloodSugarTrend: [],
  exerciseTrend: [],
  sleepTrend: [],
  dateLabels: []
})

// 图表实例
let weightChart = null
let pressureChart = null
let heartRateChart = null
let exerciseChart = null
let sleepChart = null

// 模拟数据生成函数
const generateMockData = () => {
  const now = new Date()
  const labels = []
  const weightData = []
  const systolicPressureData = []
  const diastolicPressureData = []
  const heartRateData = []
  const bloodSugarData = []
  const exerciseTimeData = []
  const sleepTimeData = []
  
  // 根据时间范围生成不同数量的数据点
  let days = 7 // 默认一周
  if (queryConditions.timeRange === 'day') days = 24 // 一天（按小时）
  else if (queryConditions.timeRange === 'month') days = 30 // 一个月
  else if (queryConditions.timeRange === 'year') days = 365 // 一年
  
  // 生成日期标签和模拟数据
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    
    if (queryConditions.timeRange === 'day') {
      // 按小时显示
      date.setHours(now.getHours() - i)
      labels.push(`${date.getHours()}:00`)
    } else if (queryConditions.timeRange === 'year') {
      // 按月份显示
      date.setMonth(date.getMonth() - i)
      labels.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
    } else {
      // 按天显示
      labels.push(`${date.getMonth() + 1}/${date.getDate()}`)
    }
    
    // 生成随机但有趋势的数据
    weightData.push(68 + Math.sin(i / 7) * 2 + Math.random() * 0.5)
    systolicPressureData.push(120 + Math.sin(i / 5) * 5 + Math.random() * 3)
    diastolicPressureData.push(80 + Math.sin(i / 6) * 3 + Math.random() * 2)
    heartRateData.push(72 + Math.sin(i / 3) * 8 + Math.random() * 4)
    bloodSugarData.push(5.2 + Math.sin(i / 4) * 0.5 + Math.random() * 0.2)
    exerciseTimeData.push(Math.max(0, 0.5 + Math.sin(i / 10) * 0.3 + Math.random() * 0.4))
    sleepTimeData.push(Math.max(6, 7.5 + Math.sin(i / 7) * 1 + Math.random() * 0.5))
  }
  
  // 更新图表数据
  chartData.value.dateLabels = labels
  chartData.value.weightTrend = weightData
  chartData.value.pressureTrend.systolic = systolicPressureData
  chartData.value.pressureTrend.diastolic = diastolicPressureData
  chartData.value.heartRateTrend = heartRateData
  chartData.value.bloodSugarTrend = bloodSugarData
  chartData.value.exerciseTrend = exerciseTimeData
  chartData.value.sleepTrend = sleepTimeData
  
  // 计算统计值
  statistics.value.averageWeight = weightData.reduce((sum, val) => sum + val, 0) / weightData.length
  statistics.value.averagePressure.systolic = systolicPressureData.reduce((sum, val) => sum + val, 0) / systolicPressureData.length
  statistics.value.averagePressure.diastolic = diastolicPressureData.reduce((sum, val) => sum + val, 0) / diastolicPressureData.length
  statistics.value.averageHeartRate = heartRateData.reduce((sum, val) => sum + val, 0) / heartRateData.length
  statistics.value.averageBloodSugar = bloodSugarData.reduce((sum, val) => sum + val, 0) / bloodSugarData.length
  statistics.value.totalExerciseTime = exerciseTimeData.reduce((sum, val) => sum + val, 0)
  statistics.value.totalCalories = Math.round(statistics.value.totalExerciseTime * 300) // 假设每小时消耗300卡路里
  statistics.value.averageSleepTime = sleepTimeData.reduce((sum, val) => sum + val, 0) / sleepTimeData.length
  
  // 计算异常数据数量
  statistics.value.abnormalCount = systolicPressureData.filter(val => val > 140).length +
    diastolicPressureData.filter(val => val > 90).length +
    heartRateData.filter(val => val > 100 || val < 60).length +
    bloodSugarData.filter(val => val > 6.1 || val < 3.9).length
  
  // 更新图表
  updateCharts()
}

// 初始化图表
const initCharts = () => {
  // 体重趋势图
  weightChart = echarts.init(document.getElementById('weightTrendChart'))
  // 血压趋势图
  pressureChart = echarts.init(document.getElementById('pressureTrendChart'))
  // 心率趋势图
  heartRateChart = echarts.init(document.getElementById('heartRateTrendChart'))
  // 运动时长趋势图
  exerciseChart = echarts.init(document.getElementById('exerciseTrendChart'))
  // 睡眠时长趋势图
  sleepChart = echarts.init(document.getElementById('sleepTrendChart'))
}

// 更新图表
const updateCharts = () => {
  // 根据数据类型过滤显示的图表
  const showAllCharts = queryConditions.dataType === 'all'
  
  // 体重趋势图配置
  const weightOption = {
    title: {
      text: '体重变化趋势',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c:.1f} kg'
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
      data: chartData.value.dateLabels,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '体重 (kg)',
      min: Math.floor(Math.min(...chartData.value.weightTrend) - 2),
      max: Math.ceil(Math.max(...chartData.value.weightTrend) + 2)
    },
    series: [{
      name: '体重',
      type: 'line',
      data: chartData.value.weightTrend.map(val => val.toFixed(1)),
      smooth: true,
      lineStyle: {
        width: 3,
        color: '#1890ff'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
          { offset: 1, color: 'rgba(24, 144, 255, 0.1)' }
        ])
      },
      markLine: {
        silent: true,
        lineStyle: {
          color: '#ff4d4f'
        },
        data: [
          { yAxis: 65, name: '标准下限' },
          { yAxis: 75, name: '标准上限' }
        ]
      }
    }]
  }
  
  // 血压趋势图配置
  const pressureOption = {
    title: {
      text: '血压变化趋势',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: function(params) {
        let result = params[0].name + '<br/>'
        params.forEach(param => {
          result += `${param.seriesName}: ${param.value} mmHg<br/>`
        })
        return result
      }
    },
    legend: {
      data: ['收缩压', '舒张压'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: chartData.value.dateLabels,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '血压 (mmHg)',
      min: 60,
      max: 160
    },
    series: [
      {
        name: '收缩压',
        type: 'line',
        data: chartData.value.pressureTrend.systolic.map(val => val.toFixed(0)),
        smooth: true,
        lineStyle: {
          width: 2,
          color: '#ff4d4f'
        }
      },
      {
        name: '舒张压',
        type: 'line',
        data: chartData.value.pressureTrend.diastolic.map(val => val.toFixed(0)),
        smooth: true,
        lineStyle: {
          width: 2,
          color: '#fa8c16'
        }
      }
    ],
    markLine: {
      silent: true,
      lineStyle: {
        color: '#ff4d4f',
        type: 'dashed'
      },
      data: [
        { yAxis: 140, name: '收缩压上限' },
        { yAxis: 90, name: '舒张压上限' }
      ]
    }
  }
  
  // 心率趋势图配置
  const heartRateOption = {
    title: {
      text: '心率变化趋势',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c} 次/分'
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
      data: chartData.value.dateLabels,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '心率 (次/分)',
      min: Math.floor(Math.min(...chartData.value.heartRateTrend) - 10),
      max: Math.ceil(Math.max(...chartData.value.heartRateTrend) + 10)
    },
    series: [{
      name: '心率',
      type: 'line',
      data: chartData.value.heartRateTrend.map(val => val.toFixed(0)),
      smooth: true,
      lineStyle: {
        width: 3,
        color: '#52c41a'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(82, 196, 26, 0.3)' },
          { offset: 1, color: 'rgba(82, 196, 26, 0.1)' }
        ])
      },
      markLine: {
        silent: true,
        lineStyle: {
          color: '#ff4d4f'
        },
        data: [
          { yAxis: 60, name: '正常下限' },
          { yAxis: 100, name: '正常上限' }
        ]
      }
    }]
  }
  
  // 运动时长趋势图配置
  const exerciseOption = {
    title: {
      text: '运动时长变化趋势',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c:.1f} 小时'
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
      data: chartData.value.dateLabels,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '运动时长 (小时)',
      min: 0,
      max: Math.ceil(Math.max(...chartData.value.exerciseTrend) + 0.5)
    },
    series: [{
      name: '运动时长',
      type: 'bar',
      data: chartData.value.exerciseTrend.map(val => val.toFixed(1)),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#722ed1' },
          { offset: 1, color: '#eb2f96' }
        ])
      },
      markLine: {
        silent: true,
        lineStyle: {
          color: '#faad14',
          type: 'dashed'
        },
        data: [
          { yAxis: 0.5, name: '推荐时长' }
        ]
      }
    }]
  }
  
  // 睡眠时长趋势图配置
  const sleepOption = {
    title: {
      text: '睡眠时长变化趋势',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c:.1f} 小时'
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
      data: chartData.value.dateLabels,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '睡眠时长 (小时)',
      min: Math.floor(Math.min(...chartData.value.sleepTrend) - 1),
      max: Math.ceil(Math.max(...chartData.value.sleepTrend) + 1)
    },
    series: [{
      name: '睡眠时长',
      type: 'line',
      data: chartData.value.sleepTrend.map(val => val.toFixed(1)),
      smooth: true,
      lineStyle: {
        width: 3,
        color: '#13c2c2'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(19, 194, 194, 0.3)' },
          { offset: 1, color: 'rgba(19, 194, 194, 0.1)' }
        ])
      },
      markLine: {
        silent: true,
        lineStyle: {
          color: '#52c41a'
        },
        data: [
          { yAxis: 7, name: '推荐下限' },
          { yAxis: 9, name: '推荐上限' }
        ]
      }
    }]
  }
  
  // 设置图表配置
  if (showAllCharts || queryConditions.dataType === 'weight') {
    weightChart.setOption(weightOption)
  }
  
  if (showAllCharts || queryConditions.dataType === 'pressure') {
    pressureChart.setOption(pressureOption)
  }
  
  if (showAllCharts || queryConditions.dataType === 'heartRate') {
    heartRateChart.setOption(heartRateOption)
  }
  
  if (showAllCharts || queryConditions.dataType === 'exercise') {
    exerciseChart.setOption(exerciseOption)
  }
  
  if (showAllCharts || queryConditions.dataType === 'sleep') {
    sleepChart.setOption(sleepOption)
  }
}

// 处理查询
const handleQuery = () => {
  generateMockData()
}

// 重置查询条件
const resetQuery = () => {
  queryConditions.timeRange = 'week'
  queryConditions.dataType = 'all'
  queryConditions.sortOrder = 'desc'
  queryConditions.startDate = ''
  queryConditions.endDate = ''
  handleQuery()
}

// 导出数据
const exportData = () => {
  alert('数据导出功能已触发！在实际应用中，这里将导出数据为Excel或CSV格式。')
}

// 生命周期钩子
onMounted(() => {
  initCharts()
  generateMockData()
  
  // 响应窗口大小变化
  window.addEventListener('resize', () => {
    if (weightChart) weightChart.resize()
    if (pressureChart) pressureChart.resize()
    if (heartRateChart) heartRateChart.resize()
    if (exerciseChart) exerciseChart.resize()
    if (sleepChart) sleepChart.resize()
  })
})


</script>

<template>
    <!-- 页面内容 -->
    <div class="page-content">
        <div class="page-header">
          <h1 class="page-title">数据统计分析</h1>
          <p class="page-description">查看您的健康数据统计结果和变化趋势</p>
        </div>        <!-- 查询条件区域 -->
        <div class="query-section">
          <div class="query-card">
            <h2 class="section-title">查询条件</h2>
            <div class="query-form">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">时间范围</label>
                  <select v-model="queryConditions.timeRange" class="form-select">
                    <option value="day">今日</option>
                    <option value="week">本周</option>
                    <option value="month">本月</option>
                    <option value="year">本年</option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label class="form-label">数据类型</label>
                  <select v-model="queryConditions.dataType" class="form-select">
                    <option value="all">全部数据</option>
                    <option value="weight">体重</option>
                    <option value="pressure">血压</option>
                    <option value="heartRate">心率</option>
                    <option value="bloodSugar">血糖</option>
                    <option value="exercise">运动</option>
                    <option value="diet">饮食</option>
                    <option value="sleep">睡眠</option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label class="form-label">排序方式</label>
                  <select v-model="queryConditions.sortOrder" class="form-select">
                    <option value="desc">时间降序</option>
                    <option value="asc">时间升序</option>
                  </select>
                </div>
              </div>
              
              <div class="form-row" v-if="queryConditions.timeRange !== 'day' && queryConditions.timeRange !== 'week'">
                <div class="form-group">
                  <label class="form-label">开始日期</label>
                  <input 
                    type="date" 
                    v-model="queryConditions.startDate" 
                    class="form-input"
                  />
                </div>
                
                <div class="form-group">
                  <label class="form-label">结束日期</label>
                  <input 
                    type="date" 
                    v-model="queryConditions.endDate" 
                    class="form-input"
                  />
                </div>
              </div>
              
              <div class="form-actions">
                <button class="query-btn" @click="handleQuery">查询</button>
                <button class="reset-btn" @click="resetQuery">重置</button>
                <button class="export-btn" @click="exportData">导出数据</button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 统计概览区域 -->
        <div class="statistics-overview">
          <h2 class="section-title">统计概览</h2>
          <div class="stats-cards">
            <div class="stat-card">
              <div class="stat-icon weight-icon">⚖️</div>
              <div class="stat-content">
                <div class="stat-label">平均体重</div>
                <div class="stat-value">{{ statistics.averageWeight.toFixed(1) }} kg</div>
              </div>
              <div class="stat-trend normal">
                <span class="trend-icon">↘</span>
                <span class="trend-text">正常</span>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon pressure-icon">❤️</div>
              <div class="stat-content">
                <div class="stat-label">平均血压</div>
                <div class="stat-value">{{ statistics.averagePressure.systolic.toFixed(0) }}/{{ statistics.averagePressure.diastolic.toFixed(0) }} mmHg</div>
              </div>
              <div class="stat-trend normal">
                <span class="trend-icon">→</span>
                <span class="trend-text">正常</span>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon heartrate-icon">💓</div>
              <div class="stat-content">
                <div class="stat-label">平均心率</div>
                <div class="stat-value">{{ statistics.averageHeartRate.toFixed(0) }} 次/分</div>
              </div>
              <div class="stat-trend normal">
                <span class="trend-icon">→</span>
                <span class="trend-text">正常</span>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon sugar-icon">🍬</div>
              <div class="stat-content">
                <div class="stat-label">平均血糖</div>
                <div class="stat-value">{{ statistics.averageBloodSugar.toFixed(1) }} mmol/L</div>
              </div>
              <div class="stat-trend normal">
                <span class="trend-icon">→</span>
                <span class="trend-text">正常</span>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon exercise-icon">🏃</div>
              <div class="stat-content">
                <div class="stat-label">总运动时长</div>
                <div class="stat-value">{{ statistics.totalExerciseTime.toFixed(1) }} 小时</div>
              </div>
              <div class="stat-trend warning">
                <span class="trend-icon">↗</span>
                <span class="trend-text">偏少</span>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon calorie-icon">🔥</div>
              <div class="stat-content">
                <div class="stat-label">消耗卡路里</div>
                <div class="stat-value">{{ statistics.totalCalories }} 千卡</div>
              </div>
              <div class="stat-trend warning">
                <span class="trend-icon">↘</span>
                <span class="trend-text">偏少</span>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon sleep-icon">😴</div>
              <div class="stat-content">
                <div class="stat-label">平均睡眠</div>
                <div class="stat-value">{{ statistics.averageSleepTime.toFixed(1) }} 小时</div>
              </div>
              <div class="stat-trend normal">
                <span class="trend-icon">→</span>
                <span class="trend-text">正常</span>
              </div>
            </div>
            
            <div class="stat-card danger">
              <div class="stat-icon abnormal-icon">⚠️</div>
              <div class="stat-content">
                <div class="stat-label">异常数据</div>
                <div class="stat-value">{{ statistics.abnormalCount }} 项</div>
              </div>
              <div class="stat-trend danger">
                <span class="trend-icon">❗</span>
                <span class="trend-text">需要关注</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 趋势图区域 -->
        <div class="trends-section">
          <h2 class="section-title">趋势分析</h2>
          <div class="charts-grid">
            <div 
              class="chart-card" 
              v-if="queryConditions.dataType === 'all' || queryConditions.dataType === 'weight'"
            >
              <div id="weightTrendChart" class="chart"></div>
            </div>
            
            <div 
              class="chart-card" 
              v-if="queryConditions.dataType === 'all' || queryConditions.dataType === 'pressure'"
            >
              <div id="pressureTrendChart" class="chart"></div>
            </div>
            
            <div 
              class="chart-card" 
              v-if="queryConditions.dataType === 'all' || queryConditions.dataType === 'heartRate'"
            >
              <div id="heartRateTrendChart" class="chart"></div>
            </div>
            
            <div 
              class="chart-card" 
              v-if="queryConditions.dataType === 'all' || queryConditions.dataType === 'exercise'"
            >
              <div id="exerciseTrendChart" class="chart"></div>
            </div>
            
            <div 
              class="chart-card" 
              v-if="queryConditions.dataType === 'all' || queryConditions.dataType === 'sleep'"
            >
              <div id="sleepTrendChart" class="chart"></div>
            </div>
          </div>
        </div>
        
        <!-- 对比分析区域 -->
        <div class="comparison-section">
          <h2 class="section-title">对比分析</h2>
          <div class="comparison-cards">
            <div class="comparison-card">
              <h3 class="comparison-title">健康状况评价</h3>
              <div class="comparison-content">
                <div class="health-score">
                  <div class="score-value">86</div>
                  <div class="score-label">健康评分</div>
                </div>
                <div class="health-level excellent">优秀</div>
                <p class="health-description">您的健康状况总体良好，但运动时长略显不足。建议增加每日运动时间，保持健康饮食和规律作息。</p>
              </div>
            </div>
            
            <div class="comparison-card">
              <h3 class="comparison-title">与标准值对比</h3>
              <div class="comparison-content">
                <div class="comparison-item">
                  <div class="item-label">体重</div>
                  <div class="item-value">68.5 kg</div>
                  <div class="item-status normal">正常</div>
                </div>
                <div class="comparison-item">
                  <div class="item-label">血压</div>
                  <div class="item-value">122/82 mmHg</div>
                  <div class="item-status normal">正常</div>
                </div>
                <div class="comparison-item">
                  <div class="item-label">心率</div>
                  <div class="item-value">72 次/分</div>
                  <div class="item-status normal">正常</div>
                </div>
                <div class="comparison-item">
                  <div class="item-label">血糖</div>
                  <div class="item-value">5.2 mmol/L</div>
                  <div class="item-status normal">正常</div>
                </div>
                <div class="comparison-item">
                  <div class="item-label">运动时长</div>
                  <div class="item-value">3.5 小时/周</div>
                  <div class="item-status warning">偏少</div>
                </div>
              </div>
            </div>
            
            <div class="comparison-card">
              <h3 class="comparison-title">健康建议</h3>
              <div class="comparison-content">
                <ul class="health-tips">
                  <li class="tip-item">
                    <span class="tip-icon">💪</span>
                    <span class="tip-text">建议每周运动时间达到5小时以上，可选择散步、跑步、游泳等有氧运动。</span>
                  </li>
                  <li class="tip-item">
                    <span class="tip-icon">🍎</span>
                    <span class="tip-text">保持均衡饮食，增加新鲜蔬果摄入，减少高脂肪、高糖分食物的摄取。</span>
                  </li>
                  <li class="tip-item">
                    <span class="tip-icon">😴</span>
                    <span class="tip-text">保持规律作息，建议每天22:30前入睡，确保7-8小时的优质睡眠。</span>
                  </li>
                  <li class="tip-item">
                    <span class="tip-icon">📊</span>
                    <span class="tip-text">继续保持每日健康数据记录的习惯，定期关注数据变化趋势。</span>
                  </li>
                  <li class="tip-item">
                    <span class="tip-icon">❤️</span>
                    <span class="tip-text">建议每周至少测量一次血压和心率，如有异常及时咨询医生。</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
</template>

<style scoped>
.dashboard-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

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

/* 查询区域样式 */
.query-section {
  margin-bottom: 24px;
}

.query-card {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.query-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-input,
.form-select {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.form-actions {
  display: flex;
  gap: 12px;
}

.query-btn,
.reset-btn,
.export-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.query-btn {
  background-color: #1890ff;
  color: white;
}

.query-btn:hover {
  background-color: #40a9ff;
}

.reset-btn {
  background-color: #f5f5f5;
  color: #666;
  border: 1px solid #d9d9d9;
}

.reset-btn:hover {
  background-color: #e6f7ff;
  color: #1890ff;
  border-color: #91d5ff;
}

.export-btn {
  background-color: #52c41a;
  color: white;
}

.export-btn:hover {
  background-color: #73d13d;
}

/* 统计概览区域样式 */
.statistics-overview {
  margin-bottom: 24px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.stat-card {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-card.danger {
  border-left: 4px solid #ff4d4f;
}

.stat-icon {
  font-size: 32px;
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f6ffed;
  border-radius: 50%;
}

.stat-icon.weight-icon {
  background-color: #fff2e8;
}

.stat-icon.pressure-icon {
  background-color: #fff1f0;
}

.stat-icon.heartrate-icon {
  background-color: #f6ffed;
}

.stat-icon.sugar-icon {
  background-color: #fff7e6;
}

.stat-icon.exercise-icon {
  background-color: #f0f5ff;
}

.stat-icon.calorie-icon {
  background-color: #fff1f0;
}

.stat-icon.sleep-icon {
  background-color: #f0f9ff;
}

.stat-icon.abnormal-icon {
  background-color: #fff1f0;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.stat-trend {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-trend normal {
  color: #52c41a;
}

.stat-trend warning {
  color: #faad14;
}

.stat-trend danger {
  color: #ff4d4f;
}

.trend-icon {
  font-size: 18px;
}

.trend-text {
  font-size: 12px;
  font-weight: 500;
}

/* 趋势图区域样式 */
.trends-section {
  margin-bottom: 24px;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 24px;
}

.chart-card {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart {
  width: 100%;
  height: 300px;
}

/* 对比分析区域样式 */
.comparison-section {
  margin-bottom: 24px;
}

.comparison-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
  gap: 24px;
}

.comparison-card {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.comparison-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.comparison-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.health-score {
  text-align: center;
  padding: 20px;
  background-color: #f0f9ff;
  border-radius: 8px;
}

.score-value {
  font-size: 48px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 8px;
}

.score-label {
  font-size: 14px;
  color: #666;
}

.health-level {
  text-align: center;
  padding: 8px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  color: white;
}

.health-level.excellent {
  background-color: #52c41a;
}

.health-level.good {
  background-color: #1890ff;
}

.health-level.normal {
  background-color: #faad14;
}

.health-level.poor {
  background-color: #ff4d4f;
}

.health-description {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.comparison-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.comparison-item:last-child {
  border-bottom: none;
}

.item-label {
  font-size: 14px;
  color: #333;
}

.item-value {
  font-size: 14px;
  font-weight: 500;
  color: #666;
}

.item-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  color: white;
}

.item-status.normal {
  background-color: #52c41a;
}

.item-status.warning {
  background-color: #faad14;
}

.item-status.danger {
  background-color: #ff4d4f;
}

.health-tips {
  list-style: none;
  padding: 0;
  margin: 0;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.tip-item:last-child {
  border-bottom: none;
}

.tip-icon {
  font-size: 18px;
  margin-top: 2px;
}

.tip-text {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 80px;
  }
  
  .logo-text,
  .nav-text {
    display: none;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .comparison-cards {
    grid-template-columns: 1fr;
  }
  
  .chart {
    height: 250px;
  }
  
  .header-left {
    display: none;
  }
}
</style>