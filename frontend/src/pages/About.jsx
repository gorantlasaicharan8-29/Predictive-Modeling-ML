import { Info, Brain, Database, Code2, Github, Globe, CheckCircle2, Cpu } from 'lucide-react'

const WORKFLOW_STEPS = [
  { step: '01', title: 'Data Upload',       desc: 'Upload a CSV dataset to the platform' },
  { step: '02', title: 'Preprocessing',     desc: 'Clean missing values, remove duplicates, encode, scale' },
  { step: '03', title: 'EDA',               desc: 'Explore data through interactive visualizations' },
  { step: '04', title: 'Feature Selection', desc: 'Choose target variable and input features' },
  { step: '05', title: 'Train-Test Split',  desc: 'Divide data into training and testing sets' },
  { step: '06', title: 'Model Training',    desc: 'Train selected ML algorithm on your data' },
  { step: '07', title: 'Evaluation',        desc: 'Analyze model performance with metrics and charts' },
  { step: '08', title: 'Prediction',        desc: 'Use the trained model to predict new outcomes' },
]

const ALGORITHMS = [
  { name: 'Linear Regression',        type: 'Regression',     desc: 'Predict continuous values using a linear relationship' },
  { name: 'Decision Tree Regressor',  type: 'Regression',     desc: 'Tree-based model for continuous output' },
  { name: 'Random Forest Regressor',  type: 'Regression',     desc: 'Ensemble of decision trees for regression' },
  { name: 'Decision Tree Classifier', type: 'Classification', desc: 'Tree-based model for categorical output' },
  { name: 'Random Forest Classifier', type: 'Classification', desc: 'Ensemble of decision trees for classification' },
]

const TECH_STACK = [
  { name: 'React 18',       role: 'Frontend UI Framework',    color: '#61dafb' },
  { name: 'Vite',           role: 'Build Tool',               color: '#646cff' },
  { name: 'Tailwind CSS',   role: 'Styling',                  color: '#06b6d4' },
  { name: 'FastAPI',        role: 'Backend API',              color: '#009688' },
  { name: 'Scikit-learn',   role: 'Machine Learning',         color: '#f7931e' },
  { name: 'Pandas',         role: 'Data Processing',          color: '#150458' },
  { name: 'NumPy',          role: 'Numerical Computing',      color: '#4dabcf' },
  { name: 'Recharts',       role: 'Data Visualization',       color: '#8884d8' },
  { name: 'ReportLab',      role: 'PDF Generation',           color: '#e74c3c' },
  { name: 'Joblib',         role: 'Model Persistence',        color: '#3498db' },
  { name: 'Zustand',        role: 'State Management',         color: '#f59e0b' },
  { name: 'Axios',          role: 'HTTP Client',              color: '#5a29e4' },
]

export default function About() {
  return (
    <div className="page-wrapper">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl p-8"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))', border: '1px solid rgba(99,102,241,0.2)' }}>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-500/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-violet-500/10 rounded-full blur-2xl" />
        <div className="relative z-10 flex items-start gap-6 flex-wrap">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            <Brain size={28} className="text-white" />
          </div>
          <div className="flex-1 min-w-64">
            <div className="flex items-center gap-2 mb-2">
              <span className="badge-primary">v1.0.0</span>
              <span className="badge-success">Production Ready</span>
            </div>
            <h1 className="text-3xl font-black text-white mb-3">
              Predictive Modeling<br /><span className="gradient-text">Using Machine Learning</span>
            </h1>
            <p className="text-slate-400 text-base leading-relaxed max-w-2xl">
              An end-to-end, AI-powered machine learning platform that enables users to upload datasets, 
              preprocess data, visualize insights, train supervised ML models, evaluate performance, 
              compare models, and make real-time predictions — all without writing a single line of code.
            </p>
          </div>
        </div>
      </div>

      {/* ML Workflow */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Cpu size={20} className="text-primary-400" /> Machine Learning Workflow
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WORKFLOW_STEPS.map(({ step, title, desc }) => (
            <div key={step} className="p-4 rounded-xl transition-all duration-200 hover:-translate-y-1"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="text-xs font-black text-primary-400/50 mb-2 font-mono">{step}</div>
              <p className="text-sm font-semibold text-white mb-1">{title}</p>
              <p className="text-xs text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Algorithms */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <Brain size={20} className="text-violet-400" /> Supported Algorithms
        </h2>
        <div className="space-y-3">
          {ALGORITHMS.map(({ name, type, desc }) => (
            <div key={name} className="flex items-start gap-4 p-4 rounded-xl transition-all duration-200 hover:translate-x-1"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <CheckCircle2 size={16} className={type === 'Regression' ? 'text-cyan-400 mt-0.5' : 'text-violet-400 mt-0.5'} />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-semibold text-white">{name}</p>
                  <span className={`badge text-xs ${type === 'Regression' ? 'badge-primary' : 'badge-warning'}`}>{type}</span>
                </div>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <Code2 size={20} className="text-cyan-400" /> Technology Stack
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {TECH_STACK.map(({ name, role, color }) => (
            <div key={name} className="p-3 rounded-xl text-center transition-all duration-200 hover:-translate-y-1"
              style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${color}20` }}>
              <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ background: color }} />
              <p className="text-sm font-semibold text-white">{name}</p>
              <p className="text-xs text-slate-500">{role}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <Info size={20} className="text-green-400" /> Key Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            'CSV Upload with drag-and-drop',
            'Automated task type detection (regression/classification)',
            'Interactive EDA with 9+ chart types',
            'Multiple preprocessing techniques',
            'Hyperparameter configuration',
            'Real-time training progress',
            'Comprehensive evaluation metrics',
            'Multi-model comparison',
            'Feature importance visualization',
            'Dynamic prediction form',
            'PDF report generation',
            'Dark mode & Light mode',
            'Fully responsive design',
            'RESTful API architecture',
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm"
              style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.1)' }}>
              <CheckCircle2 size={14} className="text-green-400 flex-shrink-0" />
              <span className="text-slate-300">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-4">
        <p className="text-slate-500 text-sm">
          Built with ❤️ using React, FastAPI, and Scikit-learn
        </p>
        <p className="text-slate-600 text-xs mt-1">
          Predictive Modeling Using Machine Learning Platform © 2026
        </p>
      </div>
    </div>
  )
}
