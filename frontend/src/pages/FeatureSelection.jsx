import { useState, useEffect } from 'react'
import { Target, CheckCircle2, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { selectFeatures } from '../api/client'
import useAppStore from '../store/useAppStore'
import { PagePlaceholder } from '../components/LoadingSpinner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useNavigate } from 'react-router-dom'

export default function FeatureSelection() {
  const { dataset, setFeatures, targetColumn: savedTarget, featureColumns: savedFeatures } = useAppStore()
  const navigate = useNavigate()
  const [target, setTarget] = useState(savedTarget || '')
  const [selected, setSelected] = useState(savedFeatures || [])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const columns = dataset?.columns || []

  useEffect(() => {
    if (savedTarget) setTarget(savedTarget)
    if (savedFeatures?.length) setSelected(savedFeatures)
  }, [savedTarget, savedFeatures])

  if (!dataset) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={Target} title="No Dataset Loaded" description="Upload a CSV dataset first." />
    </div>
  )

  const availableFeatures = columns.filter(c => c !== target)

  const toggleFeature = (col) => {
    setSelected(prev => prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col])
  }

  const selectAll = () => setSelected(availableFeatures)
  const clearAll = () => setSelected([])

  const handleConfirm = async () => {
    if (!target) { toast.error('Select a target column.'); return }
    if (!selected.length) { toast.error('Select at least one feature column.'); return }

    setLoading(true)
    try {
      const res = await selectFeatures({ target_column: target, feature_columns: selected })
      setResult(res.data)
      setFeatures(target, selected, res.data.task_type)
      toast.success(`Features selected! Task type: ${res.data.task_type}`)
    } catch (e) {}
    finally { setLoading(false) }
  }

  const correlationData = result?.correlations
    ? Object.entries(result.correlations)
        .map(([f, v]) => ({ feature: f, correlation: Math.abs(v), raw: v }))
        .sort((a, b) => b.correlation - a.correlation)
        .slice(0, 15)
    : []

  return (
    <div className="page-wrapper">
      <div>
        <h1 className="section-title gradient-text">Feature Selection</h1>
        <p className="section-subtitle">Choose your target variable and input features</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Target Column */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Target size={16} className="text-primary-400" /> Target Column (What to Predict)
          </h3>
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {columns.map(col => (
              <button
                key={col}
                onClick={() => { setTarget(col); setSelected(prev => prev.filter(c => c !== col)) }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-all duration-200"
                style={{
                  background: target === col ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${target === col ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center
                  ${target === col ? 'border-primary-400 bg-primary-400' : 'border-slate-600'}`}>
                  {target === col && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <span className={target === col ? 'text-white font-medium' : 'text-slate-400'}>{col}</span>
                {target === col && (
                  <span className="ml-auto badge-primary text-xs">Target</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Feature Columns */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle2 size={16} className="text-cyan-400" /> Feature Columns ({selected.length} selected)
            </h3>
            <div className="flex gap-2">
              <button onClick={selectAll} className="text-xs text-primary-400 hover:text-primary-300">All</button>
              <span className="text-slate-600">|</span>
              <button onClick={clearAll} className="text-xs text-slate-400 hover:text-slate-300">None</button>
            </div>
          </div>
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {availableFeatures.map(col => (
              <button
                key={col}
                onClick={() => toggleFeature(col)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-all duration-200"
                style={{
                  background: selected.includes(col) ? 'rgba(6,182,212,0.12)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${selected.includes(col) ? 'rgba(6,182,212,0.4)' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all
                  ${selected.includes(col) ? 'border-cyan-400 bg-cyan-400' : 'border-slate-600'}`}>
                  {selected.includes(col) && <CheckCircle2 size={10} className="text-white" />}
                </div>
                <span className={selected.includes(col) ? 'text-white font-medium' : 'text-slate-400'}>{col}</span>
                {selected.includes(col) && (
                  <span className="ml-auto text-xs text-cyan-400">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary & Confirm */}
      {target && selected.length > 0 && (
        <div className="glass-card p-5">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-sm text-slate-400">Target: <span className="text-primary-400 font-semibold">{target}</span></p>
              <p className="text-sm text-slate-400">Features: <span className="text-cyan-400 font-semibold">{selected.length} columns</span></p>
              {result && (
                <p className="text-sm text-slate-400 mt-1">
                  Task Type: <span className={`font-semibold ${result.task_type === 'regression' ? 'text-green-400' : 'text-violet-400'}`}>
                    {result.task_type}
                  </span>
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={handleConfirm} disabled={loading} className="btn-primary">
                {loading ? 'Confirming...' : <><CheckCircle2 size={16} /> Confirm Selection</>}
              </button>
              {result && (
                <button onClick={() => navigate('/split')} className="btn-secondary">
                  Next: Split <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Correlation Chart */}
      {correlationData.length > 0 && (
        <div className="glass-card p-5 animate-slide-up">
          <h3 className="text-sm font-bold text-white mb-4">Feature Correlation with Target (|r|)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={correlationData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" domain={[0, 1]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis type="category" dataKey="feature" tick={{ fill: '#94a3b8', fontSize: 11 }} width={120} />
              <Tooltip
                contentStyle={{ background: 'rgba(15,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12 }}
              />
              <Bar dataKey="correlation" fill="url(#corrGrad)" radius={[0, 4, 4, 0]} />
              <defs>
                <linearGradient id="corrGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
