import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import useAppStore from './store/useAppStore'

// Pages
import Dashboard from './pages/Dashboard'
import DatasetUpload from './pages/DatasetUpload'
import Preprocessing from './pages/Preprocessing'
import EDA from './pages/EDA'
import FeatureSelection from './pages/FeatureSelection'
import TrainTestSplit from './pages/TrainTestSplit'
import ModelTraining from './pages/ModelTraining'
import ModelEvaluation from './pages/ModelEvaluation'
import ModelComparison from './pages/ModelComparison'
import Prediction from './pages/Prediction'
import FeatureImportance from './pages/FeatureImportance'
import Reports from './pages/Reports'
import About from './pages/About'

export default function App() {
  const { darkMode, sidebarCollapsed } = useAppStore()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  return (
    <div className="min-h-screen bg-dark-900 text-slate-100">
      {/* Animated background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/5 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-600/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-600/3 rounded-full blur-3xl animate-pulse-slow" />
      </div>

      <Sidebar />

      <div
        className="relative z-10 transition-all duration-300 min-h-screen"
        style={{ marginLeft: sidebarCollapsed ? '72px' : '260px' }}
      >
        <TopBar />

        <main className="pt-16">
          <Routes>
            <Route path="/"              element={<Dashboard />} />
            <Route path="/upload"        element={<DatasetUpload />} />
            <Route path="/preprocessing" element={<Preprocessing />} />
            <Route path="/eda"           element={<EDA />} />
            <Route path="/features"      element={<FeatureSelection />} />
            <Route path="/split"         element={<TrainTestSplit />} />
            <Route path="/training"      element={<ModelTraining />} />
            <Route path="/evaluation"    element={<ModelEvaluation />} />
            <Route path="/comparison"    element={<ModelComparison />} />
            <Route path="/prediction"    element={<Prediction />} />
            <Route path="/importance"    element={<FeatureImportance />} />
            <Route path="/reports"       element={<Reports />} />
            <Route path="/about"         element={<About />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
