import { useState, useEffect } from 'react'
import { Brain, Play, CheckCircle2, Clock, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { getAvailableModels, trainModel } from '../api/client'
import useAppStore from '../store/useAppStore'
import MetricCard from '../components/MetricCard'
import { PagePlaceholder } from '../components/LoadingSpinner'
import { useNavigate } from 'react-router-dom'

export default function ModelTraining() {
  const { splitInfo, taskType, addTrainedModel, setSelectedModel, trainedModels } = useAppStore()
  const navigate = useNavigate()
  const [models, setModels] = useState([])
  const [selectedAlgo, setSelectedAlgo] = useState('')
  const [params, setParams] = useState({ max_depth: 5, n_estimators: 100, random_state: 42 })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    getAvailableModels().then(r => {
      setModels(r.data.models || [])
      if (r.data.models?.length) setSelectedAlgo(r.data.models[0])
    }).catch(() => {})
  }, [])

  if (!splitInfo) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={Brain} title="Split Not Performed" description="Please perform a train-test split before training models." />
    </div>
  )

  const needsTreeParams = selectedAlgo?.includes('Tree') || selectedAlgo?.includes('Forest')

  const handleTrain = async () => {
    if (!selectedAlgo) { toast.error('Select an algorithm.'); return }
    setLoading(true)
    try {
      const p = needsTreeParams ? params : { random_state: params.random_state }
      const res = await trainModel({ model_name: selectedAlgo, params: p })
      setResult(res.data)
      addTrainedModel(selectedAlgo)
      setSelectedModel(selectedAlgo)
      toast.success(`${selectedAlgo} trained successfully in ${res.data.training_time}s!`)
    } catch (e) {}
    finally { setLoading(false) }
  }

  const metrics = result?.metrics || {}

  return (
    <div className="page-wrapper">
      <div>
        <h1 className="section-title gradient-text">Model Training</h1>
        <p className="section-subtitle">Select and train a machine learning algorithm</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Algorithm Selection */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Brain size={16} className="text-primary-400" /> Select Algorithm
            {taskType && <span className={`badge ml-auto ${taskType === 'regression' ? 'badge-success' : 'badge-warning'}`}>{taskType}</span>}
          </h3>
          <div className="space-y-2">
            {models.map(algo => (
              <button
                key={algo}
                onClick={() => setSelectedAlgo(algo)}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left text-sm transition-all duration-200"
                style={{
                  background: selectedAlgo === algo ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${selectedAlgo === algo ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all
                  ${selectedAlgo === algo ? 'border-primary-400 bg-primary-400' : 'border-slate-600'}`}>
                  {selectedAlgo === algo && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <div className="flex-1">
                  <p className={selectedAlgo === algo ? 'text-white font-medium' : 'text-slate-400'}>{algo}</p>
                  {trainedModels.includes(algo) && (
                    <p className="text-xs text-green-400">✓ Already trained</p>
                  )}
                </div>
              </button>
            ))}
            {!models.length && (
              <p className="text-sm text-slate-400 text-center py-4">No models available. Complete feature selection first.</p>
            )}
          </div>
        </div>

        {/* Hyperparameters */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 size={16} className="text-cyan-400" /> Hyperparameters
          </h3>

          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">
              Random State: <span className="text-primary-400">{params.random_state}</span>
            </label>
            <input
              type="number" min={0} max={999}
              value={params.random_state}
              onChange={e => setParams(p => ({ ...p, random_state: +e.target.value }))}
              className="input-field"
            />
          </div>

          {needsTreeParams && (
            <>
              <div>
                <label className="text-xs text-slate-400 font-medium mb-1.5 block">
                  Max Depth: <span className="text-primary-400">{params.max_depth}</span>
                </label>
                <input
                  type="range" min={1} max={20} step={1}
                  value={params.max_depth}
                  onChange={e => setParams(p => ({ ...p, max_depth: +e.target.value }))}
                  className="w-full" style={{ accentColor: '#6366f1' }}
                />
                <div className="flex justify-between text-xs text-slate-500 mt-0.5"><span>1</span><span>20</span></div>
              </div>

              {selectedAlgo?.includes('Forest') && (
                <div>
                  <label className="text-xs text-slate-400 font-medium mb-1.5 block">
                    N Estimators: <span className="text-primary-400">{params.n_estimators}</span>
                  </label>
                  <input
                    type="range" min={10} max={300} step={10}
                    value={params.n_estimators}
                    onChange={e => setParams(p => ({ ...p, n_estimators: +e.target.value }))}
                    className="w-full" style={{ accentColor: '#6366f1' }}
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-0.5"><span>10</span><span>300</span></div>
                </div>
              )}
            </>
          )}

          {/* Training info */}
          <div className="p-3 rounded-xl text-xs text-slate-400" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <p><span className="text-primary-400">Train samples:</span> {splitInfo.train_samples?.toLocaleString()}</p>
            <p className="mt-1"><span className="text-cyan-400">Test samples:</span> {splitInfo.test_samples?.toLocaleString()}</p>
            <p className="mt-1"><span className="text-violet-400">Features:</span> {splitInfo.feature_count}</p>
          </div>
        </div>
      </div>

      {/* Train Button */}
      <button
        onClick={handleTrain}
        disabled={loading || !selectedAlgo}
        className="btn-primary w-full py-4 text-base justify-center text-lg"
      >
        {loading ? (
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            <span>Training {selectedAlgo}...</span>
            <div className="flex gap-1">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-white animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        ) : (
          <><Play size={18} /> Train {selectedAlgo || 'Model'}</>
        )}
      </button>

      {/* Result */}
      {result && (
        <div className="space-y-4 animate-slide-up">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20">
            <CheckCircle2 size={18} className="text-green-400" />
            <div>
              <p className="text-green-400 font-semibold text-sm">Training Complete!</p>
              <p className="text-green-300/70 text-xs">{result.model_name} trained in {result.training_time}s</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 stagger-children">
            <MetricCard label="Training Time" value={`${result.training_time}s`} color="primary" icon={Clock} />
            <MetricCard label="Train Samples" value={result.train_samples} color="cyan" />
            <MetricCard label="Features" value={result.feature_count} color="violet" />
            <MetricCard label="Task Type" value={result.task_type} color="green" />
          </div>

          {/* Quick metrics */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4">Quick Evaluation Metrics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(metrics).filter(([,v]) => v !== null).map(([k, v]) => (
                <div key={k} className="text-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <p className="text-xs text-slate-400 mb-1">{k.replace('_', ' ')}</p>
                  <p className="text-base font-bold text-white">{typeof v === 'number' ? v.toFixed(4) : v}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => navigate('/evaluation')} className="btn-primary">
              View Evaluation <ArrowRight size={14} />
            </button>
            <button onClick={() => navigate('/prediction')} className="btn-secondary">
              Make Predictions
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
