import React, { useState, useEffect } from 'react'
import { BarChartHorizontal, RefreshCw } from 'lucide-react'
import { evaluateModel } from '../api/client'
import useAppStore from '../store/useAppStore'
import MetricCard from '../components/MetricCard'
import { PagePlaceholder } from '../components/LoadingSpinner'
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, BarChart, Bar, Cell
} from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

function ConfusionMatrix({ matrix, classes }) {
  if (!matrix) return null
  return (
    <div>
      <p className="text-xs text-slate-400 mb-3 text-center">Confusion Matrix</p>
      <div className="overflow-auto">
        <div className="inline-block min-w-full">
          <div className="grid" style={{ gridTemplateColumns: `80px repeat(${classes?.length || matrix[0]?.length || 2}, 1fr)` }}>
            <div className="text-xs text-slate-500 p-2 text-center">Actual ↓ / Pred →</div>
            {(classes || matrix[0]?.map((_, i) => `Class ${i}`)).map((c, i) => (
              <div key={i} className="text-xs text-slate-400 p-2 text-center font-medium">{String(c).slice(0, 8)}</div>
            ))}
            {matrix.map((row, i) => (
              <div key={i} style={{ display: 'contents' }}>
                <div className="text-xs text-slate-400 p-2 text-center font-medium self-center">
                  {classes ? String(classes[i]).slice(0, 8) : `Class ${i}`}
                </div>
                {row.map((val, j) => (
                  <div key={j} className="m-0.5 rounded-lg flex items-center justify-center text-sm font-bold"
                    style={{
                      background: i === j ? 'rgba(99,102,241,0.3)' : 'rgba(239,68,68,0.15)',
                      border: `1px solid ${i === j ? 'rgba(99,102,241,0.4)' : 'rgba(239,68,68,0.2)'}`,
                      minHeight: 44,
                      color: i === j ? '#a5b4fc' : '#fca5a5'
                    }}>
                    {val}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ROCCurve({ roc }) {
  if (!roc) return null
  const data = roc.fpr.map((x, i) => ({ fpr: +x.toFixed(3), tpr: +roc.tpr[i].toFixed(3) }))
  const diagonal = [{ fpr: 0, tpr: 0 }, { fpr: 1, tpr: 1 }]
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="fpr" name="False Positive Rate" tick={{ fill: '#94a3b8', fontSize: 11 }}
          label={{ value: 'FPR', position: 'insideBottom', offset: -5, fill: '#94a3b8', fontSize: 11 }} />
        <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }}
          label={{ value: 'TPR', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 11 }} />
        <Tooltip contentStyle={{ background: 'rgba(15,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12 }} />
        <Line type="monotone" dataKey="tpr" stroke="#6366f1" strokeWidth={2} dot={false} name="ROC" />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default function ModelEvaluation() {
  const { trainedModels, selectedModel, setSelectedModel, taskType } = useAppStore()
  const [evalData, setEvalData] = useState(null)
  const [loading, setLoading] = useState(false)

  const loadEval = async (modelName) => {
    if (!modelName) return
    setLoading(true)
    try {
      const res = await evaluateModel(modelName)
      setEvalData(res.data)
    } catch (e) {}
    finally { setLoading(false) }
  }

  useEffect(() => {
    if (selectedModel) loadEval(selectedModel)
  }, [selectedModel])

  if (!trainedModels.length) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={BarChartHorizontal} title="No Models Trained" description="Train at least one model to see evaluation metrics." />
    </div>
  )

  const metrics = evalData?.metrics || {}
  const evalResult = evalData?.eval_result || {}
  const isRegression = evalData?.task_type === 'regression'

  // Actual vs predicted scatter data
  const avpData = evalResult.actual_vs_predicted
    ? evalResult.actual_vs_predicted.actual.map((a, i) => ({
        actual: +a.toFixed(3),
        predicted: +evalResult.actual_vs_predicted.predicted[i].toFixed(3)
      }))
    : []

  // Residual data
  const residualData = evalResult.residuals?.map((r, i) => ({ index: i, residual: +r.toFixed(3) })) || []

  return (
    <div className="page-wrapper">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title gradient-text">Model Evaluation</h1>
          <p className="section-subtitle">Detailed performance analysis of your trained model</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="select-field w-48"
            value={selectedModel || ''}
            onChange={e => { setSelectedModel(e.target.value); setEvalData(null) }}
          >
            {trainedModels.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <button onClick={() => loadEval(selectedModel)} disabled={loading} className="btn-secondary">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {evalData && (
        <div className="space-y-6 animate-slide-up">
          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 stagger-children">
            {Object.entries(metrics).filter(([, v]) => v !== null).map(([k, v], i) => (
              <MetricCard
                key={k}
                label={k.replace(/_/g, ' ')}
                value={typeof v === 'number' ? v.toFixed(4) : v}
                color={['primary', 'cyan', 'violet', 'green', 'orange'][i % 5]}
              />
            ))}
          </div>

          {/* Model info */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Training Time', value: `${evalData.training_time}s`, color: '#6366f1' },
              { label: 'Train Samples',  value: evalData.train_samples, color: '#06b6d4' },
              { label: 'Features Used',  value: evalData.feature_count, color: '#8b5cf6' },
            ].map(({ label, value, color }) => (
              <div key={label} className="glass-card p-4 text-center">
                <p className="text-xs text-slate-400 mb-1">{label}</p>
                <p className="text-lg font-bold" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>

          {isRegression ? (
            /* REGRESSION Charts */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {avpData.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-sm font-bold text-white mb-4">Actual vs Predicted</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="actual" name="Actual" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis dataKey="predicted" name="Predicted" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: 'rgba(15,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12 }} />
                      <Scatter data={avpData} fill="#6366f1" fillOpacity={0.7} name="Predictions" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              )}

              {residualData.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-sm font-bold text-white mb-4">Residual Plot</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="index" name="Index" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis dataKey="residual" name="Residual" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: 'rgba(15,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12 }} />
                      <Scatter data={residualData} fill="#8b5cf6" fillOpacity={0.7} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          ) : (
            /* CLASSIFICATION Charts */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {evalResult.confusion_matrix && (
                <div className="glass-card p-5">
                  <ConfusionMatrix matrix={evalResult.confusion_matrix} classes={evalResult.classes} />
                </div>
              )}
              {evalResult.roc_curve && (
                <div className="glass-card p-5">
                  <h3 className="text-sm font-bold text-white mb-4">ROC Curve
                    {metrics.AUC_Score && <span className="ml-2 badge-primary">AUC: {metrics.AUC_Score}</span>}
                  </h3>
                  <ROCCurve roc={evalResult.roc_curve} />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
