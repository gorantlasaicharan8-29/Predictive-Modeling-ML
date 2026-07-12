import { useState, useEffect } from 'react'
import { Sliders, RefreshCw, Play, CheckCircle2, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { getPreprocessingOptions, applyPreprocessing, resetPreprocessing } from '../api/client'
import useAppStore from '../store/useAppStore'
import DataTable from '../components/DataTable'
import LoadingSpinner from '../components/LoadingSpinner'
import { PagePlaceholder } from '../components/LoadingSpinner'

const PREPROCESSING_ACTIONS = [
  {
    category: 'Missing Values',
    color: '#6366f1',
    options: [
      { id: 'fill_missing_mean',   label: 'Fill with Mean',   desc: 'Replace NaN in numeric cols with column mean' },
      { id: 'fill_missing_median', label: 'Fill with Median', desc: 'Replace NaN in numeric cols with column median' },
      { id: 'fill_missing_mode',   label: 'Fill with Mode',   desc: 'Replace NaN with most frequent value' },
      { id: 'remove_missing_rows', label: 'Remove Rows',      desc: 'Drop all rows containing any missing value' },
    ]
  },
  {
    category: 'Duplicates',
    color: '#06b6d4',
    options: [
      { id: 'remove_duplicates', label: 'Remove Duplicates', desc: 'Drop duplicate rows' },
    ]
  },
  {
    category: 'Categorical Encoding',
    color: '#8b5cf6',
    options: [
      { id: 'label_encoding',   label: 'Label Encoding',   desc: 'Encode categories as integers' },
      { id: 'one_hot_encoding', label: 'One-Hot Encoding', desc: 'Create binary columns for each category' },
    ]
  },
  {
    category: 'Feature Scaling',
    color: '#10b981',
    options: [
      { id: 'standard_scaling', label: 'StandardScaler', desc: 'Normalize to mean=0, std=1' },
      { id: 'minmax_scaling',   label: 'MinMaxScaler',   desc: 'Scale features to [0, 1] range' },
    ]
  },
  {
    category: 'Outlier Detection',
    color: '#f59e0b',
    options: [
      { id: 'remove_outliers_iqr',    label: 'Remove Outliers (IQR)',     desc: 'Remove rows outside 1.5×IQR bounds' },
      { id: 'remove_outliers_zscore', label: 'Remove Outliers (Z-Score)', desc: 'Remove rows with |Z| > 3' },
    ]
  }
]

export default function Preprocessing() {
  const { dataset, setPreprocessingLog, preprocessingLog } = useAppStore()
  const [options, setOptions] = useState(null)
  const [selectedSteps, setSelectedSteps] = useState([])
  const [loading, setLoading] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (dataset) {
      getPreprocessingOptions().then(r => setOptions(r.data)).catch(() => {})
    }
  }, [dataset])

  if (!dataset) return (
    <div className="page-wrapper">
      <PagePlaceholder
        icon={Sliders}
        title="No Dataset Loaded"
        description="Please upload a CSV dataset first before applying preprocessing."
      />
    </div>
  )

  const toggleStep = (actionId) => {
    setSelectedSteps(prev =>
      prev.includes(actionId) ? prev.filter(s => s !== actionId) : [...prev, actionId]
    )
  }

  const handleApply = async () => {
    if (!selectedSteps.length) {
      toast.error('Select at least one preprocessing step.')
      return
    }
    setLoading(true)
    try {
      const steps = selectedSteps.map(action => ({ action }))
      const res = await applyPreprocessing(steps)
      setResult(res.data)
      setPreprocessingLog(res.data.preprocessing_log)
      setOptions(prev => ({ ...prev, ...res.data.info, preprocessing_log: res.data.preprocessing_log }))
      setSelectedSteps([])
      toast.success(`Applied ${res.data.applied_steps.length} preprocessing step(s)!`)
    } catch (e) {
      /* error handled by interceptor */
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    try {
      await resetPreprocessing()
      setPreprocessingLog([])
      setResult(null)
      const r = await getPreprocessingOptions()
      setOptions(r.data)
      toast.success('Dataset reset to original state.')
    } catch (e) {}
    finally { setResetting(false) }
  }

  return (
    <div className="page-wrapper">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="section-title gradient-text">Data Preprocessing</h1>
          <p className="section-subtitle">Clean and transform your dataset before training</p>
        </div>
        <button onClick={handleReset} disabled={resetting} className="btn-secondary">
          <RefreshCw size={14} className={resetting ? 'animate-spin' : ''} />
          Reset to Original
        </button>
      </div>

      {/* Current Stats */}
      {options && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Current Rows', value: options.current_shape?.rows?.toLocaleString() },
            { label: 'Missing Values', value: options.total_missing, warn: options.total_missing > 0 },
            { label: 'Duplicates', value: options.duplicates, warn: options.duplicates > 0 },
            { label: 'Steps Applied', value: (options.preprocessing_log || preprocessingLog)?.length },
          ].map(({ label, value, warn }) => (
            <div key={label} className="glass-card p-4 text-center">
              <p className="text-xs text-slate-400 mb-1">{label}</p>
              <p className={`text-xl font-bold ${warn ? 'text-orange-400' : 'text-white'}`}>{value ?? '—'}</p>
            </div>
          ))}
        </div>
      )}

      {/* Applied Log */}
      {preprocessingLog?.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-400" /> Applied Steps
          </h3>
          <div className="space-y-1.5">
            {preprocessingLog.map((step, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-slate-300 px-3 py-2 rounded-lg"
                style={{ background: 'rgba(34,197,94,0.07)' }}>
                <CheckCircle2 size={13} className="text-green-400 flex-shrink-0" />
                {step}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Options */}
      <div className="space-y-5">
        {PREPROCESSING_ACTIONS.map(({ category, color, options: opts }) => (
          <div key={category} className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
              {category}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {opts.map(({ id, label, desc }) => {
                const selected = selectedSteps.includes(id)
                return (
                  <button
                    key={id}
                    onClick={() => toggleStep(id)}
                    className="flex items-start gap-3 p-4 rounded-xl text-left transition-all duration-200 hover:scale-[1.02]"
                    style={{
                      background: selected ? `${color}15` : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${selected ? color + '50' : 'rgba(255,255,255,0.08)'}`,
                    }}
                  >
                    <div className="flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center mt-0.5 transition-all"
                      style={{
                        borderColor: selected ? color : 'rgba(255,255,255,0.2)',
                        background: selected ? color : 'transparent'
                      }}>
                      {selected && <CheckCircle2 size={12} className="text-white" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Apply Button */}
      <div className="flex justify-end">
        <button
          onClick={handleApply}
          disabled={loading || !selectedSteps.length}
          className="btn-primary text-base px-8 py-3"
        >
          {loading ? (
            <><span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Applying...</>
          ) : (
            <><Play size={16} /> Apply {selectedSteps.length > 0 ? `(${selectedSteps.length})` : ''} Steps</>
          )}
        </button>
      </div>

      {/* Preview after preprocessing */}
      {result && (
        <div className="glass-card p-5 animate-slide-up">
          <h3 className="text-sm font-bold text-white mb-4">
            Preview After Preprocessing ({result.info?.shape?.rows} rows × {result.info?.shape?.columns} cols)
          </h3>
          <DataTable columns={result.columns || []} rows={result.preview || []} />
        </div>
      )}
    </div>
  )
}
