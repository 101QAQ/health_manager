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
const activeTab = ref('planCreation') // planCreation, planTracking

// 模拟健康目标列表
const healthGoals = ref([
  { id: '1', name: '减重', description: '通过合理饮食和运动减轻体重' },
  { id: '2', name: '增肌', description: '通过力量训练和高蛋白饮食增加肌肉量' },
  { id: '3', name: '降血压', description: '通过生活方式调整和药物控制降低血压' },
  { id: '4', name: '改善睡眠', description: '通过调整作息和睡眠环境改善睡眠质量' },
  { id: '5', name: '增强心肺功能', description: '通过有氧运动提高心肺功能' },
  { id: '6', name: '控制血糖', description: '通过饮食控制和运动管理血糖水平' }
])

// 当前选择的健康目标
const selectedGoal = ref('')

// 当前健康状况表单
const currentHealthForm = reactive({
  weight: '',
  height: '',
  bloodPressure: '',
  heartRate: '',
  bloodSugar: '',
  sleepQuality: '一般',
  exerciseFrequency: '每周3-4次',
  dietaryHabits: '正常'
})

// 生活习惯表单
const lifestyleForm = reactive({
  dailySchedule: '规律',
  workIntensity: '中等',
  stressLevel: '一般',
  smoking: false,
  alcoholConsumption: '偶尔',
  familyMedicalHistory: []
})

// 模拟健康计划列表
const healthPlans = ref([
  {
    id: '1',
    name: '30天减重计划',
    goal: '减重',
    target: '减重5公斤',
    startDate: '2024-03-01',
    endDate: '2024-03-31',
    currentProgress: 75,
    status: '进行中',
    tasks: [
      {
        id: '1-1',
        type: '饮食',
        content: '早餐：全麦面包2片+鸡蛋1个+牛奶200ml',
        time: '07:00-08:00',
        status: '已完成'
      },
      {
        id: '1-2',
        type: '运动',
        content: '慢跑30分钟或快走45分钟',
        time: '18:00-20:00',
        status: '已完成'
      },
      {
        id: '1-3',
        type: '作息',
        content: '22:30前上床睡觉，保证7-8小时睡眠',
        time: '22:30',
        status: '未完成'
      },
      {
        id: '1-4',
        type: '监测',
        content: '记录体重和血压数据',
        time: '21:00',
        status: '已完成'
      }
    ],
    weeklyProgress: [65, 70, 72, 75]
  },
  {
    id: '2',
    name: '改善睡眠计划',
    goal: '改善睡眠',
    target: '提高睡眠质量，减少失眠',
    startDate: '2024-03-15',
    endDate: '2024-04-14',
    currentProgress: 40,
    status: '进行中',
    tasks: [
      {
        id: '2-1',
        type: '作息',
        content: '22:00前关闭所有电子设备',
        time: '22:00',
        status: '已完成'
      },
      {
        id: '2-2',
        type: '运动',
        content: '睡前1小时进行轻度拉伸或冥想',
        time: '21:00-22:00',
        status: '已完成'
      },
      {
        id: '2-3',
        type: '饮食',
        content: '避免晚餐过饱，不饮用含咖啡因饮料',
        time: '晚餐时间',
        status: '已完成'
      }
    ],
    weeklyProgress: [20, 30, 40]
  },
  {
    id: '3',
    name: '高血压管理计划',
    goal: '降血压',
    target: '将血压控制在130/85 mmHg以下',
    startDate: '2024-02-01',
    endDate: '2024-04-30',
    currentProgress: 90,
    status: '进行中',
    tasks: [
      {
        id: '3-1',
        type: '监测',
        content: '早晨和晚上各测量一次血压并记录',
        time: '07:00, 20:00',
        status: '已完成'
      },
      {
        id: '3-2',
        type: '饮食',
        content: '低盐饮食，每日盐摄入量不超过5克',
        time: '全天',
        status: '已完成'
      },
      {
        id: '3-3',
        type: '运动',
        content: '散步30分钟，保持中等强度',
        time: '16:00-17:00',
        status: '已完成'
      },
      {
        id: '3-4',
        type: '药物',
        content: '按照医嘱服用降压药物',
        time: '08:00, 20:00',
        status: '已完成'
      }
    ],
    weeklyProgress: [70, 75, 80, 85, 90]
  },
  {
    id: '4',
    name: '增肌计划',
    goal: '增肌',
    target: '增加肌肉量3公斤',
    startDate: '2024-01-15',
    endDate: '2024-03-15',
    currentProgress: 100,
    status: '已完成',
    tasks: [],
    weeklyProgress: [30, 50, 70, 85, 100]
  }
])

// 手动制定计划表单
const manualPlanForm = reactive({
  name: '',
  goal: '',
  target: '',
  startDate: '',
  endDate: '',
  tasks: [
    {
      id: Date.now().toString(),
      type: '饮食',
      content: '',
      time: '',
      reminderEnabled: false,
      reminderTime: ''
    }
  ]
})

// 当前选中的计划
const selectedPlan = ref(null)

// 切换标签页
const switchTab = (tabName) => {
  activeTab.value = tabName
}

// 生成个性化计划
const generatePersonalizedPlan = () => {
  if (!selectedGoal.value || !validateHealthForm()) {
    alert('请选择健康目标并填写完整的健康信息！')
    return
  }
  
  alert('个性化健康计划生成中，请稍候...')
  
  // 模拟生成计划的延迟
  setTimeout(() => {
    const selectedGoalObj = healthGoals.value.find(g => g.id === selectedGoal.value)
    const now = new Date()
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    
    const newPlan = {
      id: Date.now().toString(),
      name: `个性化${selectedGoalObj.name}计划`,
      goal: selectedGoalObj.name,
      target: getPlanTarget(selectedGoalObj.name),
      startDate: now.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      currentProgress: 0,
      status: '进行中',
      tasks: getGeneratedTasks(selectedGoalObj.name),
      weeklyProgress: [0]
    }
    
    healthPlans.value.unshift(newPlan)
    selectedPlan.value = newPlan
    
    // 清空表单
    selectedGoal.value = ''
    Object.keys(currentHealthForm).forEach(key => {
      if (typeof currentHealthForm[key] === 'string') {
        currentHealthForm[key] = ''
      } else if (Array.isArray(currentHealthForm[key])) {
        currentHealthForm[key] = []
      }
    })
    
    alert('个性化健康计划生成成功！')
  }, 1500)
}

// 验证健康信息表单
const validateHealthForm = () => {
  // 简单验证，实际应用中应该更复杂
  return currentHealthForm.weight && currentHealthForm.height
}

// 根据目标获取计划目标
const getPlanTarget = (goalName) => {
  const targets = {
    '减重': '减重5公斤',
    '增肌': '增加肌肉量3公斤',
    '降血压': '将血压控制在130/85 mmHg以下',
    '改善睡眠': '提高睡眠质量，减少失眠',
    '增强心肺功能': '提高心肺功能，增加运动耐力',
    '控制血糖': '将空腹血糖控制在6.1 mmol/L以下'
  }
  return targets[goalName] || '达成健康目标'
}

// 根据目标生成任务
const getGeneratedTasks = (goalName) => {
  const tasksMap = {
    '减重': [
      {
        id: Date.now() + '1',
        type: '饮食',
        content: '早餐：全麦面包2片+鸡蛋1个+牛奶200ml',
        time: '07:00-08:00',
        status: '未完成'
      },
      {
        id: Date.now() + '2',
        type: '运动',
        content: '慢跑30分钟或快走45分钟',
        time: '18:00-20:00',
        status: '未完成'
      },
      {
        id: Date.now() + '3',
        type: '作息',
        content: '22:30前上床睡觉，保证7-8小时睡眠',
        time: '22:30',
        status: '未完成'
      },
      {
        id: Date.now() + '4',
        type: '监测',
        content: '记录体重和血压数据',
        time: '21:00',
        status: '未完成'
      }
    ],
    '改善睡眠': [
      {
        id: Date.now() + '1',
        type: '作息',
        content: '22:00前关闭所有电子设备',
        time: '22:00',
        status: '未完成'
      },
      {
        id: Date.now() + '2',
        type: '运动',
        content: '睡前1小时进行轻度拉伸或冥想',
        time: '21:00-22:00',
        status: '未完成'
      },
      {
        id: Date.now() + '3',
        type: '饮食',
        content: '避免晚餐过饱，不饮用含咖啡因饮料',
        time: '晚餐时间',
        status: '未完成'
      }
    ]
  }
  return tasksMap[goalName] || [
    {
      id: Date.now() + '1',
      type: '饮食',
      content: '保持均衡饮食，多吃蔬菜水果',
      time: '全天',
      status: '未完成'
    },
    {
      id: Date.now() + '2',
      type: '运动',
      content: '每日进行适量运动',
      time: '18:00-20:00',
      status: '未完成'
    }
  ]
}

// 添加新任务
const addTask = () => {
  manualPlanForm.tasks.push({
    id: Date.now().toString(),
    type: '饮食',
    content: '',
    time: '',
    reminderEnabled: false,
    reminderTime: ''
  })
}

// 删除任务
const removeTask = (taskId) => {
  manualPlanForm.tasks = manualPlanForm.tasks.filter(task => task.id !== taskId)
}

// 提交手动制定的计划
const submitManualPlan = () => {
  if (!validateManualPlanForm()) {
    alert('请填写完整的计划信息！')
    return
  }
  
  const newPlan = {
    id: Date.now().toString(),
    name: manualPlanForm.name,
    goal: manualPlanForm.goal,
    target: manualPlanForm.target,
    startDate: manualPlanForm.startDate,
    endDate: manualPlanForm.endDate,
    currentProgress: 0,
    status: '进行中',
    tasks: manualPlanForm.tasks.map(task => ({
      ...task,
      status: '未完成'
    })),
    weeklyProgress: [0]
  }
  
  healthPlans.value.unshift(newPlan)
  selectedPlan.value = newPlan
  
  // 重置表单
  resetManualPlanForm()
  
  alert('健康计划创建成功！')
}

// 验证手动制定计划表单
const validateManualPlanForm = () => {
  return manualPlanForm.name && 
         manualPlanForm.goal && 
         manualPlanForm.target && 
         manualPlanForm.startDate && 
         manualPlanForm.endDate && 
         manualPlanForm.tasks.some(task => task.content.trim())
}

// 重置手动制定计划表单
const resetManualPlanForm = () => {
  manualPlanForm.name = ''
  manualPlanForm.goal = ''
  manualPlanForm.target = ''
  manualPlanForm.startDate = ''
  manualPlanForm.endDate = ''
  manualPlanForm.tasks = [
    {
      id: Date.now().toString(),
      type: '饮食',
      content: '',
      time: '',
      reminderEnabled: false,
      reminderTime: ''
    }
  ]
}

// 选择计划
const selectPlanForTracking = (plan) => {
  selectedPlan.value = plan
  updateProgressChart()
}

// 更新任务状态
const updateTaskStatus = (planId, taskId, newStatus) => {
  const plan = healthPlans.value.find(p => p.id === planId)
  if (plan) {
    const task = plan.tasks.find(t => t.id === taskId)
    if (task) {
      task.status = newStatus
      // 重新计算进度
      updatePlanProgress(plan)
    }
  }
}

// 更新计划进度
const updatePlanProgress = (plan) => {
  if (plan.tasks.length === 0) {
    plan.currentProgress = 100
    return
  }
  
  const completedTasks = plan.tasks.filter(task => task.status === '已完成').length
  const progress = Math.round((completedTasks / plan.tasks.length) * 100)
  plan.currentProgress = Math.min(progress, 100)
  
  // 更新周进度（模拟）
  if (plan.weeklyProgress.length < 8) {
    // 模拟每周进度增长
    const lastProgress = plan.weeklyProgress[plan.weeklyProgress.length - 1]
    const newProgress = Math.min(plan.currentProgress, lastProgress + Math.floor(Math.random() * 10) + 5)
    if (newProgress > lastProgress) {
      plan.weeklyProgress.push(newProgress)
    }
  }
  
  // 如果进度达到100%，更新状态为已完成
  if (plan.currentProgress === 100) {
    plan.status = '已完成'
  }
  
  // 更新图表
  if (selectedPlan.value && selectedPlan.value.id === plan.id) {
    updateProgressChart()
  }
}

// 调整计划
const adjustPlan = () => {
  alert('计划调整功能已触发！在实际应用中，这里将允许用户调整计划内容。')
}

// 图表实例
let progressChart = null

// 初始化图表
const initProgressChart = () => {
  const chartDom = document.getElementById('progressChart')
  if (chartDom) {
    progressChart = echarts.init(chartDom)
  }
}

// 更新进度图表
const updateProgressChart = () => {
  if (!selectedPlan.value || !progressChart) {
    // 如果图表未初始化，尝试重新初始化
    initProgressChart()
    if (!progressChart) return
  }
  
  const option = {
    title: {
      text: '计划进度趋势',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}%'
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
      data: selectedPlan.value.weeklyProgress.map((_, index) => `第${index + 1}周`)
    },
    yAxis: {
      type: 'value',
      name: '进度 (%)',
      min: 0,
      max: 100,
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [{
      name: '完成进度',
      type: 'line',
      data: selectedPlan.value.weeklyProgress,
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
          color: '#faad14',
          type: 'dashed'
        },
        data: [
          { yAxis: 100, name: '目标进度' }
        ]
      }
    }]
  }
  
  progressChart.setOption(option)
}



// 生命周期钩子
onMounted(() => {
  initProgressChart()
  if (healthPlans.value.length > 0) {
    selectedPlan.value = healthPlans.value[0]
    updateProgressChart()
  }
  
  // 响应窗口大小变化
  window.addEventListener('resize', () => {
    if (progressChart) progressChart.resize()
  })
})

// 获取进度样式类
const getProgressClass = (progress) => {
  if (progress < 30) return 'low'
  if (progress < 70) return 'medium'
  return 'high'
}
</script>

<template>
  <div class="dashboard-container">
    <!-- 页面内容 -->
    <div class="page-content">
        <div class="page-header">
          <h1 class="page-title">我的健康计划</h1>
          <p class="page-description">制定和管理您的个性化健康计划</p>
        </div>
        
        <!-- 标签页导航 -->
        <div class="tabs">
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'planCreation' }"
            @click="switchTab('planCreation')"
          >
            制定计划
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'planTracking' }"
            @click="switchTab('planTracking')"
          >
            计划跟踪
          </button>
        </div>
        
        <!-- 制定计划标签页内容 -->
        <div v-if="activeTab === 'planCreation'" class="tab-content">
          <!-- 个性化计划生成 -->
          <div class="plan-creation-section">
            <h2 class="section-title">生成个性化计划</h2>
            <p class="section-description">根据您的健康目标和当前状况，我们将为您生成个性化的健康计划</p>
            
            <!-- 选择健康目标 -->
            <div class="form-group">
              <label class="form-label">选择健康目标</label>
              <div class="goals-grid">
                <div 
                  v-for="goal in healthGoals" 
                  :key="goal.id"
                  class="goal-card" 
                  :class="{ selected: selectedGoal === goal.id }"
                  @click="selectedGoal = goal.id"
                >
                  <div class="goal-name">{{ goal.name }}</div>
                  <div class="goal-description">{{ goal.description }}</div>
                </div>
              </div>
            </div>
            
            <!-- 当前健康状况表单 -->
            <div class="form-section">
              <h3 class="form-section-title">当前健康状况</h3>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">体重 (kg)</label>
                  <input 
                    type="number" 
                    v-model="currentHealthForm.weight" 
                    class="form-input"
                    placeholder="请输入您的体重"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">身高 (cm)</label>
                  <input 
                    type="number" 
                    v-model="currentHealthForm.height" 
                    class="form-input"
                    placeholder="请输入您的身高"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">血压 (mmHg)</label>
                  <input 
                    type="text" 
                    v-model="currentHealthForm.bloodPressure" 
                    class="form-input"
                    placeholder="如：120/80"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">心率 (次/分)</label>
                  <input 
                    type="number" 
                    v-model="currentHealthForm.heartRate" 
                    class="form-input"
                    placeholder="请输入您的心率"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">血糖 (mmol/L)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    v-model="currentHealthForm.bloodSugar" 
                    class="form-input"
                    placeholder="请输入您的血糖值"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">睡眠质量</label>
                  <select v-model="currentHealthForm.sleepQuality" class="form-select">
                    <option value="优秀">优秀</option>
                    <option value="良好">良好</option>
                    <option value="一般">一般</option>
                    <option value="较差">较差</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">运动频率</label>
                  <select v-model="currentHealthForm.exerciseFrequency" class="form-select">
                    <option value="几乎不运动">几乎不运动</option>
                    <option value="每周1-2次">每周1-2次</option>
                    <option value="每周3-4次">每周3-4次</option>
                    <option value="每周5-7次">每周5-7次</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">饮食习惯</label>
                  <select v-model="currentHealthForm.dietaryHabits" class="form-select">
                    <option value="正常">正常</option>
                    <option value="偏油腻">偏油腻</option>
                    <option value="偏清淡">偏清淡</option>
                    <option value="素食">素食</option>
                  </select>
                </div>
              </div>
            </div>
            
            <!-- 生活习惯表单 -->
            <div class="form-section">
              <h3 class="form-section-title">生活习惯</h3>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">作息规律</label>
                  <select v-model="lifestyleForm.dailySchedule" class="form-select">
                    <option value="规律">规律</option>
                    <option value="一般">一般</option>
                    <option value="不规律">不规律</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">工作强度</label>
                  <select v-model="lifestyleForm.workIntensity" class="form-select">
                    <option value="轻松">轻松</option>
                    <option value="中等">中等</option>
                    <option value="较累">较累</option>
                    <option value="非常累">非常累</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">压力水平</label>
                  <select v-model="lifestyleForm.stressLevel" class="form-select">
                    <option value="几乎没有">几乎没有</option>
                    <option value="一般">一般</option>
                    <option value="较大">较大</option>
                    <option value="很大">很大</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">是否吸烟</label>
                  <div class="radio-group">
                    <label class="radio-label">
                      <input 
                        type="radio" 
                        v-model="lifestyleForm.smoking" 
                        :value="true"
                      />
                      是
                    </label>
                    <label class="radio-label">
                      <input 
                        type="radio" 
                        v-model="lifestyleForm.smoking" 
                        :value="false"
                      />
                      否
                    </label>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">饮酒情况</label>
                  <select v-model="lifestyleForm.alcoholConsumption" class="form-select">
                    <option value="从不">从不</option>
                    <option value="偶尔">偶尔</option>
                    <option value="经常">经常</option>
                  </select>
                </div>
              </div>
            </div>
            
            <button class="generate-plan-btn" @click="generatePersonalizedPlan">
              生成个性化健康计划
            </button>
          </div>
          
          <!-- 手动制定计划 -->
          <div class="manual-plan-section">
            <h2 class="section-title">手动制定计划</h2>
            <p class="section-description">根据您的需求，手动创建定制化的健康计划</p>
            
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">计划名称</label>
                <input 
                  type="text" 
                  v-model="manualPlanForm.name" 
                  class="form-input"
                  placeholder="请输入计划名称"
                />
              </div>
              <div class="form-group">
                <label class="form-label">计划目标</label>
                <input 
                  type="text" 
                  v-model="manualPlanForm.goal" 
                  class="form-input"
                  placeholder="如：减重、增肌、改善睡眠等"
                />
              </div>
              <div class="form-group">
                <label class="form-label">具体目标</label>
                <input 
                  type="text" 
                  v-model="manualPlanForm.target" 
                  class="form-input"
                  placeholder="如：减重5公斤、每日运动30分钟等"
                />
              </div>
              <div class="form-group">
                <label class="form-label">开始日期</label>
                <input 
                  type="date" 
                  v-model="manualPlanForm.startDate" 
                  class="form-input"
                />
              </div>
              <div class="form-group">
                <label class="form-label">结束日期</label>
                <input 
                  type="date" 
                  v-model="manualPlanForm.endDate" 
                  class="form-input"
                />
              </div>
            </div>
            
            <!-- 任务列表 -->
            <div class="tasks-section">
              <h3 class="section-subtitle">每日任务</h3>
              <div 
                v-for="task in manualPlanForm.tasks" 
                :key="task.id"
                class="task-item"
              >
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label">任务类型</label>
                    <select v-model="task.type" class="form-select">
                      <option value="饮食">饮食</option>
                      <option value="运动">运动</option>
                      <option value="作息">作息</option>
                      <option value="监测">监测</option>
                      <option value="其他">其他</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">任务内容</label>
                    <input 
                      type="text" 
                      v-model="task.content" 
                      class="form-input"
                      placeholder="请输入任务内容"
                    />
                  </div>
                  <div class="form-group">
                    <label class="form-label">建议时间</label>
                    <input 
                      type="text" 
                      v-model="task.time" 
                      class="form-input"
                      placeholder="如：07:00-08:00、全天等"
                    />
                  </div>
                </div>
                
                <div class="form-grid">
                  <div class="form-group">
                    <label class="checkbox-label">
                      <input 
                        type="checkbox" 
                        v-model="task.reminderEnabled"
                      />
                      设置提醒
                    </label>
                  </div>
                  <div class="form-group" v-if="task.reminderEnabled">
                    <label class="form-label">提醒时间</label>
                    <input 
                      type="time" 
                      v-model="task.reminderTime" 
                      class="form-input"
                    />
                  </div>
                  <div class="form-group">
                    <button 
                      class="remove-task-btn" 
                      @click="removeTask(task.id)"
                      :disabled="manualPlanForm.tasks.length <= 1"
                    >
                      删除任务
                    </button>
                  </div>
                </div>
              </div>
              
              <button class="add-task-btn" @click="addTask">
                添加新任务
              </button>
            </div>
            
            <button class="submit-plan-btn" @click="submitManualPlan">
              创建健康计划
            </button>
          </div>
        </div>
        
        <!-- 计划跟踪标签页内容 -->
        <div v-if="activeTab === 'planTracking'" class="tab-content">
          <div class="section-header">
            <h2 class="section-title">计划跟踪</h2>
            <p class="section-description">查看和管理您的健康计划执行情况</p>
          </div>
          
          <!-- 计划列表 -->
          <div class="plans-grid">
            <div 
              v-for="plan in healthPlans" 
              :key="plan.id"
              class="plan-card" 
              :class="{ active: selectedPlan && selectedPlan.id === plan.id }"
              @click="selectPlanForTracking(plan)"
            >
              <div class="plan-header">
                <div class="plan-name">{{ plan.name }}</div>
                <div class="plan-status" :class="plan.status.toLowerCase()">
                  {{ plan.status }}
                </div>
              </div>
              
              <div class="plan-info">
                <div class="plan-meta">
                  <span class="meta-item">
                    <span class="meta-label">目标:</span>
                    <span class="meta-value">{{ plan.goal }}</span>
                  </span>
                  <span class="meta-item">
                    <span class="meta-label">具体目标:</span>
                    <span class="meta-value">{{ plan.target }}</span>
                  </span>
                </div>
                
                <div class="plan-date">
                  <span class="date-label">时间:</span>
                  <span class="date-value">{{ plan.startDate }} 至 {{ plan.endDate }}</span>
                </div>
              </div>
              
              <div class="plan-progress">
                <div class="progress-bar">
                  <div 
                    class="progress-fill" 
                    :style="{ width: plan.currentProgress + '%' }"
                    :class="getProgressClass(plan.currentProgress)"
                  ></div>
                </div>
                <div class="progress-text">
                  {{ plan.currentProgress }}%
                </div>
              </div>
            </div>
          </div>
          
          <!-- 计划详情 -->
          <div class="plan-details" v-if="selectedPlan">
            <div class="details-header">
              <h3 class="details-title">{{ selectedPlan.name }}</h3>
              <button 
                class="adjust-plan-btn" 
                @click="adjustPlan"
                :disabled="selectedPlan.status === '已完成'"
              >
                调整计划
              </button>
            </div>
            
            <div class="details-content">
              <!-- 计划信息 -->
              <div class="plan-meta-details">
                <div class="meta-row">
                  <div class="meta-item">
                    <span class="meta-label">计划目标:</span>
                    <span class="meta-value">{{ selectedPlan.goal }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">具体目标:</span>
                    <span class="meta-value">{{ selectedPlan.target }}</span>
                  </div>
                </div>
                <div class="meta-row">
                  <div class="meta-item">
                    <span class="meta-label">开始日期:</span>
                    <span class="meta-value">{{ selectedPlan.startDate }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">结束日期:</span>
                    <span class="meta-value">{{ selectedPlan.endDate }}</span>
                  </div>
                </div>
                <div class="meta-row">
                  <div class="meta-item">
                    <span class="meta-label">当前状态:</span>
                    <span class="meta-value status-{{ selectedPlan.status.toLowerCase() }}">{{ selectedPlan.status }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">完成进度:</span>
                    <span class="meta-value">{{ selectedPlan.currentProgress }}%</span>
                  </div>
                </div>
              </div>
              
              <!-- 进度图表 -->
              <div class="progress-chart-container">
                <div id="progressChart" class="progress-chart"></div>
              </div>
              
              <!-- 今日任务 -->
              <div class="tasks-section">
                <h3 class="section-subtitle">今日任务</h3>
                <div class="tasks-list">
                  <div 
                    v-for="task in selectedPlan.tasks" 
                    :key="task.id"
                    class="task-track-item"
                  >
                    <div class="task-info">
                      <div class="task-type" :class="task.type.toLowerCase()">
                        {{ task.type }}
                      </div>
                      <div class="task-content">{{ task.content }}</div>
                      <div class="task-time">{{ task.time }}</div>
                    </div>
                    <div class="task-status-selector">
                      <select 
                        v-model="task.status" 
                        class="status-select"
                        @change="updateTaskStatus(selectedPlan.id, task.id, task.status)"
                        :disabled="selectedPlan.status === '已完成'"
                      >
                        <option value="未完成">未完成</option>
                        <option value="已完成">已完成</option>
                        <option value="部分完成">部分完成</option>
                        <option value="未开始">未开始</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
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

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.section-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 24px;
}

.section-subtitle {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

/* 表单样式 */
.form-section {
  margin-bottom: 24px;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.form-section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-input,
.form-select {
  padding: 10px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.checkbox-label,
.radio-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
}

.radio-group {
  display: flex;
  gap: 16px;
}

/* 健康目标选择 */
.goals-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.goal-card {
  padding: 20px;
  border: 2px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.goal-card:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.goal-card.selected {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.goal-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.goal-description {
  font-size: 14px;
  color: #666;
  line-height: 1.4;
}

/* 按钮样式 */
.generate-plan-btn,
.submit-plan-btn {
  width: 100%;
  padding: 12px 24px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 32px;
}

.generate-plan-btn:hover,
.submit-plan-btn:hover {
  background-color: #40a9ff;
}

.add-task-btn {
  padding: 8px 16px;
  background-color: #f0f0f0;
  color: #666;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 24px;
}

.add-task-btn:hover {
  background-color: #e6f7ff;
  color: #1890ff;
}

.remove-task-btn {
  padding: 8px 16px;
  background-color: #ff4d4f;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.remove-task-btn:hover:not(:disabled) {
  background-color: #ff7875;
}

.remove-task-btn:disabled {
  background-color: #d9d9d9;
  cursor: not-allowed;
}

.adjust-plan-btn {
  padding: 8px 16px;
  background-color: #52c41a;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.adjust-plan-btn:hover:not(:disabled) {
  background-color: #73d13d;
}

.adjust-plan-btn:disabled {
  background-color: #d9d9d9;
  cursor: not-allowed;
}

/* 任务样式 */
.task-item {
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  margin-bottom: 16px;
}

/* 计划跟踪样式 */
.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.plan-card {
  padding: 20px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.plan-card:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.plan-card.active {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.plan-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.plan-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.plan-status.进行中 {
  background-color: #e6f7ff;
  color: #1890ff;
}

.plan-status.已完成 {
  background-color: #f6ffed;
  color: #52c41a;
}

.plan-status.已暂停 {
  background-color: #fff7e6;
  color: #fa8c16;
}

.plan-info {
  margin-bottom: 16px;
}

.plan-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 8px;
}

.plan-date {
  display: flex;
  gap: 8px;
  font-size: 14px;
}

.date-label {
  color: #666;
  font-weight: 500;
}

.date-value {
  color: #333;
}

.plan-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s;
}

.progress-fill.low {
  background-color: #ff4d4f;
}

.progress-fill.medium {
  background-color: #faad14;
}

.progress-fill.high {
  background-color: #52c41a;
}

.progress-text {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  min-width: 40px;
  text-align: right;
}

/* 计划详情样式 */
.plan-details {
  padding: 24px;
  background-color: #fafafa;
  border-radius: 8px;
}

.details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.details-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.details-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.plan-meta-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.meta-row {
  display: flex;
  gap: 32px;
}

.meta-item {
  display: flex;
  gap: 8px;
  align-items: center;
}

.meta-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.meta-value {
  font-size: 14px;
  color: #333;
}

.meta-value.status-进行中 {
  color: #1890ff;
  font-weight: 500;
}

.meta-value.status-已完成 {
  color: #52c41a;
  font-weight: 500;
}

.meta-value.status-已暂停 {
  color: #fa8c16;
  font-weight: 500;
}

.progress-chart-container {
  background-color: white;
  padding: 16px;
  border-radius: 8px;
}

.progress-chart {
  width: 100%;
  height: 300px;
}

/* 任务跟踪样式 */
.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-track-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: white;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.task-info {
  flex: 1;
}

.task-type {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 8px;
}

.task-type.饮食 {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.task-type.运动 {
  background-color: #e6f7ff;
  color: #1890ff;
}

.task-type.作息 {
  background-color: #fff7e6;
  color: #fa8c16;
}

.task-type.监测 {
  background-color: #f6ffed;
  color: #52c41a;
}

.task-type.其他 {
  background-color: #f0f0f0;
  color: #666;
}

.task-content {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
  font-weight: 500;
}

.task-time {
  font-size: 12px;
  color: #999;
}

.status-select {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
}

.status-select:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

/* 进度样式类已在script部分定义 */

/* 响应式设计 */
@media (max-width: 1200px) {
  .goals-grid,
  .form-grid,
  .plans-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
  
  .meta-row {
    flex-direction: column;
    gap: 8px;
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
  
  .goals-grid,
  .form-grid,
  .plans-grid {
    grid-template-columns: 1fr;
  }
  
  .header-left {
    display: none;
  }
  
  .task-track-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .status-select {
    width: 100%;
  }
  
  .progress-chart {
    height: 250px;
  }
}
</style>