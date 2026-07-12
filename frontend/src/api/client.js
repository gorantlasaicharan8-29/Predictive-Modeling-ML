import axios from 'axios'
import toast from 'react-hot-toast'
import useAppStore from '../store/useAppStore'

const api = axios.create({
  baseURL: '/api',
  timeout: 120000,
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg = error.response?.data?.detail || error.message || 'An error occurred'
    toast.error(msg)
    
    // Auto-clear frontend state if backend memory is wiped
    if (error.response?.status === 404 && msg.includes('No dataset uploaded')) {
      useAppStore.getState().clearDataset()
    }
    
    return Promise.reject(error)
  }
)

// Dataset APIs
export const uploadDataset = (formData) =>
  api.post('/dataset/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const getDatasetInfo = () => api.get('/dataset/info')
export const getDatasetPreview = (n = 10) => api.get(`/dataset/preview?n=${n}`)
export const getDashboardStats = () => api.get('/dataset/stats')

// Preprocessing APIs
export const getPreprocessingOptions = () => api.get('/preprocess/options')
export const applyPreprocessing = (steps) => api.post('/preprocess/apply', { steps })
export const resetPreprocessing = () => api.post('/preprocess/reset')

// EDA APIs
export const getEDAColumns = () => api.get('/eda/columns')
export const generateChart = (payload) => api.post('/eda/chart', payload)

// Model APIs
export const selectFeatures = (payload) => api.post('/model/select-features', payload)
export const splitDataset = (payload) => api.post('/model/split', payload)
export const trainModel = (payload) => api.post('/model/train', payload)
export const evaluateModel = (modelName) => api.get(`/model/evaluate/${encodeURIComponent(modelName)}`)
export const compareModels = () => api.get('/model/compare')
export const getAvailableModels = () => api.get('/model/available')

// Prediction APIs
export const getPredictFormFields = () => api.get('/predict/form-fields')
export const predict = (payload) => api.post('/predict/', payload)

// Report API
export const generateReport = () => api.get('/report/generate', { responseType: 'blob' })

export default api
