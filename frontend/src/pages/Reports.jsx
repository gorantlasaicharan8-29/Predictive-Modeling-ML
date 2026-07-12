import { useState } from 'react'
import { FileText, Download, Loader2, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { generateReport } from '../api/client'
import useAppStore from '../store/useAppStore'
import { PagePlaceholder } from '../components/LoadingSpinner'

const REPORT_SECTIONS = [
  'Dataset Summary (shape, columns, missing values)',
  'Preprocessing Steps Applied',
  'Feature Selection (target & features)',
  'Train-Test Split Configuration',
  'Model Training Details & Parameters',
  'Evaluation Metrics (MAE, RMSE, R², Accuracy, F1...)',
  'Model Comparison Table',
]

export default function Reports() {
  const { dataset, trainedModels, preprocessingLog, targetColumn, splitInfo } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState(false)

  if (!dataset) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={FileText} title="No Dataset Loaded" description="Upload a dataset to generate reports." />
    </div>
  )

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const res = await generateReport()
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `ml_report_${Date.now()}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      setGenerated(true)
      toast.success('Report downloaded successfully!')
    } catch (e) {
      toast.error('Report generation failed.')
    } finally {
      setLoading(false)
    }
  }

  const completedSteps = [
    { label: 'Dataset Uploaded', done: !!dataset },
    { label: 'Preprocessing Applied', done: preprocessingLog?.length > 0 },
    { label: 'Features Selected', done: !!targetColumn },
    { label: 'Train-Test Split', done: !!splitInfo },
    { label: 'Model Trained', done: trainedModels.length > 0 },
  ]

  return (
    <div className="page-wrapper">
      <div>
        <h1 className="section-title gradient-text">Reports</h1>
        <p className="section-subtitle">Generate and download a comprehensive PDF report of your ML workflow</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Report Contents */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <FileText size={16} className="text-primary-400" /> Report Contents
          </h3>
          <div className="space-y-2">
            {REPORT_SECTIONS.map((section, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm"
                style={{ background: 'rgba(255,255,255,0.04)' }}>
                <CheckCircle2 size={14} className="text-primary-400 flex-shrink-0" />
                <span className="text-slate-300">{section}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline Progress */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-4">Pipeline Progress</h3>
          <div className="space-y-3">
            {completedSteps.map(({ label, done }) => (
              <div key={label} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0
                  ${done ? 'bg-green-500/20 border border-green-500/40' : 'bg-white/5 border border-white/10'}`}>
                  {done
                    ? <CheckCircle2 size={14} className="text-green-400" />
                    : <div className="w-2 h-2 rounded-full bg-slate-600" />
                  }
                </div>
                <span className={`text-sm ${done ? 'text-slate-300' : 'text-slate-500'}`}>{label}</span>
                {done && <span className="ml-auto badge-success text-xs">Done</span>}
              </div>
            ))}
          </div>

          <div className="mt-5 p-3 rounded-xl text-xs" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <div className="progress-bar mb-1">
              <div className="progress-bar-fill" style={{ width: `${(completedSteps.filter(s => s.done).length / completedSteps.length) * 100}%` }} />
            </div>
            <p className="text-slate-400">{completedSteps.filter(s => s.done).length} of {completedSteps.length} steps completed</p>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="glass-card p-8 text-center"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(99,102,241,0.2)' }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)' }}>
          {loading ? <Loader2 size={28} className="text-primary-400 animate-spin" /> : <Download size={28} className="text-primary-400" />}
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Generate PDF Report</h3>
        <p className="text-sm text-slate-400 mb-6">
          Download a complete report of your machine learning pipeline including all metrics and visualizations.
        </p>
        <button onClick={handleGenerate} disabled={loading} className="btn-primary px-10 py-3 text-base">
          {loading
            ? <><Loader2 size={18} className="animate-spin" /> Generating Report...</>
            : <><Download size={18} /> Download PDF Report</>
          }
        </button>
        {generated && (
          <p className="text-green-400 text-sm mt-4 flex items-center justify-center gap-2">
            <CheckCircle2 size={16} /> Report downloaded successfully!
          </p>
        )}
      </div>
    </div>
  )
}
