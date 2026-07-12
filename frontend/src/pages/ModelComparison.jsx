import { useState, useEffect } from 'react'
import { GitCompare, Trophy, RefreshCw } from 'lucide-react'
import { compareModels } from '../api/client'
import useAppStore from '../store/useAppStore'
import { PagePlaceholder } from '../components/LoadingSpinner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import clsx from 'clsx'

export default function ModelComparison() {
  const { trainedModels } = useAppStore()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  const load = () => {
    if (!trainedModels.length) return
    setLoading(true)
    compareModels().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [trainedModels.length])

  if (!trainedModels.length) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={GitCompare} title="No Models Trained" description="Train at least two models to compare their performance." />
    </div>
  )

  const best = data?.best_model
  const comparison = data?.comparison || []
  const taskType = data?.task_type

  // Prepare bar chart data
  const metricKey = taskType === 'regression' ? 'R2_Score' : 'Accuracy'
  const barData = comparison.map(m => ({
    name: m.model_name.replace(' Regressor', '\nReg').replace(' Classifier', '\nCls'),
    [metricKey]: m[metricKey] ? +(m[metricKey] * (taskType === 'classification' ? 100 : 1)).toFixed(2) : 0,
    Training_Time: m.training_time || 0,
  }))

  return (
    <div className="page-wrapper">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title gradient-text">Model Comparison</h1>
          <p className="section-subtitle">Compare all trained models side by side</p>
        </div>
        <button onClick={load} disabled={loading} className="btn-secondary">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Best Model Banner */}
      {best && (
        <div className="relative overflow-hidden rounded-2xl p-5 flex items-center gap-4"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))', border: '1px solid rgba(99,102,241,0.3)' }}>
          <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(99,102,241,0.2)' }}>
            <Trophy size={24} className="text-yellow-400" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Best Performing Model</p>
            <p className="text-xl font-bold text-white">{best}</p>
            {comparison.find(m => m.model_name === best) && (
              <p className="text-xs text-primary-400">
                {metricKey}: {comparison.find(m => m.model_name === best)?.[metricKey]?.toFixed(4)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Bar Chart */}
      {barData.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-sm font-bold text-white mb-4">{metricKey} Comparison</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(15,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12 }} />
              <Legend />
              <Bar dataKey={metricKey} fill="url(#compGrad)" radius={[4,4,0,0]} />
              <defs>
                <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.7} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Comparison Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-white/5">
          <h3 className="text-sm font-bold text-white">Detailed Comparison</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Model</th>
                {taskType === 'regression' ? (
                  <>
                    <th>MAE</th><th>MSE</th><th>RMSE</th><th>R² Score</th>
                  </>
                ) : (
                  <>
                    <th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1 Score</th>
                  </>
                )}
                <th>Train Time (s)</th>
                <th>Samples</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((m, i) => (
                <tr key={i} className={m.model_name === best ? 'ring-1 ring-inset ring-primary-500/20' : ''}>
                  <td className="font-medium">
                    <div className="flex items-center gap-2">
                      {m.model_name === best && <Trophy size={14} className="text-yellow-400" />}
                      <span className={m.model_name === best ? 'text-white' : 'text-slate-300'}>{m.model_name}</span>
                    </div>
                  </td>
                  {taskType === 'regression' ? (
                    <>
                      <td>{m.MAE?.toFixed(4) ?? '—'}</td>
                      <td>{m.MSE?.toFixed(4) ?? '—'}</td>
                      <td>{m.RMSE?.toFixed(4) ?? '—'}</td>
                      <td className={clsx('font-semibold', m.model_name === best ? 'text-primary-400' : '')}>
                        {m.R2_Score?.toFixed(4) ?? '—'}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className={clsx('font-semibold', m.model_name === best ? 'text-primary-400' : '')}>
                        {m.Accuracy !== undefined ? `${(m.Accuracy * 100).toFixed(2)}%` : '—'}
                      </td>
                      <td>{m.Precision?.toFixed(4) ?? '—'}</td>
                      <td>{m.Recall?.toFixed(4) ?? '—'}</td>
                      <td>{m.F1_Score?.toFixed(4) ?? '—'}</td>
                    </>
                  )}
                  <td>{m.training_time ?? '—'}</td>
                  <td>{m.train_samples?.toLocaleString() ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
