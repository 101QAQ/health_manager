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

// 报告列表
const reports = ref([])

// 当前选择的报告
const selectedReport = ref(null)

// 生成报告的加载状态
const isGeneratingReport = ref(false)

// 初始化模拟报告数据
const initMockReports = () => {
  const mockReports = [
    {
      id: '1',
      title: '2024年3月健康报告',
      generationDate: '2024-04-01',
      period: '2024-03-01至2024-03-31',
      healthScore: 86,
      status: 'excellent', // excellent, good, normal, poor
      summary: '本月健康状况总体良好，体重保持稳定下降趋势，血压和心率在正常范围内。建议增加运动频率和强度，保持良好的睡眠习惯。'
    },
    {
      id: '2',
      title: '2024年2月健康报告',
      generationDate: '2024-03-01',
      period: '2024-02-01至2024-02-29',
      healthScore: 82,
      status: 'good',
      summary: '本月健康状况良好，体重有所下降，血压和心率基本正常。但运动时长略显不足，建议增加每日运动时间。'
    },
    {
      id: '3',
      title: '2024年1月健康报告',
      generationDate: '2024-02-01',
      period: '2024-01-01至2024-01-31',
      healthScore: 79,
      status: 'normal',
      summary: '本月健康状况一般，体重略有波动，血压偶尔偏高。建议调整饮食结构，减少高脂肪食物摄入，增加有氧运动。'
    },
    {
      id: '4',
      title: '2023年12月健康报告',
      generationDate: '2024-01-01',
      period: '2023-12-01至2023-12-31',
      healthScore: 75,
      status: 'normal',
      summary: '本月健康状况一般，体重有所上升，睡眠质量不佳。建议控制饮食，保持规律作息，增加户外运动量。'
    }
  ]
  
  reports.value = mockReports
  // 默认选中最新的报告
  selectedReport.value = mockReports[0]
}

// 获取报告详情（模拟）
const getReportDetails = (reportId) => {
  // 在实际应用中，这里会从服务器获取报告详情
  // 这里使用模拟数据
  const report = reports.value.find(r => r.id === reportId)
  if (report) {
    // 添加详细数据
    return {
      ...report,
      userInfo: {
        name: '张健康',
        gender: '男',
        age: 35,
        height: 175,
        weight: 68.5,
        phone: '138****1234',
        email: 'zhang****@example.com'
      },
      statistics: {
        averageWeight: 68.5,
        averagePressure: { systolic: 122, diastolic: 82 },
        averageHeartRate: 72,
        averageBloodSugar: 5.2,
        totalExerciseTime: 15.5,
        averageSleepTime: 7.5,
        abnormalCount: 3
      },
      trendAnalysis: {
        weight: '下降趋势',
        pressure: '稳定',
        heartRate: '稳定',
        exercise: '略有增加',
        sleep: '基本稳定'
      },
      healthRecommendations: [
        {
          type: '运动',
          content: '建议每周运动时间达到5小时以上，可选择慢跑、游泳、骑自行车等有氧运动。每次运动时间不少于30分钟，每周至少运动5天。',
          icon: '🏃'
        },
        {
          type: '饮食',
          content: '保持均衡饮食，增加新鲜蔬菜和水果的摄入，减少高脂肪、高糖分食物的摄取。建议每日饮水量保持在1500-2000毫升。',
          icon: '🍎'
        },
        {
          type: '睡眠',
          content: '保持规律作息，建议每天22:30前入睡，确保7-8小时的优质睡眠。睡前避免使用电子设备，可通过阅读、听轻音乐等方式放松身心。',
          icon: '😴'
        },
        {
          type: '监测',
          content: '建议每周至少测量一次血压和心率，如有异常及时咨询医生。继续保持每日健康数据记录的习惯，定期关注数据变化趋势。',
          icon: '📊'
        }
      ],
      abnormalAnalysis: [
        {
          type: '血压',
          date: '2024-03-15',
          value: '145/92 mmHg',
          description: '血压偏高，可能与当日工作压力较大、睡眠不足有关。建议保持情绪稳定，保证充足睡眠，定期监测血压变化。',
          suggestion: '如连续三天血压超过140/90 mmHg，建议及时就医。'
        },
        {
          type: '心率',
          date: '2024-03-20',
          value: '105 次/分',
          description: '心率偏快，可能与当日运动后测量有关。建议在静息状态下测量心率，如静息心率持续超过100次/分，建议咨询医生。',
          suggestion: '保持规律运动，增强心肺功能，有助于降低静息心率。'
        }
      ],
      chartsData: {
        weightTrend: {
          labels: ['3/1', '3/5', '3/10', '3/15', '3/20', '3/25', '3/31'],
          data: [70.2, 69.8, 69.5, 69.2, 68.9, 68.7, 68.5]
        },
        pressureTrend: {
          labels: ['3/1', '3/5', '3/10', '3/15', '3/20', '3/25', '3/31'],
          systolic: [120, 121, 119, 145, 123, 121, 122],
          diastolic: [80, 81, 79, 92, 82, 81, 82]
        },
        exerciseTrend: {
          labels: ['第1周', '第2周', '第3周', '第4周'],
          data: [3.2, 3.8, 4.2, 4.3]
        }
      }
    }
  }
  return null
}

// 选择报告
const selectReport = (reportId) => {
  const reportDetails = getReportDetails(reportId)
  if (reportDetails) {
    selectedReport.value = reportDetails
    
    // 确保DOM渲染完成后更新图表
    setTimeout(() => {
      if (document.getElementById('weightTrendChart')) {
        // 如果图表实例不存在，则初始化
        if (!weightTrendChart) {
          initCharts()
        }
        updateCharts()
      }
    }, 100)
  }
}

// 生成新报告
const generateNewReport = () => {
  isGeneratingReport.value = true
  
  // 模拟生成报告的延迟
  setTimeout(() => {
    const now = new Date()
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const monthName = lastMonth.toLocaleString('default', { month: 'long' })
    
    const newReport = {
      id: Date.now().toString(),
      title: `${now.getFullYear()}年${monthName}健康报告`,
      generationDate: now.toISOString().split('T')[0],
      period: `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}-01至${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}-${new Date(now.getFullYear(), now.getMonth(), 0).getDate()}`,
      healthScore: 88,
      status: 'excellent',
      summary: '本月健康状况优秀，各项指标均在正常范围内。体重持续下降，运动时间充足，睡眠质量良好。继续保持当前的健康生活方式。'
    }
    
    reports.value.unshift(newReport)
    selectedReport.value = getReportDetails(newReport.id)
    isGeneratingReport.value = false
    
    alert('健康报告生成成功！')
  }, 1500)
}

// 导出报告
const exportReport = () => {
  // 在实际应用中，这里会调用后端API导出报告为PDF
  alert('报告导出功能已触发！在实际应用中，这里将导出报告为PDF格式。')
}

// 图表实例
let weightTrendChart = null
let pressureTrendChart = null
let exerciseTrendChart = null

// 初始化图表
const initCharts = () => {
  // 检查DOM元素是否存在
  const weightChartDom = document.getElementById('weightTrendChart')
  const pressureChartDom = document.getElementById('pressureTrendChart')
  const exerciseChartDom = document.getElementById('exerciseTrendChart')
  
  if (weightChartDom) {
    weightTrendChart = echarts.init(weightChartDom)
  }
  if (pressureChartDom) {
    pressureTrendChart = echarts.init(pressureChartDom)
  }
  if (exerciseChartDom) {
    exerciseTrendChart = echarts.init(exerciseChartDom)
  }
}

// 更新图表
const updateCharts = () => {
  if (!selectedReport.value || !selectedReport.value.chartsData) return
  
  const chartsData = selectedReport.value.chartsData
  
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
      data: chartsData.weightTrend.labels
    },
    yAxis: {
      type: 'value',
      name: '体重 (kg)',
      min: Math.floor(Math.min(...chartsData.weightTrend.data) - 1),
      max: Math.ceil(Math.max(...chartsData.weightTrend.data) + 1)
    },
    series: [{
      name: '体重',
      type: 'line',
      data: chartsData.weightTrend.data.map(val => val.toFixed(1)),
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
      data: chartsData.pressureTrend.labels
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
        data: chartsData.pressureTrend.systolic.map(val => val.toFixed(0)),
        smooth: true,
        lineStyle: {
          width: 2,
          color: '#ff4d4f'
        }
      },
      {
        name: '舒张压',
        type: 'line',
        data: chartsData.pressureTrend.diastolic.map(val => val.toFixed(0)),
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
      data: chartsData.exerciseTrend.labels
    },
    yAxis: {
      type: 'value',
      name: '运动时长 (小时)',
      min: 0,
      max: Math.ceil(Math.max(...chartsData.exerciseTrend.data) + 1)
    },
    series: [{
      name: '运动时长',
      type: 'bar',
      data: chartsData.exerciseTrend.data.map(val => val.toFixed(1)),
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
          { yAxis: 4, name: '推荐时长' }
        ]
      }
    }]
  }
  
  // 设置图表配置
  weightTrendChart.setOption(weightOption)
  pressureTrendChart.setOption(pressureOption)
  exerciseTrendChart.setOption(exerciseOption)
}

// 获取健康状态对应的样式类
const getStatusClass = (status) => {
  const statusMap = {
    excellent: 'excellent',
    good: 'good',
    normal: 'normal',
    poor: 'poor'
  }
  return statusMap[status] || 'normal'
}

// 获取健康状态对应的文本
const getStatusText = (status) => {
  const statusMap = {
    excellent: '优秀',
    good: '良好',
    normal: '一般',
    poor: '较差'
  }
  return statusMap[status] || '一般'
}

// 生命周期钩子
onMounted(() => {
  initMockReports()
  
  // 监听selectedReport变化，确保数据和DOM都准备好后再初始化图表
  const checkAndInitCharts = () => {
    if (selectedReport.value && selectedReport.value.chartsData) {
      // 确保DOM渲染完成
      setTimeout(() => {
        const hasChartsDOM = document.getElementById('weightTrendChart') && 
                            document.getElementById('pressureTrendChart') && 
                            document.getElementById('exerciseTrendChart')
        
        if (hasChartsDOM) {
          initCharts()
          updateCharts()
        } else {
          // 如果DOM还没准备好，稍后再检查
          setTimeout(checkAndInitCharts, 50)
        }
      }, 100)
    } else {
      // 如果数据还没准备好，稍后再检查
      setTimeout(checkAndInitCharts, 50)
    }
  }
  
  // 开始检查和初始化
  checkAndInitCharts()
  
  // 响应窗口大小变化
  window.addEventListener('resize', () => {
    if (weightTrendChart) weightTrendChart.resize()
    if (pressureTrendChart) pressureTrendChart.resize()
    if (exerciseTrendChart) exerciseTrendChart.resize()
  })
})


</script>

<template>
  <!-- 直接使用UserLayout的布局，移除嵌套的dashboard-container -->
  <div class="page-content">
        <div class="page-header">
          <h1 class="page-title">健康报告</h1>
          <p class="page-description">查看和管理您的健康报告</p>
        </div>
        
        <!-- 报告操作区域 -->
        <div class="report-actions">
          <button 
            class="generate-btn" 
            @click="generateNewReport"
            :disabled="isGeneratingReport"
          >
            <span class="btn-icon">📊</span>
            <span v-if="!isGeneratingReport">生成新报告</span>
            <span v-else>生成中...</span>
          </button>
          <button 
            class="export-btn" 
            @click="exportReport"
            :disabled="!selectedReport"
          >
            <span class="btn-icon">📤</span>
            <span>导出报告</span>
          </button>
        </div>
        
        <!-- 报告列表和详情区域 -->
        <div class="report-container">
          <!-- 报告列表 -->
          <div class="report-list">
            <h2 class="section-title">报告列表</h2>
            <div class="report-list-content">
              <div 
                v-for="report in reports" 
                :key="report.id"
                class="report-item" 
                :class="{ active: selectedReport && selectedReport.id === report.id }"
                @click="selectReport(report.id)"
              >
                <div class="report-item-header">
                  <h3 class="report-title">{{ report.title }}</h3>
                  <span class="report-date">{{ report.generationDate }}</span>
                </div>
                <div class="report-item-body">
                  <div class="report-period">{{ report.period }}</div>
                  <div class="report-score">
                    <span class="score-label">健康评分:</span>
                    <span class="score-value">{{ report.healthScore }}</span>
                    <span class="score-status" :class="getStatusClass(report.status)">{{ getStatusText(report.status) }}</span>
                  </div>
                </div>
                <div class="report-summary">{{ report.summary }}</div>
              </div>
            </div>
          </div>
          
          <!-- 报告详情 -->
          <div class="report-details" v-if="selectedReport">
            <div class="report-header">
              <h2 class="report-details-title">{{ selectedReport.title }}</h2>
              <div class="report-meta">
                <span class="report-meta-item">
                  <span class="meta-label">生成日期:</span>
                  <span class="meta-value">{{ selectedReport.generationDate }}</span>
                </span>
                <span class="report-meta-item">
                  <span class="meta-label">报告周期:</span>
                  <span class="meta-value">{{ selectedReport.period }}</span>
                </span>
              </div>
            </div>
            
            <!-- 健康评分卡片 -->
            <div class="health-score-card">
              <div class="health-score-section">
                <div class="score-circle">
                  <div class="score-number">{{ selectedReport.healthScore }}</div>
                  <div class="score-max">/100</div>
                </div>
                <div class="score-info">
                  <div class="score-label">健康评分</div>
                  <div class="score-status" :class="getStatusClass(selectedReport.status)">{{ getStatusText(selectedReport.status) }}</div>
                  <div class="score-summary">{{ selectedReport.summary }}</div>
                </div>
              </div>
            </div>
            
            <!-- 个人信息卡片 -->
            <div class="info-card">
              <h3 class="card-title">个人基本信息</h3>
              <div class="info-content" v-if="selectedReport.userInfo">
                <div class="info-item">
                  <span class="info-label">姓名:</span>
                  <span class="info-value">{{ selectedReport.userInfo.name }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">性别:</span>
                  <span class="info-value">{{ selectedReport.userInfo.gender }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">年龄:</span>
                  <span class="info-value">{{ selectedReport.userInfo.age }} 岁</span>
                </div>
                <div class="info-item">
                  <span class="info-label">身高:</span>
                  <span class="info-value">{{ selectedReport.userInfo.height }} cm</span>
                </div>
                <div class="info-item">
                  <span class="info-label">体重:</span>
                  <span class="info-value">{{ selectedReport.userInfo.weight }} kg</span>
                </div>
                <div class="info-item">
                  <span class="info-label">手机号码:</span>
                  <span class="info-value">{{ selectedReport.userInfo.phone }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">邮箱:</span>
                  <span class="info-value">{{ selectedReport.userInfo.email }}</span>
                </div>
              </div>
            </div>
            
            <!-- 健康数据统计卡片 -->
            <div class="stats-card">
              <h3 class="card-title">健康数据统计</h3>
              <div class="stats-content" v-if="selectedReport.statistics">
                <div class="stats-grid">
                  <div class="stat-item">
                    <div class="stat-icon">⚖️</div>
                    <div class="stat-info">
                      <div class="stat-label">平均体重</div>
                      <div class="stat-value">{{ selectedReport.statistics.averageWeight.toFixed(1) }} kg</div>
                    </div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-icon">❤️</div>
                    <div class="stat-info">
                      <div class="stat-label">平均血压</div>
                      <div class="stat-value">{{ selectedReport.statistics.averagePressure.systolic }}/{{ selectedReport.statistics.averagePressure.diastolic }} mmHg</div>
                    </div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-icon">💓</div>
                    <div class="stat-info">
                      <div class="stat-label">平均心率</div>
                      <div class="stat-value">{{ selectedReport.statistics.averageHeartRate }} 次/分</div>
                    </div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-icon">🍬</div>
                    <div class="stat-info">
                      <div class="stat-label">平均血糖</div>
                      <div class="stat-value">{{ selectedReport.statistics.averageBloodSugar.toFixed(1) }} mmol/L</div>
                    </div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-icon">🏃</div>
                    <div class="stat-info">
                      <div class="stat-label">总运动时长</div>
                      <div class="stat-value">{{ selectedReport.statistics.totalExerciseTime.toFixed(1) }} 小时</div>
                    </div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-icon">😴</div>
                    <div class="stat-info">
                      <div class="stat-label">平均睡眠</div>
                      <div class="stat-value">{{ selectedReport.statistics.averageSleepTime.toFixed(1) }} 小时</div>
                    </div>
                  </div>
                  <div class="stat-item danger">
                    <div class="stat-icon">⚠️</div>
                    <div class="stat-info">
                      <div class="stat-label">异常数据</div>
                      <div class="stat-value">{{ selectedReport.statistics.abnormalCount }} 项</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 趋势分析卡片 -->
            <div class="trend-analysis-card">
              <h3 class="card-title">趋势分析</h3>
              <div class="trend-content" v-if="selectedReport.trendAnalysis">
                <div class="trend-grid">
                  <div class="trend-item">
                    <div class="trend-label">体重趋势</div>
                    <div class="trend-value">{{ selectedReport.trendAnalysis.weight }}</div>
                  </div>
                  <div class="trend-item">
                    <div class="trend-label">血压趋势</div>
                    <div class="trend-value">{{ selectedReport.trendAnalysis.pressure }}</div>
                  </div>
                  <div class="trend-item">
                    <div class="trend-label">心率趋势</div>
                    <div class="trend-value">{{ selectedReport.trendAnalysis.heartRate }}</div>
                  </div>
                  <div class="trend-item">
                    <div class="trend-label">运动趋势</div>
                    <div class="trend-value">{{ selectedReport.trendAnalysis.exercise }}</div>
                  </div>
                  <div class="trend-item">
                    <div class="trend-label">睡眠趋势</div>
                    <div class="trend-value">{{ selectedReport.trendAnalysis.sleep }}</div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 数据趋势图表 -->
            <div class="charts-card">
              <h3 class="card-title">数据趋势图表</h3>
              <div class="charts-content" v-if="selectedReport.chartsData">
                <div class="chart-item">
                  <div id="weightTrendChart" class="chart"></div>
                </div>
                <div class="chart-item">
                  <div id="pressureTrendChart" class="chart"></div>
                </div>
                <div class="chart-item">
                  <div id="exerciseTrendChart" class="chart"></div>
                </div>
              </div>
            </div>
            
            <!-- 异常数据分析卡片 -->
            <div class="abnormal-analysis-card" v-if="selectedReport.abnormalAnalysis && selectedReport.abnormalAnalysis.length > 0">
              <h3 class="card-title">异常数据分析</h3>
              <div class="abnormal-content">
                <div 
                  v-for="(item, index) in selectedReport.abnormalAnalysis" 
                  :key="index"
                  class="abnormal-item"
                >
                  <div class="abnormal-header">
                    <div class="abnormal-type">{{ item.type }}</div>
                    <div class="abnormal-date">{{ item.date }}</div>
                  </div>
                  <div class="abnormal-value">{{ item.value }}</div>
                  <div class="abnormal-description">{{ item.description }}</div>
                  <div class="abnormal-suggestion">
                    <span class="suggestion-label">建议:</span>
                    <span class="suggestion-content">{{ item.suggestion }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 健康建议卡片 -->
            <div class="recommendations-card" v-if="selectedReport.healthRecommendations">
              <h3 class="card-title">健康建议</h3>
              <div class="recommendations-content">
                <div 
                  v-for="(item, index) in selectedReport.healthRecommendations" 
                  :key="index"
                  class="recommendation-item"
                >
                  <div class="recommendation-header">
                    <div class="recommendation-icon">{{ item.icon }}</div>
                    <div class="recommendation-type">{{ item.type }}</div>
                  </div>
                  <div class="recommendation-content">{{ item.content }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
  </div>
</template>

<style scoped>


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

/* 报告操作按钮 */
.report-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.generate-btn,
.export-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.generate-btn {
  background-color: #1890ff;
  color: white;
}

.generate-btn:hover:not(:disabled) {
  background-color: #40a9ff;
}

.generate-btn:disabled {
  background-color: #d9d9d9;
  cursor: not-allowed;
}

.export-btn {
  background-color: #52c41a;
  color: white;
}

.export-btn:hover:not(:disabled) {
  background-color: #73d13d;
}

.export-btn:disabled {
  background-color: #d9d9d9;
  cursor: not-allowed;
}

/* 报告容器 */
.report-container {
  display: flex;
  gap: 24px;
  height: calc(100% - 180px);
}

/* 报告列表 */
.report-list {
  width: 360px;
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.report-list-content {
  flex: 1;
  overflow-y: auto;
}

.report-item {
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.report-item:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.report-item.active {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.report-item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.report-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.report-date {
  font-size: 12px;
  color: #999;
}

.report-item-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.report-period {
  font-size: 12px;
  color: #666;
}

.report-score {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-label {
  font-size: 12px;
  color: #666;
}

.score-value {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.score-status {
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 500;
  color: white;
}

.score-status.excellent {
  background-color: #52c41a;
}

.score-status.good {
  background-color: #1890ff;
}

.score-status.normal {
  background-color: #faad14;
}

.score-status.poor {
  background-color: #ff4d4f;
}

.report-summary {
  font-size: 12px;
  color: #666;
  line-height: 1.4;
}

/* 报告详情 */
.report-details {
  flex: 1;
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}

.report-header {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.report-details-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.report-meta {
  display: flex;
  gap: 24px;
}

.report-meta-item {
  display: flex;
  gap: 8px;
  align-items: center;
}

.meta-label {
  font-size: 14px;
  color: #666;
}

.meta-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* 健康评分卡片 */
.health-score-card {
  background-color: #f0f9ff;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
}

.health-score-section {
  display: flex;
  align-items: center;
  gap: 24px;
}

.score-circle {
  position: relative;
  width: 120px;
  height: 120px;
  background-color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.score-number {
  font-size: 36px;
  font-weight: 600;
  color: #1890ff;
}

.score-max {
  position: absolute;
  bottom: 24px;
  font-size: 14px;
  color: #999;
}

.score-info {
  flex: 1;
}

/* 信息卡片通用样式 */
.info-card,
.stats-card,
.trend-analysis-card,
.charts-card,
.abnormal-analysis-card,
.recommendations-card {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

/* 个人信息卡片 */
.info-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 14px;
  color: #666;
}

.info-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* 健康数据统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background-color: #fafafa;
  border-radius: 6px;
}

.stat-item.danger {
  background-color: #fff1f0;
}

.stat-icon {
  font-size: 20px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 2px;
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

/* 趋势分析卡片 */
.trend-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
}

.trend-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background-color: #fafafa;
  border-radius: 6px;
}

.trend-label {
  font-size: 12px;
  color: #666;
}

.trend-value {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

/* 图表卡片 */
.charts-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.chart-item {
  background-color: #fafafa;
  border-radius: 6px;
  padding: 16px;
}

.chart {
  width: 100%;
  height: 300px;
}

/* 异常数据分析卡片 */
.abnormal-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.abnormal-item {
  padding: 16px;
  background-color: #fff1f0;
  border-left: 4px solid #ff4d4f;
  border-radius: 6px;
}

.abnormal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.abnormal-type {
  font-size: 14px;
  font-weight: 600;
  color: #ff4d4f;
}

.abnormal-date {
  font-size: 12px;
  color: #999;
}

.abnormal-value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.abnormal-description {
  font-size: 14px;
  color: #666;
  line-height: 1.4;
  margin-bottom: 8px;
}

.abnormal-suggestion {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
}

.suggestion-label {
  font-weight: 600;
}

/* 健康建议卡片 */
.recommendations-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommendation-item {
  padding: 16px;
  background-color: #f6ffed;
  border-radius: 6px;
}

.recommendation-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.recommendation-icon {
  font-size: 18px;
}

.recommendation-type {
  font-size: 14px;
  font-weight: 600;
  color: #52c41a;
}

.recommendation-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .report-container {
    flex-direction: column;
    height: auto;
  }
  
  .report-list {
    width: 100%;
    max-height: 300px;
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
  
  .report-actions {
    flex-direction: column;
  }
  
  .report-meta {
    flex-direction: column;
    gap: 8px;
  }
  
  .health-score-section {
    flex-direction: column;
    text-align: center;
  }
  
  .info-content,
  .stats-grid,
  .trend-grid {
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