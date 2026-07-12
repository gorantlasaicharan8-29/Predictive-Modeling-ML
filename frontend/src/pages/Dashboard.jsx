import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Database, Brain, Zap, BarChart2, Upload, ArrowRight,
  CheckCircle2, TrendingUp, Layers, GitBranch
} from 'lucide-react'
import MetricCard from '../components/MetricCard'
import { getDashboardStats } from '../api/client'
import useAppStore from '../store/useAppStore'

const workflowSteps = [
  { icon: Upload,      label: 'Upload Data',     color: '#6366f1', desc: 'Import your CSV dataset' },
  { icon: Layers,      label: 'Preprocess',      color: '#8b5cf6', desc: 'Clean & transform data' },
  { icon: BarChart2,   label: 'Analyze',         color: '#06b6d4', desc: 'Explore with visualizations' },
  { icon: GitBranch,   label: 'Select Features', color: '#10b981', desc: 'Choose target & features' },
  { icon: Brain,       label: 'Train Model',     color: '#f59e0b', desc: 'Train ML algorithms' },
  { icon: TrendingUp,  label: 'Evaluate',        color: '#ef4444', desc: 'Analyze performance' },
  { icon: Zap,         label: 'Predict',         color: '#a855f7', desc: 'Make predictions' },
]

const quickCards = [
  { to: '/upload',    icon: Upload,   label: 'Upload Dataset',   desc: 'Import your CSV file', color: 'primary' },
  { to: '/eda',       icon: BarChart2, label: 'Explore Data',    desc: 'Visualize your data',  color: 'cyan' },
  { to: '/training',  icon: Brain,    label: 'Train Model',      desc: 'Choose an algorithm',  color: 'violet' },
  { to: '/prediction',icon: Zap,      label: 'Make Predictions', desc: 'Use trained model',    color: 'green' },
]

const algorithms = [
  'Linear Regression', 'Decision Tree Regressor', 'Random Forest Regressor',
  'Decision Tree Classifier', 'Random Forest Classifier'
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { dataset } = useAppStore()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getDashboardStats().then(r => setStats(r.data)).catch(() => {})
  }, [])

  return (
    <div className="page-wrapper">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl p-8 mb-2"
        style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(139,92,246,0.2) 50%, rgba(6,182,212,0.15) 100%)',
          border: '1px solid rgba(99,102,241,0.2)',
        }}>
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-primary">AI Platform</span>
            <span className="badge-success">v1.0.0</span>
          </div>
          <h1 className="text-4xl font-black mb-3 leading-tight">
            <span className="gradient-text">Predictive Modeling</span><br />
            <span className="text-white">Using Machine Learning</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed mb-6 max-w-lg">
            Upload your dataset and perform end-to-end supervised machine learning — 
            preprocessing, visualization, training, evaluation, and prediction — all without writing a single line of code.
          </p>
          <div className="flex gap-3 flex-wrap">
            <button onClick={() => navigate('/upload')} className="btn-primary">
              <Upload size={16} /> Get Started
            </button>
            <button onClick={() => navigate('/about')} className="btn-secondary">
              Learn More <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-children">
        <MetricCard
          label="Dataset Rows"
          value={stats?.shape?.rows?.toLocaleString() ?? (dataset ? dataset.shape?.rows?.toLocaleString() : '—')}
          icon={Database}
          color="primary"
          subtitle={stats?.filename ?? 'No dataset loaded'}
        />
        <MetricCard
          label="Features"
          value={stats?.shape?.columns ?? (dataset ? dataset.shape?.columns : '—')}
          icon={Layers}
          color="cyan"
          subtitle="Total columns"
        />
        <MetricCard
          label="Trained Models"
          value={stats?.trained_model_count ?? 0}
          icon={Brain}
          color="violet"
          subtitle={stats?.task_type ?? 'No model trained'}
        />
        <MetricCard
          label="Algorithms"
          value={algorithms.length}
          icon={GitBranch}
          color="green"
          subtitle="Available models"
        />
      </div>

      {/* ML Workflow */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <TrendingUp size={20} className="text-primary-400" />
          Machine Learning Workflow
        </h2>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {workflowSteps.map((step, i) => (
            <div key={i} className="flex items-center gap-2 flex-shrink-0">
              <div className="flex flex-col items-center gap-2 group cursor-pointer"
                onClick={() => navigate(
                  i === 0 ? '/upload' : i === 1 ? '/preprocessing' : i === 2 ? '/eda' :
                  i === 3 ? '/features' : i === 4 ? '/training' : i === 5 ? '/evaluation' : '/prediction'
                )}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 group-hover:scale-110 group-hover:shadow-lg"
                  style={{ background: `${step.color}20`, border: `1px solid ${step.color}40` }}>
                  <step.icon size={20} style={{ color: step.color }} />
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold text-white whitespace-nowrap">{step.label}</p>
                  <p className="text-xs text-slate-500 whitespace-nowrap hidden sm:block">{step.desc}</p>
                </div>
              </div>
              {i < workflowSteps.length - 1 && (
                <ArrowRight size={16} className="text-slate-600 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Quick Nav + Algorithms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Navigation */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Zap size={20} className="text-cyan-400" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {quickCards.map(({ to, icon: Icon, label, desc, color }) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="flex flex-col items-start gap-2 p-4 rounded-xl text-left transition-all duration-200 hover:scale-105"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center
                  ${color === 'primary' ? 'bg-primary-500/20 text-primary-400' :
                    color === 'cyan' ? 'bg-cyan-500/20 text-cyan-400' :
                    color === 'violet' ? 'bg-violet-500/20 text-violet-400' :
                    'bg-green-500/20 text-green-400'}`}>
                  <Icon size={16} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{label}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Available Algorithms */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Brain size={20} className="text-violet-400" />
            Available Algorithms
          </h2>
          <div className="space-y-2">
            {algorithms.map((algo, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.04)' }}>
                <CheckCircle2 size={14} className={i < 3 ? 'text-cyan-400' : 'text-violet-400'} />
                <span className="text-sm text-slate-300">{algo}</span>
                <span className={`ml-auto badge text-xs ${i < 3 ? 'badge-primary' : 'badge-warning'}`}>
                  {i < 3 ? 'Regression' : 'Classification'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
