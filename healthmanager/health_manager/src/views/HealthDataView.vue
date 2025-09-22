<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()



// 检查登录状态
if (!userStore.getIsLoggedIn) {
  router.push('/login')
}

// 当前激活的标签页
const activeTab = ref('basic')

// 基础健康数据表单
const basicHealthData = reactive({
  recordTime: new Date().toISOString().slice(0, 16), // 默认当前时间
  height: '',
  weight: '',
  systolicPressure: '',
  diastolicPressure: '',
  heartRate: '',
  bloodSugar: '',
  bodyTemperature: ''
})

// 运动数据表单
const exerciseData = reactive({
  recordTime: new Date().toISOString().slice(0, 16),
  exerciseType: '',
  duration: '',
  distance: '',
  calories: '',
  notes: '',
  image: null
})

// 饮食数据表单
const dietData = reactive({
  recordTime: new Date().toISOString().slice(0, 16),
  mealType: 'breakfast',
  foodName: '',
  foodCategory: '',
  quantity: '',
  notes: '',
  image: null
})

// 睡眠数据表单
const sleepData = reactive({
  sleepTime: '',
  wakeUpTime: new Date().toISOString().slice(0, 16),
  sleepDuration: '',
  sleepQuality: 'good',
  notes: ''
})

// 验证错误
const validationErrors = reactive({})

// 模拟食物分类列表
const foodCategories = [
  { label: '主食', value: 'staple' },
  { label: '蔬菜', value: 'vegetable' },
  { label: '水果', value: 'fruit' },
  { label: '肉类', value: 'meat' },
  { label: '蛋类', value: 'egg' },
  { label: '奶制品', value: 'dairy' },
  { label: '豆类', value: 'legume' },
  { label: '坚果', value: 'nut' },
  { label: '饮料', value: 'beverage' },
  { label: '零食', value: 'snack' }
]

// 模拟运动类型列表
const exerciseTypes = [
  { label: '跑步', value: 'running' },
  { label: '游泳', value: 'swimming' },
  { label: '骑行', value: 'cycling' },
  { label: '健身', value: 'workout' },
  { label: '瑜伽', value: 'yoga' },
  { label: '散步', value: 'walking' },
  { label: '篮球', value: 'basketball' },
  { label: '足球', value: 'football' },
  { label: '羽毛球', value: 'badminton' },
  { label: '乒乓球', value: 'tableTennis' }
]

// 计算睡眠时长
const calculateSleepDuration = () => {
  if (sleepData.sleepTime && sleepData.wakeUpTime) {
    const sleepTime = new Date(sleepData.sleepTime)
    const wakeUpTime = new Date(sleepData.wakeUpTime)
    
    // 处理跨天的情况
    if (wakeUpTime < sleepTime) {
      wakeUpTime.setDate(wakeUpTime.getDate() + 1)
    }
    
    const durationMs = wakeUpTime - sleepTime
    const hours = Math.floor(durationMs / (1000 * 60 * 60))
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60))
    
    sleepData.sleepDuration = `${hours}小时${minutes}分钟`
  }
}

// 监听入睡和起床时间变化，自动计算睡眠时长
watch([() => sleepData.sleepTime, () => sleepData.wakeUpTime], calculateSleepDuration)

// 切换标签页
const switchTab = (tab) => {
  activeTab.value = tab
  // 重置验证错误
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
}

// 验证基础健康数据
const validateBasicHealthData = () => {
  let isValid = true
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
  
  // 至少需要填写一项数据
  const hasData = Object.keys(basicHealthData).some(key => 
    key !== 'recordTime' && basicHealthData[key]
  )
  
  if (!hasData) {
    validationErrors.general = '请至少填写一项健康数据'
    isValid = false
  }
  
  // 验证血压
  if (basicHealthData.systolicPressure && (!/^\d{2,3}$/.test(basicHealthData.systolicPressure) || 
      parseInt(basicHealthData.systolicPressure) < 80 || parseInt(basicHealthData.systolicPressure) > 250)) {
    validationErrors.systolicPressure = '请输入有效的收缩压（80-250）'
    isValid = false
  }
  
  if (basicHealthData.diastolicPressure && (!/^\d{2,3}$/.test(basicHealthData.diastolicPressure) || 
      parseInt(basicHealthData.diastolicPressure) < 50 || parseInt(basicHealthData.diastolicPressure) > 150)) {
    validationErrors.diastolicPressure = '请输入有效的舒张压（50-150）'
    isValid = false
  }
  
  // 验证心率
  if (basicHealthData.heartRate && (!/^\d{2,3}$/.test(basicHealthData.heartRate) || 
      parseInt(basicHealthData.heartRate) < 40 || parseInt(basicHealthData.heartRate) > 200)) {
    validationErrors.heartRate = '请输入有效的心率（40-200）'
    isValid = false
  }
  
  // 验证血糖
  if (basicHealthData.bloodSugar && (!/^\d+(\.\d{1,2})?$/.test(basicHealthData.bloodSugar) || 
      parseFloat(basicHealthData.bloodSugar) < 2 || parseFloat(basicHealthData.bloodSugar) > 30)) {
    validationErrors.bloodSugar = '请输入有效的血糖值（2-30）'
    isValid = false
  }
  
  return isValid
}

// 验证运动数据
const validateExerciseData = () => {
  let isValid = true
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
  
  if (!exerciseData.exerciseType) {
    validationErrors.exerciseType = '请选择运动类型'
    isValid = false
  }
  
  if (!exerciseData.duration || !/^\d+(\.\d{1,2})?$/.test(exerciseData.duration) || 
      parseFloat(exerciseData.duration) <= 0 || parseFloat(exerciseData.duration) > 24) {
    validationErrors.duration = '请输入有效的运动时长（0-24小时）'
    isValid = false
  }
  
  return isValid
}

// 验证饮食数据
const validateDietData = () => {
  let isValid = true
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
  
  if (!dietData.foodName) {
    validationErrors.foodName = '请输入食物名称'
    isValid = false
  }
  
  if (!dietData.foodCategory) {
    validationErrors.foodCategory = '请选择食物分类'
    isValid = false
  }
  
  if (!dietData.quantity) {
    validationErrors.quantity = '请输入食用量'
    isValid = false
  }
  
  return isValid
}

// 验证睡眠数据
const validateSleepData = () => {
  let isValid = true
  Object.keys(validationErrors).forEach(key => delete validationErrors[key])
  
  if (!sleepData.sleepTime) {
    validationErrors.sleepTime = '请选择入睡时间'
    isValid = false
  }
  
  if (!sleepData.wakeUpTime) {
    validationErrors.wakeUpTime = '请选择起床时间'
    isValid = false
  }
  
  return isValid
}

// 保存基础健康数据
const saveBasicHealthData = () => {
  if (validateBasicHealthData()) {
    console.log('保存基础健康数据:', basicHealthData)
    alert('基础健康数据记录成功！')
    // 重置表单
    Object.keys(basicHealthData).forEach(key => {
      if (key !== 'recordTime') basicHealthData[key] = ''
    })
  }
}

// 保存运动数据
const saveExerciseData = () => {
  if (validateExerciseData()) {
    console.log('保存运动数据:', exerciseData)
    alert('运动数据记录成功！')
    // 重置表单
    Object.keys(exerciseData).forEach(key => {
      if (key !== 'recordTime') exerciseData[key] = null
    })
  }
}

// 保存饮食数据
const saveDietData = () => {
  if (validateDietData()) {
    console.log('保存饮食数据:', dietData)
    alert('饮食数据记录成功！')
    // 重置表单
    dietData.foodName = ''
    dietData.foodCategory = ''
    dietData.quantity = ''
    dietData.notes = ''
    dietData.image = null
  }
}

// 保存睡眠数据
const saveSleepData = () => {
  if (validateSleepData()) {
    console.log('保存睡眠数据:', sleepData)
    alert('睡眠数据记录成功！')
    // 重置表单
    sleepData.sleepTime = ''
    sleepData.wakeUpTime = new Date().toISOString().slice(0, 16)
    sleepData.sleepDuration = ''
    sleepData.notes = ''
  }
}

// 处理文件上传
const handleFileUpload = (event, dataType) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 验证文件格式和大小
  const validTypes = ['image/jpeg', 'image/png', 'image/jpg']
  if (!validTypes.includes(file.type)) {
    alert('请上传JPG或PNG格式的图片')
    return
  }
  
  const maxSize = 5 * 1024 * 1024 // 5MB
  if (file.size > maxSize) {
    alert('图片大小不能超过5MB')
    return
  }
  
  if (dataType === 'exercise') {
    exerciseData.image = file
  } else if (dataType === 'diet') {
    dietData.image = file
  }
}


</script>

<template>
  <div class="page-content">
        <div class="page-header">
          <h1 class="page-title">健康数据记录</h1>
          <p class="page-description">记录您的基础健康数据、运动、饮食和睡眠情况</p>
        </div>
        
        <!-- 标签页导航 -->
        <div class="tabs">
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'basic' }"
            @click="switchTab('basic')"
          >
            基础健康数据
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'exercise' }"
            @click="switchTab('exercise')"
          >
            运动数据
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'diet' }"
            @click="switchTab('diet')"
          >
            饮食数据
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'sleep' }"
            @click="switchTab('sleep')"
          >
            睡眠数据
          </button>
        </div>
        
        <!-- 基础健康数据表单 -->
        <div v-if="activeTab === 'basic'" class="data-form-card">
          <h2 class="form-title">基础健康数据记录</h2>
          <p class="form-description">记录您的体重、血压、心率等基础健康指标</p>
          
          <form @submit.prevent="saveBasicHealthData" class="data-form">
            <div class="form-error" v-if="validationErrors.general">{{ validationErrors.general }}</div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">记录时间</label>
                <input 
                  type="datetime-local" 
                  v-model="basicHealthData.recordTime" 
                  class="form-input"
                />
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">身高 (cm)</label>
                <input 
                  type="number" 
                  v-model="basicHealthData.height" 
                  class="form-input"
                  placeholder="请输入身高"
                  min="50" 
                  max="250"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">体重 (kg)</label>
                <input 
                  type="number" 
                  v-model="basicHealthData.weight" 
                  class="form-input"
                  placeholder="请输入体重"
                  min="10" 
                  max="300"
                  step="0.1"
                />
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">血压</label>
                <div class="pressure-inputs">
                  <input 
                    type="number" 
                    v-model="basicHealthData.systolicPressure" 
                    class="form-input pressure-input" 
                    :class="{ error: validationErrors.systolicPressure }"
                    placeholder="收缩压"
                    min="80" 
                    max="250"
                  />
                  <span class="pressure-separator">/</span>
                  <input 
                    type="number" 
                    v-model="basicHealthData.diastolicPressure" 
                    class="form-input pressure-input" 
                    :class="{ error: validationErrors.diastolicPressure }"
                    placeholder="舒张压"
                    min="50" 
                    max="150"
                  />
                  <span class="pressure-unit">mmHg</span>
                </div>
                <p v-if="validationErrors.systolicPressure" class="form-error">{{ validationErrors.systolicPressure }}</p>
                <p v-if="validationErrors.diastolicPressure" class="form-error">{{ validationErrors.diastolicPressure }}</p>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">心率 (次/分)</label>
                <input 
                  type="number" 
                  v-model="basicHealthData.heartRate" 
                  class="form-input" 
                  :class="{ error: validationErrors.heartRate }"
                  placeholder="请输入心率"
                  min="40" 
                  max="200"
                />
                <p v-if="validationErrors.heartRate" class="form-error">{{ validationErrors.heartRate }}</p>
              </div>
              
              <div class="form-group">
                <label class="form-label">血糖 (mmol/L)</label>
                <input 
                  type="number" 
                  v-model="basicHealthData.bloodSugar" 
                  class="form-input" 
                  :class="{ error: validationErrors.bloodSugar }"
                  placeholder="请输入血糖值"
                  min="2" 
                  max="30"
                  step="0.1"
                />
                <p v-if="validationErrors.bloodSugar" class="form-error">{{ validationErrors.bloodSugar }}</p>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">体温 (°C)</label>
                <input 
                  type="number" 
                  v-model="basicHealthData.bodyTemperature" 
                  class="form-input"
                  placeholder="请输入体温"
                  min="35" 
                  max="42"
                  step="0.1"
                />
              </div>
            </div>
            
            <div class="form-actions">
              <button type="submit" class="save-btn">保存记录</button>
            </div>
          </form>
        </div>
        
        <!-- 运动数据表单 -->
        <div v-if="activeTab === 'exercise'" class="data-form-card">
          <h2 class="form-title">运动数据记录</h2>
          <p class="form-description">记录您的运动类型、时长、距离和消耗的卡路里</p>
          
          <form @submit.prevent="saveExerciseData" class="data-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">记录时间</label>
                <input 
                  type="datetime-local" 
                  v-model="exerciseData.recordTime" 
                  class="form-input"
                />
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">运动类型</label>
                <select 
                  v-model="exerciseData.exerciseType" 
                  class="form-select" 
                  :class="{ error: validationErrors.exerciseType }"
                >
                  <option value="">请选择运动类型</option>
                  <option v-for="type in exerciseTypes" :key="type.value" :value="type.value">
                    {{ type.label }}
                  </option>
                </select>
                <p v-if="validationErrors.exerciseType" class="form-error">{{ validationErrors.exerciseType }}</p>
              </div>
              
              <div class="form-group">
                <label class="form-label">运动时长 (小时)</label>
                <input 
                  type="number" 
                  v-model="exerciseData.duration" 
                  class="form-input" 
                  :class="{ error: validationErrors.duration }"
                  placeholder="请输入运动时长"
                  min="0" 
                  max="24"
                  step="0.1"
                />
                <p v-if="validationErrors.duration" class="form-error">{{ validationErrors.duration }}</p>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">运动距离 (公里)</label>
                <input 
                  type="number" 
                  v-model="exerciseData.distance" 
                  class="form-input"
                  placeholder="请输入运动距离（可选）"
                  min="0"
                  step="0.1"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">消耗卡路里 (千卡)</label>
                <input 
                  type="number" 
                  v-model="exerciseData.calories" 
                  class="form-input"
                  placeholder="请输入消耗卡路里（可选）"
                  min="0"
                />
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group full-width">
                <label class="form-label">运动备注</label>
                <textarea 
                  v-model="exerciseData.notes" 
                  class="form-textarea"
                  placeholder="请输入运动备注（可选）"
                  rows="3"
                ></textarea>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">上传运动轨迹图片 (可选)</label>
                <div class="file-upload">
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png, image/jpg" 
                    class="file-input"
                    @change="handleFileUpload($event, 'exercise')"
                  />
                  <label class="file-label">
                    <span class="upload-icon">📷</span>
                    <span v-if="!exerciseData.image">选择图片（不超过5MB）</span>
                    <span v-else>{{ exerciseData.image.name }}</span>
                  </label>
                </div>
              </div>
            </div>
            
            <div class="form-actions">
              <button type="submit" class="save-btn">保存记录</button>
            </div>
          </form>
        </div>
        
        <!-- 饮食数据表单 -->
        <div v-if="activeTab === 'diet'" class="data-form-card">
          <h2 class="form-title">饮食数据记录</h2>
          <p class="form-description">记录您的用餐情况、食物名称和食用量</p>
          
          <form @submit.prevent="saveDietData" class="data-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">记录时间</label>
                <input 
                  type="datetime-local" 
                  v-model="dietData.recordTime" 
                  class="form-input"
                />
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">用餐时间</label>
                <select v-model="dietData.mealType" class="form-select">
                  <option value="breakfast">早餐</option>
                  <option value="lunch">午餐</option>
                  <option value="dinner">晚餐</option>
                  <option value="snack">加餐</option>
                </select>
              </div>
              
              <div class="form-group">
                <label class="form-label">食物名称</label>
                <input 
                  type="text" 
                  v-model="dietData.foodName" 
                  class="form-input" 
                  :class="{ error: validationErrors.foodName }"
                  placeholder="请输入食物名称"
                />
                <p v-if="validationErrors.foodName" class="form-error">{{ validationErrors.foodName }}</p>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">食物分类</label>
                <select 
                  v-model="dietData.foodCategory" 
                  class="form-select" 
                  :class="{ error: validationErrors.foodCategory }"
                >
                  <option value="">请选择食物分类</option>
                  <option v-for="category in foodCategories" :key="category.value" :value="category.value">
                    {{ category.label }}
                  </option>
                </select>
                <p v-if="validationErrors.foodCategory" class="form-error">{{ validationErrors.foodCategory }}</p>
              </div>
              
              <div class="form-group">
                <label class="form-label">食用量</label>
                <input 
                  type="text" 
                  v-model="dietData.quantity" 
                  class="form-input" 
                  :class="{ error: validationErrors.quantity }"
                  placeholder="请输入食用量（如：100克、1碗）"
                />
                <p v-if="validationErrors.quantity" class="form-error">{{ validationErrors.quantity }}</p>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group full-width">
                <label class="form-label">饮食备注</label>
                <textarea 
                  v-model="dietData.notes" 
                  class="form-textarea"
                  placeholder="请输入饮食备注（可选）"
                  rows="3"
                ></textarea>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">上传食物图片 (可选)</label>
                <div class="file-upload">
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png, image/jpg" 
                    class="file-input"
                    @change="handleFileUpload($event, 'diet')"
                  />
                  <label class="file-label">
                    <span class="upload-icon">📸</span>
                    <span v-if="!dietData.image">选择图片（不超过5MB）</span>
                    <span v-else>{{ dietData.image.name }}</span>
                  </label>
                </div>
              </div>
            </div>
            
            <div class="form-actions">
              <button type="submit" class="save-btn">保存记录</button>
            </div>
          </form>
        </div>
        
        <!-- 睡眠数据表单 -->
        <div v-if="activeTab === 'sleep'" class="data-form-card">
          <h2 class="form-title">睡眠数据记录</h2>
          <p class="form-description">记录您的入睡时间、起床时间和睡眠质量</p>
          
          <form @submit.prevent="saveSleepData" class="data-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">入睡时间</label>
                <input 
                  type="datetime-local" 
                  v-model="sleepData.sleepTime" 
                  class="form-input" 
                  :class="{ error: validationErrors.sleepTime }"
                />
                <p v-if="validationErrors.sleepTime" class="form-error">{{ validationErrors.sleepTime }}</p>
              </div>
              
              <div class="form-group">
                <label class="form-label">起床时间</label>
                <input 
                  type="datetime-local" 
                  v-model="sleepData.wakeUpTime" 
                  class="form-input" 
                  :class="{ error: validationErrors.wakeUpTime }"
                />
                <p v-if="validationErrors.wakeUpTime" class="form-error">{{ validationErrors.wakeUpTime }}</p>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">睡眠时长</label>
                <input 
                  type="text" 
                  v-model="sleepData.sleepDuration" 
                  class="form-input"
                  disabled
                  placeholder="自动计算"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">睡眠质量</label>
                <select v-model="sleepData.sleepQuality" class="form-select">
                  <option value="excellent">优秀</option>
                  <option value="good">良好</option>
                  <option value="normal">一般</option>
                  <option value="poor">较差</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group full-width">
                <label class="form-label">睡眠备注</label>
                <textarea 
                  v-model="sleepData.notes" 
                  class="form-textarea"
                  placeholder="请输入睡眠备注（如：是否多梦、易醒等）"
                  rows="3"
                ></textarea>
              </div>
            </div>
            
            <div class="form-actions">
              <button type="submit" class="save-btn">保存记录</button>
            </div>
          </form>
        </div>
        
        <!-- 健康数据小贴士 -->
        <div class="health-tips">
          <h3 class="tips-title">健康小贴士</h3>
          <div class="tips-content">
            <p>• 建议每天定时记录健康数据，保持数据的连续性和可比性</p>
            <p>• 基础健康数据（如血压、血糖）最好在每天相同时间段测量</p>
            <p>• 运动数据记录越详细，系统分析结果越准确</p>
            <p>• 饮食记录有助于了解自己的饮食习惯，为健康计划提供依据</p>
            <p>• 良好的睡眠是健康的重要保障，建议保持规律的作息时间</p>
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
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.tab-btn {
  flex: 1;
  padding: 12px 20px;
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

/* 表单卡片样式 */
.data-form-card {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.form-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.form-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 24px;
}

/* 表单样式 */
.data-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-error {
  color: #ff4d4f;
  font-size: 14px;
  margin-bottom: 8px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-input,
.form-select,
.form-textarea {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.form-input.error,
.form-select.error,
.form-textarea.error {
  border-color: #ff4d4f;
}

.form-input:disabled,
.form-select:disabled,
.form-textarea:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

/* 血压输入样式 */
.pressure-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pressure-input {
  flex: 1;
}

.pressure-separator {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.pressure-unit {
  font-size: 14px;
  color: #666;
}

/* 文件上传样式 */
.file-upload {
  position: relative;
}

.file-input {
  display: none;
}

.file-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: 2px dashed #d9d9d9;
  border-radius: 4px;
  background-color: #fafafa;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.file-label:hover {
  border-color: #1890ff;
  color: #1890ff;
  background-color: #e6f7ff;
}

.upload-icon {
  font-size: 16px;
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.save-btn {
  padding: 8px 24px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
}

.save-btn:hover {
  background-color: #40a9ff;
}

.save-btn:disabled {
  background-color: #d9d9d9;
  cursor: not-allowed;
}

/* 健康小贴士样式 */
.health-tips {
  background-color: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 8px;
  padding: 20px;
}

.tips-title {
  font-size: 16px;
  font-weight: 600;
  color: #fa8c16;
  margin-bottom: 12px;
}

.tips-content p {
  font-size: 14px;
  color: #d46b08;
  margin: 8px 0;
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
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .header-left {
    display: none;
  }
  
  .tabs {
    flex-wrap: wrap;
  }
  
  .tab-btn {
    flex: 1 1 calc(50% - 2px);
  }
}
</style>