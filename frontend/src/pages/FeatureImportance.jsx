import { useState, useEffect } from 'react'
import { Star } from 'lucide-react'
import { evaluateModel } from '../api/client'
import useAppStore from '../store/useAppStore'
import { PagePlaceholder } from '../components/LoadingSpinner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#a855f7','#ec4899','#14b8a6','#f97316']

export default function FeatureImportance() {
  const { trainedModels, selectedModel, setSelectedModel } = useAppStore()
  const [importance, setImportance] = useState([])
  const [model, setModel] = useState(selectedModel || '')
  const [loading, setLoading] = useState(false)

  const load = async (name) => {
    if (!name) return
    setLoading(true)
    try {
      const res = await evaluateModel(name)
      setImportance(res.data.feature_importance || [])
    } catch (e) {}
    finally { setLoading(false) }
  }

  useEffect(() => {
    if (model) load(model)
    else if (selectedModel) { setModel(selectedModel); load(selectedModel) }
  }, [model, selectedModel])

  if (!trainedModels.length) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={Star} title="No Models Trained" description="Train a tree-based model to see feature importances." />
    </div>
  )

  const maxImportance = importance[0]?.importance || 1

  return (
    <div className="page-wrapper">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title gradient-text">Feature Importance</h1>
          <p className="section-subtitle">Understand which features drive your model's predictions</p>
        </div>
        <select className="select-field w-56" value={model}
          onChange={e => { setModel(e.target.value); setSelectedModel(e.target.value) }}>
          <option value="">-- Select Model --</option>
          {trainedModels.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="w-10 h-10 rounded-full border-2 border-primary-500/20 border-t-primary-500 animate-spin" />
        </div>
      )}

      {!loading && importance.length > 0 && (
        <div className="space-y-6 animate-slide-up">
          {/* Bar Chart */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4">Feature Importance Chart</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={importance} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis type="category" dataKey="feature" tick={{ fill: '#94a3b8', fontSize: 11 }} width={140} />
                <Tooltip
                  formatter={(v) => [v.toFixed(4), 'Importance']}
                  contentStyle={{ background: 'rgba(15,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12 }}
                />
                <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                  {importance.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Ranking Table */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4">Feature Ranking</h3>
            <div className="space-y-2">
              {importance.map((feat, i) => (
                <div key={i} className="flex items-center gap-4 px-3 py-2.5 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <div className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                    style={{ background: COLORS[i % COLORS.length] + '25', color: COLORS[i % COLORS.length] }}>
                    #{i + 1}
                  </div>
                  <span className="text-sm text-slate-300 flex-1 truncate">{feat.feature}</span>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="w-32 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${(feat.importance / maxImportance) * 100}%`,
                          background: COLORS[i % COLORS.length]
                        }} />
                    </div>
                    <span className="text-xs font-semibold text-white w-16 text-right">{feat.importance.toFixed(4)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!loading && importance.length === 0 && model && (
        <div className="glass-card p-8 text-center">
          <p className="text-slate-400 text-sm">This model type does not support feature importance visualization.</p>
          <p className="text-slate-500 text-xs mt-1">Try training a Decision Tree or Random Forest model.</p>
        </div>
      )}
    </div>
  )
}
