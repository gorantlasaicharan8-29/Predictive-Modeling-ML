import { useState, useEffect } from 'react'
import { Zap, Send, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { getPredictFormFields, predict } from '../api/client'
import useAppStore from '../store/useAppStore'
import { PagePlaceholder } from '../components/LoadingSpinner'
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

export default function Prediction() {
  const { trainedModels, selectedModel, setSelectedModel } = useAppStore()
  const [formFields, setFormFields] = useState([])
  const [modelName, setModelName] = useState(selectedModel || '')
  const [formValues, setFormValues] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fieldsLoading, setFieldsLoading] = useState(false)

  useEffect(() => {
    if (trainedModels.length > 0) {
      setFieldsLoading(true)
      getPredictFormFields().then(r => {
        setFormFields(r.data.fields || [])
        if (!modelName && r.data.trained_models?.length) {
          setModelName(r.data.trained_models[0])
        }
        // Init default values
        const defaults = {}
        r.data.fields?.forEach(f => {
          defaults[f.name] = f.is_numeric ? f.mean ?? 0 : (f.options?.[0] ?? '')
        })
        setFormValues(defaults)
      }).catch(() => {}).finally(() => setFieldsLoading(false))
    }
  }, [trainedModels.length])

  if (!trainedModels.length) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={Zap} title="No Models Trained" description="Train at least one model before making predictions." />
    </div>
  )

  const resetForm = () => {
    const defaults = {}
    formFields.forEach(f => {
      defaults[f.name] = f.is_numeric ? f.mean ?? 0 : (f.options?.[0] ?? '')
    })
    setFormValues(defaults)
    setResult(null)
  }

  const handlePredict = async () => {
    if (!modelName) { toast.error('Select a model.'); return }
    setLoading(true)
    try {
      const res = await predict({ model_name: modelName, input_data: formValues })
      setResult(res.data)
      toast.success('Prediction complete!')
    } catch (e) {}
    finally { setLoading(false) }
  }

  const probaData = result?.probabilities || []

  return (
    <div className="page-wrapper">
      <div>
        <h1 className="section-title gradient-text">Prediction</h1>
        <p className="section-subtitle">Enter values and get instant predictions from your trained model</p>
      </div>

      {/* Model selector */}
      <div className="glass-card p-5">
        <label className="text-xs text-slate-400 font-medium mb-2 block">Select Model</label>
        <div className="flex gap-3 flex-wrap">
          {trainedModels.map(m => (
            <button
              key={m}
              onClick={() => { setModelName(m); setSelectedModel(m); setResult(null) }}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
              style={{
                background: modelName === m ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${modelName === m ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)'}`,
                color: modelName === m ? '#a5b4fc' : '#94a3b8'
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Send size={16} className="text-primary-400" /> Input Values
            </h3>
            <button onClick={resetForm} className="btn-secondary py-1.5 text-xs">
              <RefreshCw size={12} /> Reset
            </button>
          </div>

          {fieldsLoading ? (
            <div className="space-y-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="skeleton h-12 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {formFields.map(field => (
                <div key={field.name}>
                  <label className="text-xs text-slate-400 font-medium mb-1.5 block">
                    {field.name}
                    {field.is_numeric && field.min !== undefined && (
                      <span className="text-slate-600 ml-1">[{field.min.toFixed(1)} – {field.max.toFixed(1)}]</span>
                    )}
                  </label>
                  {field.options ? (
                    <select
                      className="select-field"
                      value={formValues[field.name] || ''}
                      onChange={e => setFormValues(prev => ({ ...prev, [field.name]: e.target.value }))}
                    >
                      {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  ) : (
                    <input
                      type="number"
                      step="any"
                      value={formValues[field.name] ?? ''}
                      onChange={e => setFormValues(prev => ({ ...prev, [field.name]: parseFloat(e.target.value) || 0 }))}
                      className="input-field"
                      placeholder={field.mean?.toFixed(2) ?? '0'}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          <button onClick={handlePredict} disabled={loading || !formFields.length} className="btn-primary w-full mt-5 py-3 justify-center">
            {loading
              ? <><span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Predicting...</>
              : <><Zap size={16} /> Predict Now</>
            }
          </button>
        </div>

        {/* Result */}
        <div className="space-y-4">
          {result ? (
            <div className="space-y-4 animate-slide-up">
              {/* Main result */}
              <div className="glass-card p-6 text-center"
                style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))', border: '1px solid rgba(99,102,241,0.3)' }}>
                <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider">Prediction Result</p>
                <div className="text-4xl font-black gradient-text mb-2">{result.prediction_label}</div>
                {result.confidence && (
                  <div>
                    <p className="text-sm text-slate-400">Confidence</p>
                    <p className="text-2xl font-bold text-cyan-400">{(result.confidence * 100).toFixed(1)}%</p>
                    <div className="progress-bar mt-2 mx-auto max-w-xs">
                      <div className="progress-bar-fill" style={{ width: `${result.confidence * 100}%` }} />
                    </div>
                  </div>
                )}
                <p className="text-xs text-slate-500 mt-3">Model: {result.model_name} · {result.task_type}</p>
              </div>

              {/* Probability Distribution */}
              {probaData.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-sm font-bold text-white mb-4">Probability Distribution</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={probaData.map(p => ({ name: p.class, value: p.probability }))}
                        cx="50%" cy="50%" outerRadius={80} dataKey="value"
                        label={({ name, value }) => `${name}: ${(value*100).toFixed(1)}%`} labelLine={false}>
                        {probaData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={v => `${(v * 100).toFixed(2)}%`} contentStyle={{ background: 'rgba(15,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-2">
                    {probaData.map((p, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-sm text-slate-400 flex-1">{p.class}</span>
                        <div className="flex items-center gap-2 flex-1">
                          <div className="progress-bar flex-1 h-1.5">
                            <div className="progress-bar-fill h-full" style={{ width: `${p.probability * 100}%`, background: COLORS[i % COLORS.length] }} />
                          </div>
                          <span className="text-xs text-white font-medium w-12 text-right">{(p.probability * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <Zap size={40} className="text-primary-400/30 mx-auto mb-4 animate-float" />
              <p className="text-slate-400">Fill in the form and click <br /><span className="text-primary-400">Predict Now</span> to see results</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
