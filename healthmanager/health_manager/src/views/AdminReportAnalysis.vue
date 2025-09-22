<template>
  <div class="admin-report-analysis">
    <!-- 头部 -->
    <div class="admin-header">
      <h1 class="page-title">报表与分析</h1>
      <div class="header-actions">
        <button class="create-btn" @click="createNewReport">
          <span class="create-icon">📊</span>
          <span class="create-text">创建报表</span>
        </button>
        <button class="export-btn" @click="exportSelectedReport">
          <span class="export-icon">📤</span>
          <span class="export-text">导出报表</span>
        </button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="report-container">
      <!-- 报表筛选和搜索 -->
      <div class="report-filter">
        <div class="report-type-filter">
          <label>报表类型：</label>
          <select v-model="selectedReportType" @change="onReportTypeChange">
            <option value="all">全部类型</option>
            <option value="user">用户分析报表</option>
            <option value="health">健康数据分析报表</option>
            <option value="system">系统运营报表</option>
            <option value="custom">自定义报表</option>
          </select>
        </div>
        <div class="report-search">
          <input 
            type="text" 
            v-model="searchKeyword" 
            placeholder="搜索报表名称..."
            @keyup.enter="searchReports"
          >
          <button class="search-btn" @click="searchReports">搜索</button>
        </div>
      </div>

      <!-- 报表列表 -->
      <div class="report-list">
        <div 
          class="report-item" 
          v-for="report in filteredReports" 
          :key="report.id"
          :class="{ active: selectedReportId === report.id }"
          @click="selectReport(report.id)"
        >
          <div class="report-info">
            <h3 class="report-name">{{ report.name }}</h3>
            <p class="report-desc">{{ report.description }}</p>
            <div class="report-meta">
              <span class="report-type">{{ getReportTypeLabel(report.type) }}</span>
              <span class="report-date">{{ formatDate(report.createdAt) }}</span>
            </div>
          </div>
          <div class="report-actions">
            <button class="view-btn" @click.stop="viewReport(report.id)">查看</button>
            <button class="edit-btn" @click.stop="editReport(report.id)">编辑</button>
            <button class="delete-btn" @click.stop="deleteReport(report.id)">删除</button>
          </div>
        </div>
      </div>

      <!-- 报表内容预览 -->
      <div class="report-preview" v-if="selectedReport">
        <div class="preview-header">
          <h2>{{ selectedReport.name }}</h2>
          <div class="preview-actions">
            <button class="refresh-btn" @click="refreshReportData">刷新数据</button>
            <button class="print-btn" @click="printReport">打印</button>
          </div>
        </div>
        
        <!-- 报表内容 -->
        <div class="preview-content">
          <!-- 报表概览 -->
          <div class="report-summary">
            <div class="summary-item">
              <span class="summary-label">生成日期</span>
              <span class="summary-value">{{ formatDate(selectedReport.createdAt) }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">数据范围</span>
              <span class="summary-value">{{ selectedReport.dateRange }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">更新时间</span>
              <span class="summary-value">{{ formatDate(selectedReport.updatedAt) }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">生成人</span>
              <span class="summary-value">{{ selectedReport.generatedBy }}</span>
            </div>
          </div>

          <!-- 关键指标 -->
          <div class="report-metrics">
            <h3>关键指标</h3>
            <div class="metrics-grid-small">
              <div class="metric-mini-card" v-for="metric in selectedReport.keyMetrics" :key="metric.name">
                <div class="metric-mini-value">{{ metric.value }}</div>
                <div class="metric-mini-label">{{ metric.name }}</div>
              </div>
            </div>
          </div>

          <!-- 图表分析 -->
          <div class="report-charts">
            <div class="chart-section" v-for="chart in selectedReport.charts" :key="chart.id">
              <h3>{{ chart.title }}</h3>
              <div :id="`chart-${chart.id}`" :ref="el => setChartRef(chart.id, el)" class="chart-container"></div>
            </div>
          </div>

          <!-- 文字分析 -->
          <div class="report-text-analysis" v-if="selectedReport.textAnalysis">
            <h3>数据分析总结</h3>
            <div class="analysis-content">
              <p>{{ selectedReport.textAnalysis }}</p>
            </div>
          </div>

          <!-- 建议与结论 -->
          <div class="report-recommendations" v-if="selectedReport.recommendations">
            <h3>建议与结论</h3>
            <ul class="recommendations-list">
              <li v-for="(rec, index) in selectedReport.recommendations" :key="index">{{ rec }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import * as echarts from 'echarts'

// 报表类型
const selectedReportType = ref('all')

// 搜索关键词
const searchKeyword = ref('')

// 选中的报表ID
const selectedReportId = ref(null)

// 图表引用
const chartRefs = ref({})

// 图表实例
const chartInstances = ref({})

// 模拟报表数据
const reports = ref([
  {
    id: 1,
    name: '月度用户增长分析报告',
    description: '详细分析了本月用户增长趋势、活跃情况和留存率',
    type: 'user',
    createdAt: '2023-06-01',
    updatedAt: '2023-06-30',
    dateRange: '2023年6月1日 - 2023年6月30日',
    generatedBy: '系统管理员',
    keyMetrics: [
      { name: '新增用户', value: '2,345' },
      { name: '活跃用户', value: '12,560' },
      { name: '用户留存率', value: '76.3%' },
      { name: '平均使用时长', value: '28分钟' }
    ],
    charts: [
      {
        id: 101,
        title: '用户增长趋势',
        type: 'line'
      },
      {
        id: 102,
        title: '用户构成分析',
        type: 'pie'
      }
    ],
    textAnalysis: '本月用户增长呈现良好趋势，新增用户较上月增长18.2%，活跃用户增长12.5%。用户留存率保持在76.3%的良好水平。平台用户活跃度持续提升，平均使用时长达到28分钟，较上月增加3.5分钟。建议继续优化用户体验，提升用户粘性。',
    recommendations: [
      '优化新用户引导流程，提高转化率',
      '加强用户运营活动，提升用户活跃度',
      '针对高留存用户群体，推出个性化服务'
    ]
  },
  {
    id: 2,
    name: '健康数据异常监测报告',
    description: '分析了近期健康数据异常情况及相关趋势',
    type: 'health',
    createdAt: '2023-06-25',
    updatedAt: '2023-06-30',
    dateRange: '2023年6月1日 - 2023年6月30日',
    generatedBy: '健康管理员',
    keyMetrics: [
      { name: '异常记录数', value: '1,256' },
      { name: '异常率', value: '8.3%' },
      { name: '处理及时率', value: '92.5%' },
      { name: '用户满意度', value: '87.2%' }
    ],
    charts: [
      {
        id: 201,
        title: '健康异常分布',
        type: 'pie'
      },
      {
        id: 202,
        title: '异常处理时效',
        type: 'bar'
      }
    ],
    textAnalysis: '本月健康数据异常率为8.3%，较上月下降5.2个百分点，表明用户健康状况整体趋好。异常记录处理及时率达到92.5%，用户满意度为87.2%。血压异常和血糖异常是主要异常类型，分别占异常总数的33.5%和24.7%。',
    recommendations: [
      '针对高血压和高血糖用户群体，提供个性化健康指导',
      '优化异常提醒机制，提高用户响应速度',
      '加强健康知识普及，预防常见健康问题'
    ]
  },
  {
    id: 3,
    name: '系统运营性能月报',
    description: '系统运行状况、性能指标和功能使用情况分析',
    type: 'system',
    createdAt: '2023-07-01',
    updatedAt: '2023-07-01',
    dateRange: '2023年6月1日 - 2023年6月30日',
    generatedBy: '技术管理员',
    keyMetrics: [
      { name: '系统可用率', value: '99.8%' },
      { name: '平均响应时间', value: '180ms' },
      { name: '请求成功率', value: '99.9%' },
      { name: '数据存储使用率', value: '65.2%' }
    ],
    charts: [
      {
        id: 301,
        title: '系统性能趋势',
        type: 'line'
      },
      {
        id: 302,
        title: '功能使用分布',
        type: 'bar'
      }
    ],
    textAnalysis: '本月系统运行稳定，可用率达到99.8%，平均响应时间保持在180ms，请求成功率为99.9%，各项性能指标均符合预期。数据存储使用率为65.2%，预计未来三个月内不需要扩容。用户对系统功能的满意度较高，平均达到85%以上。',
    recommendations: [
      '继续监控系统性能，确保稳定运行',
      '根据功能使用情况，优化用户界面布局',
      '定期进行系统维护和数据备份'
    ]
  },
  {
    id: 4,
    name: '季度业务发展分析',
    description: '综合分析第二季度业务发展情况和未来趋势预测',
    type: 'custom',
    createdAt: '2023-07-05',
    updatedAt: '2023-07-05',
    dateRange: '2023年4月1日 - 2023年6月30日',
    generatedBy: '业务经理',
    keyMetrics: [
      { name: '总用户数', value: '52,345' },
      { name: '季度增长率', value: '25.8%' },
      { name: '付费转化率', value: '12.5%' },
      { name: '客户满意度', value: '89.7%' }
    ],
    charts: [
      {
        id: 401,
        title: '季度业务增长趋势',
        type: 'line'
      },
      {
        id: 402,
        title: '业务构成分析',
        type: 'pie'
      },
      {
        id: 403,
        title: '区域分布情况',
        type: 'map'
      }
    ],
    textAnalysis: '第二季度业务发展势头良好，总用户数达到52,345，季度增长率为25.8%，付费转化率为12.5%，客户满意度为89.7%。各项指标均优于预期，显示出平台的良好发展潜力。东部沿海地区用户占比较高，中西部地区有较大增长空间。',
    recommendations: [
      '加大中西部地区市场推广力度',
      '优化付费服务体系，提高转化率',
      '根据用户反馈，持续优化产品功能'
    ]
  }
])

// 筛选后的报表
const filteredReports = computed(() => {
  let result = [...reports.value]
  
  // 按类型筛选
  if (selectedReportType.value !== 'all') {
    result = result.filter(report => report.type === selectedReportType.value)
  }
  
  // 按关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(report => 
      report.name.toLowerCase().includes(keyword) || 
      report.description.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

// 选中的报表
const selectedReport = computed(() => {
  return reports.value.find(report => report.id === selectedReportId.value)
})

// 获取报表类型标签
function getReportTypeLabel(type) {
  const typeMap = {
    'user': '用户分析报表',
    'health': '健康数据分析报表',
    'system': '系统运营报表',
    'custom': '自定义报表'
  }
  return typeMap[type] || type
}

// 格式化日期
function formatDate(dateString) {
  // 实际应用中可以使用更复杂的日期格式化方法
  return dateString
}

// 报表类型变化
function onReportTypeChange() {
  searchKeyword.value = ''
}

// 搜索报表
function searchReports() {
  // 搜索逻辑已在computed中实现
}

// 选择报表
function selectReport(reportId) {
  selectedReportId.value = reportId
  // 延迟初始化图表，确保DOM已更新
  setTimeout(() => {
    initReportCharts()
  }, 100)
}

// 查看报表
function viewReport(reportId) {
  selectReport(reportId)
}

// 编辑报表
function editReport(reportId) {
  showSuccess(`编辑报表 ${reportId}`)
}

// 删除报表
function deleteReport(reportId) {
  if (confirm('确定要删除此报表吗？')) {
    const index = reports.value.findIndex(report => report.id === reportId)
    if (index !== -1) {
      reports.value.splice(index, 1)
      if (selectedReportId.value === reportId) {
        selectedReportId.value = null
      }
      showSuccess('报表删除成功')
    }
  }
}

// 创建新报表
function createNewReport() {
  showSuccess('创建新报表功能待实现')
}

// 导出选中的报表
function exportSelectedReport() {
  if (selectedReportId.value) {
    showSuccess('报表导出成功')
  } else {
    showSuccess('请先选择要导出的报表')
  }
}

// 刷新报表数据
function refreshReportData() {
  showSuccess('报表数据刷新成功')
  // 重新初始化图表
  initReportCharts()
}

// 打印报表
function printReport() {
  showSuccess('打印报表功能待实现')
}

// 设置图表引用
function setChartRef(chartId, el) {
  if (el) {
    chartRefs.value[chartId] = el
  }
}

// 获取图表配置
function getChartOption(chart) {
  // 根据图表类型返回不同的配置
  if (chart.type === 'line') {
    return getLineChartOption()
  } else if (chart.type === 'pie') {
    return getPieChartOption()
  } else if (chart.type === 'bar') {
    return getBarChartOption()
  } else if (chart.type === 'map') {
    return getMapChartOption()
  }
  return {}
}

// 线图配置
function getLineChartOption() {
  // 模拟数据
  const dates = []
  const data = []
  const now = new Date()
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    // 生成随机数据作为示例
    data.push(Math.floor(Math.random() * 300) + 700)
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
        interval: 4
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '数据',
        type: 'line',
        data: data,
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
      }
    ]
  }
}

// 饼图配置
function getPieChartOption() {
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
      orient: 'horizontal',
      bottom: 10,
      left: 'center'
    },
    series: [
      {
        name: '分布',
        type: 'pie',
        radius: ['40%', '70%'],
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
          { value: 350, name: '类别A' },
          { value: 300, name: '类别B' },
          { value: 250, name: '类别C' },
          { value: 100, name: '类别D' }
        ]
      }
    ]
  }
}

// 柱状图配置
function getBarChartOption() {
  // 模拟数据
  const categories = ['类别1', '类别2', '类别3', '类别4', '类别5', '类别6']
  const data = [65, 78, 90, 85, 92, 76]
  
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
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: categories
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '数据',
        type: 'bar',
        data: data,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#1890ff' },
            { offset: 1, color: '#69c0ff' }
          ])
        }
      }
    ]
  }
}

// 地图配置（简化版）
function getMapChartOption() {
  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      borderColor: '#333',
      textStyle: {
        color: '#fff'
      }
    },
    visualMap: {
      min: 0,
      max: 1000,
      left: 'left',
      top: 'bottom',
      text: ['高', '低'],
      calculable: true
    },
    series: [
      {
        name: '数据',
        type: 'scatter',
        coordinateSystem: 'geo',
        data: [
          { value: [116.46, 39.92, 300] },
          { value: [121.48, 31.22, 400] },
          { value: [113.27, 23.13, 250] },
          { value: [120.16, 30.24, 280] },
          { value: [104.07, 30.67, 200] }
        ],
        symbolSize: function (val) {
          return val[2] / 20;
        },
        itemStyle: {
          color: '#1890ff'
        }
      }
    ]
  }
}

// 初始化报表图表
function initReportCharts() {
  // 先销毁已有的图表实例
  Object.values(chartInstances.value).forEach(instance => {
    instance.dispose()
  })
  chartInstances.value = {}
  
  // 初始化新的图表
  if (selectedReport.value) {
    selectedReport.value.charts.forEach(chart => {
      const chartDom = chartRefs.value[chart.id]
      if (chartDom) {
        chartInstances.value[chart.id] = echarts.init(chartDom)
        chartInstances.value[chart.id].setOption(getChartOption(chart))
      }
    })
  }
}

// 显示成功消息
function showSuccess(message) {
  // 实际应用中可以使用Element Plus的Message组件
  alert(message)
}

// 处理窗口大小变化
function handleResize() {
  Object.values(chartInstances.value).forEach(instance => {
    instance.resize()
  })
}

// 组件挂载时初始化
onMounted(() => {
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  Object.values(chartInstances.value).forEach(instance => {
    instance.dispose()
  })
})
</script>

<style scoped>
/* 主容器样式 */
.admin-report-analysis {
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

.create-btn,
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

.create-btn:hover {
  border-color: #52c41a;
  color: #52c41a;
  background-color: #f6ffed;
}

.export-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
  background-color: #e6f7ff;
}

.create-icon,
.export-icon {
  font-size: 16px;
}

/* 内容区域样式 */
.report-container {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 20px;
}

/* 报表筛选样式 */
.report-filter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.report-type-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
}

.report-type-filter select {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  background-color: #fff;
}

.report-search {
  display: flex;
  gap: 8px;
}

.report-search input[type="text"] {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  min-width: 200px;
}

.search-btn {
  padding: 6px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background-color: #1890ff;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.search-btn:hover {
  background-color: #40a9ff;
  border-color: #40a9ff;
}

/* 报表列表样式 */
.report-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.report-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  background-color: #fafafa;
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

.report-info {
  flex: 1;
  min-width: 0;
}

.report-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.report-desc {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.report-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #999;
}

.report-type {
  padding: 2px 8px;
  background-color: #fff;
  border-radius: 12px;
  border: 1px solid #d9d9d9;
}

.report-actions {
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s;
}

.report-item:hover .report-actions {
  opacity: 1;
}

.view-btn,
.edit-btn,
.delete-btn {
  padding: 4px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.view-btn {
  background-color: #1890ff;
  color: #fff;
}

.view-btn:hover {
  background-color: #40a9ff;
}

.edit-btn {
  background-color: #faad14;
  color: #fff;
}

.edit-btn:hover {
  background-color: #ffc53d;
}

.delete-btn {
  background-color: #ff4d4f;
  color: #fff;
}

.delete-btn:hover {
  background-color: #ff7875;
}

/* 报表预览样式 */
.report-preview {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.preview-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.preview-actions {
  display: flex;
  gap: 8px;
}

.refresh-btn,
.print-btn {
  padding: 6px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background-color: #fff;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.refresh-btn:hover {
  border-color: #52c41a;
  color: #52c41a;
}

.print-btn:hover {
  border-color: #faad14;
  color: #faad14;
}

/* 报表内容样式 */
.preview-content {
  background-color: #fafafa;
  border-radius: 8px;
  padding: 20px;
}

/* 报表概览 */
.report-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
  padding: 16px;
  background-color: #fff;
  border-radius: 8px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-label {
  font-size: 14px;
  color: #666;
}

.summary-value {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

/* 关键指标 */
.report-metrics {
  margin-bottom: 30px;
}

.report-metrics h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.metrics-grid-small {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}

.metric-mini-card {
  padding: 12px;
  background-color: #fff;
  border-radius: 6px;
  text-align: center;
}

.metric-mini-value {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}

.metric-mini-label {
  font-size: 12px;
  color: #666;
}

/* 图表分析 */
.report-charts {
  margin-bottom: 30px;
}

.chart-section {
  margin-bottom: 24px;
}

.chart-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.chart-container {
  width: 100%;
  height: 400px;
  background-color: #fff;
  border-radius: 6px;
  padding: 16px;
}

/* 文字分析 */
.report-text-analysis,
.report-recommendations {
  margin-bottom: 30px;
  padding: 16px;
  background-color: #fff;
  border-radius: 6px;
}

.report-text-analysis h3,
.report-recommendations h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.analysis-content {
  font-size: 14px;
  line-height: 1.6;
  color: #333;
}

.recommendations-list {
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  padding-left: 20px;
}

.recommendations-list li {
  margin-bottom: 8px;
}

.recommendations-list li:last-child {
  margin-bottom: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-report-analysis {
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
  
  .report-filter {
    flex-direction: column;
    align-items: stretch;
  }
  
  .report-search input[type="text"] {
    min-width: auto;
    flex: 1;
  }
  
  .report-list {
    grid-template-columns: 1fr;
  }
  
  .report-item {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .report-actions {
    justify-content: flex-end;
    opacity: 1;
  }
  
  .preview-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .preview-actions {
    justify-content: flex-end;
  }
  
  .chart-container {
    height: 300px;
  }
}
</style>