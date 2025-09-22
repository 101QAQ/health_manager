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

// 当前激活的标签页
const activeTab = ref('dataAlerts') // dataAlerts, planAlerts, riskAlerts

// 模拟异常数据预警列表
const dataAlerts = ref([
  {
    id: '1',
    type: '血压',
    level: 'high',
    value: '165/102 mmHg',
    time: '2024-03-20 18:30',
    message: '您的血压值偏高，建议立即休息并再次测量，如持续偏高，请及时就医。',
    status: 'unread',
    category: 'data',
    details: {
      normalRange: '90-140/60-90 mmHg',
      currentReading: '165/102 mmHg',
      suggestion: '立即休息并在30分钟后再次测量，如果收缩压持续超过160或舒张压超过100，请及时就医。'
    }
  },
  {
    id: '2',
    type: '心率',
    level: 'high',
    value: '112 次/分',
    time: '2024-03-20 12:15',
    message: '您的心率偏快，请注意休息，避免剧烈运动。',
    status: 'unread',
    category: 'data',
    details: {
      normalRange: '60-100 次/分',
      currentReading: '112 次/分',
      suggestion: '请注意休息，避免剧烈运动，保持情绪稳定，如心率持续偏快，请咨询医生。'
    }
  },
  {
    id: '3',
    type: '血糖',
    level: 'high',
    value: '8.9 mmol/L',
    time: '2024-03-19 10:45',
    message: '您的空腹血糖值偏高，建议控制饮食并增加运动。',
    status: 'read',
    category: 'data',
    details: {
      normalRange: '3.9-6.1 mmol/L',
      currentReading: '8.9 mmol/L',
      suggestion: '控制碳水化合物摄入，增加有氧运动，保持规律作息，定期监测血糖变化。'
    }
  },
  {
    id: '4',
    type: '体重',
    level: 'warning',
    value: '78.5 kg',
    time: '2024-03-18 08:00',
    message: '您的体重较上周有所增加，建议调整饮食结构并增加运动量。',
    status: 'read',
    category: 'data',
    details: {
      comparedValue: '76.8 kg',
      change: '+1.7 kg',
      suggestion: '调整饮食结构，减少高热量食物摄入，增加有氧运动频率，每周至少运动3-5次。'
    }
  },
  {
    id: '5',
    type: '睡眠',
    level: 'low',
    value: '5.2 小时',
    time: '2024-03-17 07:30',
    message: '您的睡眠时间不足，建议调整作息，保证充足睡眠。',
    status: 'read',
    category: 'data',
    details: {
      recommended: '7-9 小时',
      suggestion: '保持规律作息，避免睡前使用电子设备，创造良好的睡眠环境，可尝试冥想或放松技巧帮助入睡。'
    }
  }
])

// 模拟计划执行预警列表
const planAlerts = ref([
  {
    id: 'p1',
    type: '未完成任务',
    planName: '30天减重计划',
    taskName: '睡前30分钟运动',
    time: '2024-03-20 22:45',
    message: '您有一项计划任务未完成，请尽快完成。',
    status: 'unread',
    category: 'plan',
    overdueMinutes: 15
  },
  {
    id: 'p2',
    type: '连续未完成',
    planName: '改善睡眠计划',
    taskName: '22:00前关闭电子设备',
    time: '2024-03-19 22:30',
    message: '您已连续3天未完成该任务，建议调整计划或寻求帮助。',
    status: 'read',
    category: 'plan',
    consecutiveDays: 3
  },
  {
    id: 'p3',
    type: '计划进度落后',
    planName: '高血压管理计划',
    time: '2024-03-18 09:00',
    message: '您的计划进度落后于预期，建议增加执行频率。',
    status: 'read',
    category: 'plan',
    expectedProgress: 75,
    actualProgress: 62
  },
  {
    id: 'p4',
    type: '即将到期',
    planName: '增肌计划',
    time: '2024-03-15 10:00',
    message: '您的增肌计划将于3天后到期，请注意完成剩余任务。',
    status: 'read',
    category: 'plan',
    daysLeft: 3
  }
])

// 模拟健康风险预警列表
const riskAlerts = ref([
  {
    id: 'r1',
    type: '高血压风险',
    level: 'high',
    time: '2024-03-15 16:00',
    message: '根据您最近的血压数据，您存在高血压风险，请及时调整生活方式并咨询医生。',
    status: 'unread',
    category: 'risk',
    riskFactors: ['血压持续偏高', '家族高血压史', '缺乏运动'],
    suggestions: [
      '减少盐的摄入量，每天不超过5克',
      '增加有氧运动，每周至少150分钟',
      '保持健康体重，BMI控制在18.5-23.9之间',
      '定期监测血压，每周至少3次',
      '咨询医生，考虑是否需要药物治疗'
    ],
    trendData: [145, 152, 158, 165, 162, 159, 165]
  },
  {
    id: 'r2',
    type: '肥胖风险',
    level: 'medium',
    time: '2024-03-10 14:00',
    message: '根据您的体重和身高数据，您的BMI已超过正常范围，存在肥胖风险。',
    status: 'read',
    category: 'risk',
    riskFactors: ['BMI偏高', '缺乏运动', '饮食不健康'],
    suggestions: [
      '调整饮食结构，增加蔬菜和水果摄入',
      '减少高热量、高脂肪食物的摄入',
      '每天进行至少30分钟的中等强度运动',
      '制定合理的减重目标，每周减重0.5-1kg'
    ],
    trendData: [25.2, 25.5, 25.8, 26.1, 26.3, 26.5, 26.7]
  },
  {
    id: 'r3',
    type: '糖尿病风险',
    level: 'medium',
    time: '2024-03-05 10:30',
    message: '您的血糖值有升高趋势，建议调整饮食并增加运动，定期监测血糖。',
    status: 'read',
    category: 'risk',
    riskFactors: ['血糖值偏高', '年龄增长', '家族糖尿病史'],
    suggestions: [
      '控制碳水化合物摄入，选择低GI食物',
      '增加膳食纤维摄入',
      '保持规律运动，每周至少150分钟中等强度运动',
      '定期监测空腹血糖和餐后血糖',
      '保持健康体重'
    ],
    trendData: [5.8, 6.1, 6.3, 6.5, 6.7, 6.9, 7.1]
  },
  {
    id: 'r4',
    type: '睡眠障碍风险',
    level: 'warning',
    time: '2024-03-01 08:00',
    message: '您的睡眠质量较差且睡眠时间不足，长期如此可能影响健康。',
    status: 'read',
    category: 'risk',
    riskFactors: ['睡眠时间不足', '睡眠质量差', '睡前使用电子设备'],
    suggestions: [
      '保持规律的作息时间',
      '睡前1小时避免使用电子设备',
      '创造安静、舒适的睡眠环境',
      '避免睡前摄入咖啡因和大量食物',
      '尝试放松技巧，如冥想或深呼吸练习'
    ],
    trendData: [6.2, 5.8, 5.5, 5.9, 6.1, 5.7, 5.2]
  }
])

// 所有预警信息的总数
const totalAlerts = computed(() => {
  return dataAlerts.value.length + planAlerts.value.length + riskAlerts.value.length
})

// 未读预警信息的总数
const unreadAlertsCount = computed(() => {
  const dataUnread = dataAlerts.value.filter(alert => alert.status === 'unread').length
  const planUnread = planAlerts.value.filter(alert => alert.status === 'unread').length
  const riskUnread = riskAlerts.value.filter(alert => alert.status === 'unread').length
  return dataUnread + planUnread + riskUnread
})

// 当前选中的预警详情
const selectedAlert = ref(null)

// 切换标签页
const switchTab = (tabName) => {
  activeTab.value = tabName
  selectedAlert.value = null // 切换标签页时重置选中的预警
}

// 标记为已读
const markAsRead = (alertId, category) => {
  if (category === 'data') {
    const alert = dataAlerts.value.find(a => a.id === alertId)
    if (alert) alert.status = 'read'
  } else if (category === 'plan') {
    const alert = planAlerts.value.find(a => a.id === alertId)
    if (alert) alert.status = 'read'
  } else if (category === 'risk') {
    const alert = riskAlerts.value.find(a => a.id === alertId)
    if (alert) alert.status = 'read'
  }
}

// 查看预警详情
const viewAlertDetails = (alert) => {
  if (selectedAlert.value && selectedAlert.value.id === alert.id) {
    selectedAlert.value = null
    // 如果有图表实例，销毁它
    if (trendChart) {
      trendChart.dispose()
      trendChart = null
    }
  } else {
    selectedAlert.value = alert
    // 如果是未读状态，标记为已读
    if (alert.status === 'unread') {
      markAsRead(alert.id, alert.category)
    }
    
    // 如果是有趋势数据的风险预警，检查DOM后初始化图表
    if (alert.category === 'risk' && alert.trendData) {
      // 延迟一小段时间，确保DOM已更新
      setTimeout(() => {
        initTrendChart()
      }, 100)
    }
  }
}

// 忽略预警
const dismissAlert = (alertId, category) => {
  if (category === 'data') {
    dataAlerts.value = dataAlerts.value.filter(alert => alert.id !== alertId)
  } else if (category === 'plan') {
    planAlerts.value = planAlerts.value.filter(alert => alert.id !== alertId)
  } else if (category === 'risk') {
    riskAlerts.value = riskAlerts.value.filter(alert => alert.id !== alertId)
  }
  
  // 如果忽略的是当前查看的预警，重置选中状态
  if (selectedAlert.value && selectedAlert.value.id === alertId) {
    selectedAlert.value = null
  }
}

// 全部标记为已读
const markAllAsRead = (category) => {
  if (category === 'data') {
    dataAlerts.value.forEach(alert => { alert.status = 'read' })
  } else if (category === 'plan') {
    planAlerts.value.forEach(alert => { alert.status = 'read' })
  } else if (category === 'risk') {
    riskAlerts.value.forEach(alert => { alert.status = 'read' })
  }
}

// 图表实例
let trendChart = null

// 初始化图表
const initTrendChart = () => {
  const chartDom = document.getElementById('trendChart')
  if (chartDom) {
    // 如果已经存在图表实例，先销毁
    if (trendChart) {
      trendChart.dispose()
    }
    trendChart = echarts.init(chartDom)
    updateTrendChart()
  }
}

// 更新趋势图表
const updateTrendChart = () => {
  if (!selectedAlert.value || !trendChart || !selectedAlert.value.trendData) return
  
  const option = {
    title: {
      text: `${selectedAlert.value.type}趋势图`,
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'axis'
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
      data: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周']
    },
    yAxis: {
      type: 'value'
    },
    series: [{
      name: selectedAlert.value.type,
      type: 'line',
      data: selectedAlert.value.trendData,
      smooth: true,
      lineStyle: {
        width: 3,
        color: getTrendColor(selectedAlert.value.level)
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: `${getTrendColor(selectedAlert.value.level)}80` },
          { offset: 1, color: `${getTrendColor(selectedAlert.value.level)}20` }
        ])
      },
      markLine: {
        silent: true,
        lineStyle: {
          color: '#faad14',
          type: 'dashed'
        },
        data: getWarningThresholdLine(selectedAlert.value.type)
      }
    }]
  }
  
  trendChart.setOption(option)
}

// 根据预警级别获取趋势图颜色
const getTrendColor = (level) => {
  switch (level) {
    case 'high': return '#ff4d4f'
    case 'medium': return '#faad14'
    case 'warning': return '#1890ff'
    case 'low': return '#52c41a'
    default: return '#666'
  }
}

// 获取警戒线配置
const getWarningThresholdLine = (type) => {
  const thresholds = {
    '高血压风险': [{ yAxis: 140, name: '高血压警戒线' }],
    '肥胖风险': [{ yAxis: 24, name: '肥胖警戒线' }],
    '糖尿病风险': [{ yAxis: 6.1, name: '糖尿病警戒线' }],
    '睡眠障碍风险': [{ yAxis: 7, name: '建议睡眠时间' }]
  }
  return thresholds[type] || []
}

// 生命周期钩子
onMounted(() => {
  // 响应窗口大小变化
  window.addEventListener('resize', () => {
    if (trendChart) trendChart.resize()
  })
})

// 获取预警图标
const getAlertIcon = (type) => {
  const icons = {
    '血压': '💓',
    '心率': '💓',
    '血糖': '🩸',
    '体重': '⚖️',
    '睡眠': '😴',
    '其他': '📊'
  }
  return icons[type] || '📊'
}

// 获取风险等级文本
const getRiskLevelText = (level) => {
  const levels = {
    'high': '高风险',
    'medium': '中风险',
    'warning': '警告',
    'low': '低风险'
  }
  return levels[level] || '未知'
}
</script>

<template>
    <!-- 页面内容 -->
    <div class="page-content">
        <div class="page-header">
          <h1 class="page-title">健康预警</h1>
          <p class="page-description">系统实时监测您的健康数据，及时发现异常并预警</p>
          <div class="alert-summary">
            <span class="summary-item total">
              总预警: <strong>{{ totalAlerts }}</strong>
            </span>
            <span class="summary-item unread">
              未读: <strong>{{ unreadAlertsCount }}</strong>
            </span>
          </div>
        </div>
        
        <!-- 标签页导航 -->
        <div class="tabs">
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'dataAlerts' }"
            @click="switchTab('dataAlerts')"
          >
            异常数据预警
            <span v-if="dataAlerts.filter(a => a.status === 'unread').length > 0" class="badge">
              {{ dataAlerts.filter(a => a.status === 'unread').length }}
            </span>
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'planAlerts' }"
            @click="switchTab('planAlerts')"
          >
            计划执行预警
            <span v-if="planAlerts.filter(a => a.status === 'unread').length > 0" class="badge">
              {{ planAlerts.filter(a => a.status === 'unread').length }}
            </span>
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'riskAlerts' }"
            @click="switchTab('riskAlerts')"
          >
            健康风险预警
            <span v-if="riskAlerts.filter(a => a.status === 'unread').length > 0" class="badge">
              {{ riskAlerts.filter(a => a.status === 'unread').length }}
            </span>
          </button>
        </div>
        
        <div class="tab-content">
          <!-- 异常数据预警标签页内容 -->
          <div v-if="activeTab === 'dataAlerts'" class="alerts-content">
            <div class="alerts-header">
              <h2 class="section-title">异常数据预警</h2>
              <button 
                class="mark-all-read-btn" 
                @click="markAllAsRead('data')"
                :disabled="dataAlerts.filter(a => a.status === 'unread').length === 0"
              >
                全部标记为已读
              </button>
            </div>
            
            <div class="alerts-list">
              <div 
                v-for="alert in dataAlerts" 
                :key="alert.id"
                class="alert-item" 
                :class="{ 
                  unread: alert.status === 'unread',
                  'level-high': alert.level === 'high',
                  'level-medium': alert.level === 'medium',
                  'level-warning': alert.level === 'warning',
                  'level-low': alert.level === 'low',
                  expanded: selectedAlert && selectedAlert.id === alert.id
                }"
              >
                <div class="alert-header" @click="viewAlertDetails(alert)">
                  <div class="alert-icon" :class="`icon-${alert.type.toLowerCase()}`">
                    {{ getAlertIcon(alert.type) }}
                  </div>
                  <div class="alert-info">
                    <div class="alert-type">
                      <span class="type-badge" :class="`level-${alert.level}`">
                        {{ alert.type }}
                      </span>
                    </div>
                    <div class="alert-message">{{ alert.message }}</div>
                    <div class="alert-meta">
                      <span class="alert-value">{{ alert.value }}</span>
                      <span class="alert-time">{{ alert.time }}</span>
                    </div>
                  </div>
                  <div class="alert-actions">
                    <button 
                      v-if="alert.status === 'unread'"
                      class="action-btn read-btn"
                      @click.stop="markAsRead(alert.id, 'data')"
                    >
                      标记已读
                    </button>
                    <button 
                      class="action-btn dismiss-btn"
                      @click.stop="dismissAlert(alert.id, 'data')"
                    >
                      忽略
                    </button>
                  </div>
                </div>
                
                <!-- 预警详情 -->
                <div v-if="selectedAlert && selectedAlert.id === alert.id" class="alert-details">
                  <div class="details-content">
                    <div class="detail-row">
                      <div class="detail-label">测量值:</div>
                      <div class="detail-value">{{ alert.details.currentReading || alert.value }}</div>
                    </div>
                    <div v-if="alert.details.normalRange" class="detail-row">
                      <div class="detail-label">正常范围:</div>
                      <div class="detail-value">{{ alert.details.normalRange }}</div>
                    </div>
                    <div v-if="alert.details.comparedValue" class="detail-row">
                      <div class="detail-label">相比上次:</div>
                      <div class="detail-value">
                        <span :class="alert.details.change.includes('+') ? 'increase' : 'decrease'">
                          {{ alert.details.change }}
                        </span>
                      </div>
                    </div>
                    <div v-if="alert.details.recommended" class="detail-row">
                      <div class="detail-label">建议时长:</div>
                      <div class="detail-value">{{ alert.details.recommended }}</div>
                    </div>
                    <div class="detail-row suggestion">
                      <div class="detail-label">建议:</div>
                      <div class="detail-value">{{ alert.details.suggestion }}</div>
                    </div>
                  </div>
                  
                  <div class="related-actions">
                    <button 
                      class="related-btn"
                      @click="navigateToRelatedPage('dataRecord')"
                    >
                      查看详细记录
                    </button>
                    <button 
                      class="related-btn"
                      @click="navigateToRelatedPage('dataAnalysis')"
                    >
                      查看数据分析
                    </button>
                    <button 
                      class="related-btn"
                      @click="navigateToRelatedPage('consultation')"
                    >
                      咨询医生
                    </button>
                  </div>
                </div>
              </div>
              
              <div v-if="dataAlerts.length === 0" class="empty-state">
                <div class="empty-icon">✅</div>
                <div class="empty-text">暂无异常数据预警</div>
                <div class="empty-subtext">您的健康数据一切正常，请继续保持良好的生活习惯</div>
              </div>
            </div>
          </div>
          
          <!-- 计划执行预警标签页内容 -->
          <div v-if="activeTab === 'planAlerts'" class="alerts-content">
            <div class="alerts-header">
              <h2 class="section-title">计划执行预警</h2>
              <button 
                class="mark-all-read-btn" 
                @click="markAllAsRead('plan')"
                :disabled="planAlerts.filter(a => a.status === 'unread').length === 0"
              >
                全部标记为已读
              </button>
            </div>
            
            <div class="alerts-list">
              <div 
                v-for="alert in planAlerts" 
                :key="alert.id"
                class="alert-item" 
                :class="{ 
                  unread: alert.status === 'unread',
                  expanded: selectedAlert && selectedAlert.id === alert.id
                }"
              >
                <div class="alert-header" @click="viewAlertDetails(alert)">
                  <div class="alert-icon icon-plan">
                    📅
                  </div>
                  <div class="alert-info">
                    <div class="alert-type">
                      <span class="type-badge plan-badge">
                        {{ alert.type }}
                      </span>
                    </div>
                    <div class="alert-message">{{ alert.message }}</div>
                    <div class="alert-meta">
                      <span class="alert-plan">
                        {{ alert.planName }}
                        <span v-if="alert.taskName">- {{ alert.taskName }}</span>
                      </span>
                      <span class="alert-time">{{ alert.time }}</span>
                    </div>
                  </div>
                  <div class="alert-actions">
                    <button 
                      v-if="alert.status === 'unread'"
                      class="action-btn read-btn"
                      @click.stop="markAsRead(alert.id, 'plan')"
                    >
                      标记已读
                    </button>
                    <button 
                      class="action-btn dismiss-btn"
                      @click.stop="dismissAlert(alert.id, 'plan')"
                    >
                      忽略
                    </button>
                  </div>
                </div>
                
                <!-- 预警详情 -->
                <div v-if="selectedAlert && selectedAlert.id === alert.id" class="alert-details">
                  <div class="details-content">
                    <div class="detail-row">
                      <div class="detail-label">计划名称:</div>
                      <div class="detail-value">{{ alert.planName }}</div>
                    </div>
                    <div v-if="alert.taskName" class="detail-row">
                      <div class="detail-label">任务名称:</div>
                      <div class="detail-value">{{ alert.taskName }}</div>
                    </div>
                    <div v-if="alert.overdueMinutes" class="detail-row">
                      <div class="detail-label">已逾期:</div>
                      <div class="detail-value">
                        <span class="overdue"> {{ alert.overdueMinutes }} 分钟</span>
                      </div>
                    </div>
                    <div v-if="alert.consecutiveDays" class="detail-row">
                      <div class="detail-label">连续未完成:</div>
                      <div class="detail-value">
                        <span class="consecutive"> {{ alert.consecutiveDays }} 天</span>
                      </div>
                    </div>
                    <div v-if="alert.expectedProgress" class="detail-row">
                      <div class="detail-label">计划进度:</div>
                      <div class="detail-value">
                        实际 {{ alert.actualProgress }}% / 预期 {{ alert.expectedProgress }}%
                        <div class="progress-bar small">
                          <div 
                            class="progress-fill"
                            :style="{ width: alert.actualProgress + '%' }"
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div v-if="alert.daysLeft" class="detail-row">
                      <div class="detail-label">剩余天数:</div>
                      <div class="detail-value">{{ alert.daysLeft }} 天</div>
                    </div>
                  </div>
                  
                  <div class="related-actions">
                    <button 
                      class="related-btn"
                      @click="navigateToRelatedPage('healthPlan')"
                    >
                      查看/修改计划
                    </button>
                    <button 
                      class="related-btn"
                      @click="navigateToRelatedPage('consultation')"
                    >
                      获取帮助
                    </button>
                  </div>
                </div>
              </div>
              
              <div v-if="planAlerts.length === 0" class="empty-state">
                <div class="empty-icon">✅</div>
                <div class="empty-text">暂无计划执行预警</div>
                <div class="empty-subtext">您的健康计划执行情况良好，请继续保持</div>
              </div>
            </div>
          </div>
          
          <!-- 健康风险预警标签页内容 -->
          <div v-if="activeTab === 'riskAlerts'" class="alerts-content">
            <div class="alerts-header">
              <h2 class="section-title">健康风险预警</h2>
              <button 
                class="mark-all-read-btn" 
                @click="markAllAsRead('risk')"
                :disabled="riskAlerts.filter(a => a.status === 'unread').length === 0"
              >
                全部标记为已读
              </button>
            </div>
            
            <div class="alerts-list">
              <div 
                v-for="alert in riskAlerts" 
                :key="alert.id"
                class="alert-item" 
                :class="{ 
                  unread: alert.status === 'unread',
                  'level-high': alert.level === 'high',
                  'level-medium': alert.level === 'medium',
                  'level-warning': alert.level === 'warning',
                  'level-low': alert.level === 'low',
                  expanded: selectedAlert && selectedAlert.id === alert.id
                }"
              >
                <div class="alert-header" @click="viewAlertDetails(alert)">
                  <div class="alert-icon icon-risk">
                    ⚠️
                  </div>
                  <div class="alert-info">
                    <div class="alert-type">
                      <span class="type-badge" :class="`level-${alert.level}`">
                        {{ alert.type }}
                      </span>
                    </div>
                    <div class="alert-message">{{ alert.message }}</div>
                    <div class="alert-meta">
                      <span class="alert-risk-level">
                        风险等级: 
                        <span :class="`level-text level-${alert.level}`">
                          {{ getRiskLevelText(alert.level) }}
                        </span>
                      </span>
                      <span class="alert-time">{{ alert.time }}</span>
                    </div>
                  </div>
                  <div class="alert-actions">
                    <button 
                      v-if="alert.status === 'unread'"
                      class="action-btn read-btn"
                      @click.stop="markAsRead(alert.id, 'risk')"
                    >
                      标记已读
                    </button>
                    <button 
                      class="action-btn dismiss-btn"
                      @click.stop="dismissAlert(alert.id, 'risk')"
                    >
                      忽略
                    </button>
                  </div>
                </div>
                
                <!-- 预警详情 -->
                <div v-if="selectedAlert && selectedAlert.id === alert.id" class="alert-details">
                  <div class="details-content">
                    <!-- 风险因素 -->
                    <div class="risk-factors">
                      <h4>风险因素</h4>
                      <ul>
                        <li v-for="(factor, index) in alert.riskFactors" :key="index">
                          {{ factor }}
                        </li>
                      </ul>
                    </div>
                    
                    <!-- 建议措施 -->
                    <div class="suggestions">
                      <h4>建议措施</h4>
                      <ul>
                        <li v-for="(suggestion, index) in alert.suggestions" :key="index">
                          {{ suggestion }}
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <!-- 趋势图表 -->
                  <div v-if="alert.trendData" class="trend-chart-section">
                    <h4>数据趋势</h4>
                    <div id="trendChart" class="trend-chart"></div>
                  </div>
                  
                  <div class="related-actions">
                    <button 
                      class="related-btn"
                      @click="navigateToRelatedPage('healthReport')"
                    >
                      查看健康报告
                    </button>
                    <button 
                      class="related-btn"
                      @click="navigateToRelatedPage('dataAnalysis')"
                    >
                      查看详细数据分析
                    </button>
                    <button 
                      class="related-btn"
                      @click="navigateToRelatedPage('consultation')"
                    >
                      咨询专业医生
                    </button>
                  </div>
                </div>
              </div>
              
              <div v-if="riskAlerts.length === 0" class="empty-state">
                <div class="empty-icon">✅</div>
                <div class="empty-text">暂无健康风险预警</div>
                <div class="empty-subtext">您的健康状况良好，请继续保持健康的生活方式</div>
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
  margin-bottom: 16px;
}

.alert-summary {
  display: flex;
  gap: 24px;
  font-size: 14px;
}

.summary-item.total {
  color: #666;
}

.summary-item.unread {
  color: #ff4d4f;
}

.summary-item strong {
  font-size: 18px;
  font-weight: 600;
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
  position: relative;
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

.badge {
  position: absolute;
  top: 8px;
  right: 16px;
  background-color: #ff4d4f;
  color: white;
  min-width: 20px;
  height: 20px;
  border-radius: 10px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
}

/* 标签页内容通用样式 */
.tab-content {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.alerts-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.mark-all-read-btn {
  padding: 8px 16px;
  background-color: #f0f0f0;
  color: #666;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.mark-all-read-btn:hover:not(:disabled) {
  background-color: #e6f7ff;
  color: #1890ff;
}

.mark-all-read-btn:disabled {
  background-color: #f5f5f5;
  color: #999;
  cursor: not-allowed;
}

/* 预警列表样式 */
.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.alert-item {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s;
}

.alert-item.unread {
  border-left: 4px solid #ff4d4f;
  background-color: #fff2f0;
}

.alert-item.level-high {
  border-color: #ffccc7;
}

.alert-item.level-medium {
  border-color: #fff1b8;
}

.alert-item.level-warning {
  border-color: #bae7ff;
}

.alert-item.level-low {
  border-color: #f6ffed;
}

.alert-item.expanded {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.alert-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.alert-header:hover {
  background-color: #fafafa;
}

.alert-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.icon-plan {
  background-color: #e6f7ff;
}

.icon-risk {
  background-color: #fff7e6;
}

.alert-info {
  flex: 1;
}

.alert-type {
  margin-bottom: 8px;
}

.type-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.type-badge.plan-badge {
  background-color: #e6f7ff;
  color: #1890ff;
}

.type-badge.level-high {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.type-badge.level-medium {
  background-color: #fff7e6;
  color: #fa8c16;
}

.type-badge.level-warning {
  background-color: #e6f7ff;
  color: #1890ff;
}

.type-badge.level-low {
  background-color: #f6ffed;
  color: #52c41a;
}

.alert-message {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.5;
}

.alert-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 12px;
  color: #666;
}

.alert-value {
  font-weight: 500;
  color: #ff4d4f;
}

.alert-plan {
  font-weight: 500;
}

.alert-risk-level {
  font-weight: 500;
}

.level-text.level-high {
  color: #ff4d4f;
}

.level-text.level-medium {
  color: #fa8c16;
}

.level-text.level-warning {
  color: #1890ff;
}

.level-text.level-low {
  color: #52c41a;
}

.alert-time {
  color: #999;
}

.alert-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.action-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.read-btn {
  background-color: #1890ff;
  color: white;
}

.read-btn:hover {
  background-color: #40a9ff;
}

.dismiss-btn {
  background-color: #f5f5f5;
  color: #666;
}

.dismiss-btn:hover {
  background-color: #ffccc7;
  color: #ff4d4f;
}

/* 预警详情样式 */
.alert-details {
  padding: 20px;
  background-color: #fafafa;
  border-top: 1px solid #f0f0f0;
}

.details-content {
  margin-bottom: 20px;
}

.detail-row {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
}

.detail-row.suggestion {
  margin-top: 16px;
}

.detail-label {
  width: 100px;
  font-weight: 500;
  color: #666;
  font-size: 14px;
  flex-shrink: 0;
}

.detail-value {
  flex: 1;
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}

.detail-value.increase {
  color: #ff4d4f;
  font-weight: 500;
}

.detail-value.decrease {
  color: #52c41a;
  font-weight: 500;
}

.detail-value.overdue {
  color: #ff4d4f;
  font-weight: 500;
}

.detail-value.consecutive {
  color: #fa8c16;
  font-weight: 500;
}

.progress-bar.small {
  width: 200px;
  height: 6px;
  background-color: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
  margin-top: 4px;
}

.progress-fill {
  height: 100%;
  background-color: #1890ff;
  border-radius: 3px;
  transition: width 0.3s;
}

/* 风险因素和建议样式 */
.risk-factors,
.suggestions {
  margin-bottom: 20px;
}

.risk-factors h4,
.suggestions h4 {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.risk-factors ul,
.suggestions ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.risk-factors li,
.suggestions li {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  padding-left: 20px;
  position: relative;
  line-height: 1.5;
}

.risk-factors li::before,
.suggestions li::before {
  content: '•';
  position: absolute;
  left: 0;
  top: 0;
  color: #1890ff;
  font-weight: bold;
}

.risk-factors li::before {
  color: #ff4d4f;
}

/* 趋势图表样式 */
.trend-chart-section {
  margin-bottom: 20px;
}

.trend-chart-section h4 {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.trend-chart {
  width: 100%;
  height: 300px;
  background-color: white;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

/* 相关操作按钮 */
.related-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.related-btn {
  padding: 8px 16px;
  background-color: #e6f7ff;
  color: #1890ff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.related-btn:hover {
  background-color: #1890ff;
  color: white;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 18px;
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

.empty-subtext {
  font-size: 14px;
  color: #999;
}

/* 预警图标和风险等级文本函数已在script部分定义 */
/* 清理了之前残留的JavaScript代码 */

/* 响应式设计 */
@media (max-width: 1200px) {
  .alert-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .alert-icon {
    width: 60px;
    height: 60px;
    margin-bottom: 12px;
    align-self: center;
  }
  
  .alert-actions {
    justify-content: center;
    margin-top: 12px;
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
  
  .header-left {
    display: none;
  }
  
  .alert-summary {
    flex-direction: column;
    gap: 8px;
  }
  
  .detail-row {
    flex-direction: column;
    gap: 4px;
  }
  
  .detail-label {
    width: auto;
  }
  
  .related-actions {
    flex-direction: column;
  }
  
  .related-btn {
    width: 100%;
  }
  
  .trend-chart {
    height: 250px;
  }
}
</style>