import { useState } from 'react'
import { Scissors, ArrowRight, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { splitDataset } from '../api/client'
import useAppStore from '../store/useAppStore'
import { PagePlaceholder } from '../components/LoadingSpinner'
import { useNavigate } from 'react-router-dom'

const SPLIT_OPTIONS = [
  { label: '70 / 30', train: 0.70 },
  { label: '75 / 25', train: 0.75 },
  { label: '80 / 20', train: 0.80 },
  { label: '90 / 10', train: 0.90 },
]

export default function TrainTestSplit() {
  const { targetColumn, featureColumns, setSplitInfo, splitInfo } = useAppStore()
  const navigate = useNavigate()
  const [trainSize, setTrainSize] = useState(splitInfo?.train_size ?? 0.80)
  const [randomState, setRandomState] = useState(splitInfo?.random_state ?? 42)
  const [shuffle, setShuffle] = useState(splitInfo?.shuffle ?? true)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  if (!targetColumn || !featureColumns?.length) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={Scissors} title="Features Not Selected" description="Please select target and feature columns first." />
    </div>
  )

  const testSize = +(1 - trainSize).toFixed(2)

  const handleSplit = async () => {
    setLoading(true)
    try {
      const res = await splitDataset({ train_size: trainSize, random_state: randomState, shuffle })
      setResult(res.data)
      setSplitInfo(res.data)
      toast.success(`Split complete! ${res.data.train_samples} train / ${res.data.test_samples} test samples`)
    } catch (e) {}
    finally { setLoading(false) }
  }

  return (
    <div className="page-wrapper">
      <div>
        <h1 className="section-title gradient-text">Train-Test Split</h1>
        <p className="section-subtitle">Configure how to split your dataset for training and testing</p>
      </div>

      {/* Config */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Split Ratio */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-5 flex items-center gap-2">
            <Scissors size={16} className="text-primary-400" /> Split Ratio
          </h3>

          {/* Preset buttons */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {SPLIT_OPTIONS.map(opt => (
              <button
                key={opt.label}
                onClick={() => setTrainSize(opt.train)}
                className="py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200"
                style={{
                  background: trainSize === opt.train ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${trainSize === opt.train ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  color: trainSize === opt.train ? '#a5b4fc' : '#94a3b8'
                }}
              >
                {opt.label}
                <div className="text-xs mt-0.5 opacity-70">Train / Test</div>
              </button>
            ))}
          </div>

          {/* Custom slider */}
          <div>
            <label className="text-xs text-slate-400 font-medium mb-2 block">
              Custom Training Size: <span className="text-primary-400 font-bold">{(trainSize * 100).toFixed(0)}%</span>
            </label>
            <input
              type="range" min={50} max={95} step={5}
              value={trainSize * 100}
              onChange={e => setTrainSize(e.target.value / 100)}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{ accentColor: '#6366f1' }}
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>50%</span><span>95%</span>
            </div>
          </div>

          {/* Visual bar */}
          <div className="mt-5 rounded-xl overflow-hidden h-8 flex">
            <div className="flex items-center justify-center text-xs font-semibold text-white transition-all duration-300"
              style={{ width: `${trainSize * 100}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)' }}>
              Train {(trainSize * 100).toFixed(0)}%
            </div>
            <div className="flex items-center justify-center text-xs font-semibold text-white transition-all duration-300"
              style={{ width: `${testSize * 100}%`, background: 'linear-gradient(90deg, #06b6d4, #10b981)' }}>
              Test {(testSize * 100).toFixed(0)}%
            </div>
          </div>
        </div>

        {/* Other Settings */}
        <div className="glass-card p-6 space-y-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 size={16} className="text-cyan-400" /> Additional Settings
          </h3>

          {/* Random State */}
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">
              Random State (Seed)
            </label>
            <input
              type="number" min={0} max={9999}
              value={randomState}
              onChange={e => setRandomState(+e.target.value)}
              className="input-field"
              placeholder="42"
            />
            <p className="text-xs text-slate-500 mt-1">Ensures reproducible splits. Use the same seed each run.</p>
          </div>

          {/* Shuffle */}
          <div>
            <label className="text-xs text-slate-400 font-medium mb-2 block">Shuffle Dataset</label>
            <button
              onClick={() => setShuffle(!shuffle)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 w-full"
              style={{
                background: shuffle ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${shuffle ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}`,
              }}
            >
              <div className={`w-10 h-5 rounded-full transition-all duration-200 relative ${shuffle ? 'bg-primary-500' : 'bg-slate-600'}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${shuffle ? 'left-5' : 'left-0.5'}`} />
              </div>
              <span className="text-sm text-slate-300">{shuffle ? 'Shuffle Enabled' : 'Shuffle Disabled'}</span>
            </button>
            <p className="text-xs text-slate-500 mt-1">Recommended to shuffle data before splitting.</p>
          </div>

          {/* Info */}
          <div className="p-3 rounded-xl text-xs text-slate-400" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <p><span className="text-primary-400 font-semibold">Target:</span> {targetColumn}</p>
            <p className="mt-1"><span className="text-cyan-400 font-semibold">Features:</span> {featureColumns?.length} columns</p>
          </div>
        </div>
      </div>

      {/* Apply */}
      <button onClick={handleSplit} disabled={loading} className="btn-primary w-full py-3 text-base justify-center">
        {loading
          ? <><span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Splitting...</>
          : <><Scissors size={16} /> Apply Train-Test Split</>
        }
      </button>

      {/* Result */}
      {result && (
        <div className="glass-card p-6 animate-slide-up">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-400" /> Split Complete
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Train Samples', value: result.train_samples?.toLocaleString(), color: '#6366f1' },
              { label: 'Test Samples',  value: result.test_samples?.toLocaleString(),  color: '#06b6d4' },
              { label: 'Features',      value: result.feature_count,                    color: '#8b5cf6' },
              { label: 'Task Type',     value: result.task_type,                        color: result.task_type === 'regression' ? '#10b981' : '#f59e0b' },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <p className="text-xs text-slate-400 mb-1">{label}</p>
                <p className="text-lg font-bold" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/training')} className="btn-primary mt-4">
            Next: Train Model <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
