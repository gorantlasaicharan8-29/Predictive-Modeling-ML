import { Sun, Moon, Bell, Database } from 'lucide-react'
import useAppStore from '../store/useAppStore'
import { useLocation } from 'react-router-dom'

const pageLabels = {
  '/':            'Dashboard',
  '/upload':      'Dataset Upload',
  '/preprocessing': 'Data Preprocessing',
  '/eda':         'Exploratory Data Analysis',
  '/features':    'Feature Selection',
  '/split':       'Train-Test Split',
  '/training':    'Model Training',
  '/evaluation':  'Model Evaluation',
  '/comparison':  'Model Comparison',
  '/prediction':  'Prediction',
  '/importance':  'Feature Importance',
  '/reports':     'Reports',
  '/about':       'About',
}

export default function TopBar() {
  const { darkMode, toggleDarkMode, dataset, sidebarCollapsed } = useAppStore()
  const location = useLocation()
  const title = pageLabels[location.pathname] || 'Predictive Modeling'

  return (
    <header
      className="fixed top-0 right-0 z-30 flex items-center justify-between px-6 h-16 transition-all duration-300"
      style={{
        left: sidebarCollapsed ? '72px' : '260px',
        background: 'rgba(10, 10, 20, 0.85)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Page title */}
      <div>
        <h1 className="text-lg font-semibold text-white">{title}</h1>
        {dataset && (
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Database size={11} />
            {dataset.filename} — {dataset.shape?.rows} rows × {dataset.shape?.columns} cols
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Dataset indicator */}
        {dataset && (
          <div className="badge-success hidden sm:flex">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Dataset Loaded
          </div>
        )}

        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="w-9 h-9 flex items-center justify-center rounded-xl
            bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20
            text-slate-400 hover:text-white transition-all duration-200"
          title="Toggle Dark/Light Mode"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  )
}
