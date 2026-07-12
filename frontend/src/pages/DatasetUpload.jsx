import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, CheckCircle2, AlertCircle, Database, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import { uploadDataset } from '../api/client'
import useAppStore from '../store/useAppStore'
import DataTable from '../components/DataTable'
import MetricCard from '../components/MetricCard'
import LoadingSpinner from '../components/LoadingSpinner'
import clsx from 'clsx'

export default function DatasetUpload() {
  const { setDataset, setPreprocessingLog } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    if (!file.name.endsWith('.csv')) {
      toast.error('Only CSV files are supported.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await uploadDataset(formData)
      const data = res.data
      setResult(data)
      setDataset(data.info, data.preview)
      setPreprocessingLog([])
      toast.success(`✅ "${file.name}" uploaded successfully!`)
    } catch (e) {
      setError(e.response?.data?.detail || 'Upload failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [setDataset, setPreprocessingLog])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
    disabled: loading
  })

  const info = result?.info

  return (
    <div className="page-wrapper">
      <div>
        <h1 className="section-title gradient-text">Dataset Upload</h1>
        <p className="section-subtitle">Upload a CSV file to begin your machine learning workflow</p>
      </div>

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={clsx(
          'relative overflow-hidden rounded-3xl p-16 text-center cursor-pointer transition-all duration-300',
          'border-2 border-dashed',
          isDragActive
            ? 'border-primary-400 bg-primary-500/10 scale-[1.02]'
            : 'border-white/15 hover:border-primary-500/50 hover:bg-white/3',
          loading && 'pointer-events-none opacity-60'
        )}
      >
        <input {...getInputProps()} />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-500/5 rounded-full blur-2xl" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-violet-500/5 rounded-full blur-2xl" />
        </div>
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className={clsx(
            'w-20 h-20 rounded-3xl flex items-center justify-center transition-all duration-300',
            isDragActive ? 'bg-primary-500/20 scale-110' : 'bg-white/5'
          )}
            style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
            <Upload size={32} className={isDragActive ? 'text-primary-400 animate-bounce' : 'text-slate-400'} />
          </div>
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-primary-500/20 border-t-primary-500 animate-spin" />
              <p className="text-slate-300">Processing your dataset...</p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-xl font-bold text-white mb-1">
                  {isDragActive ? 'Drop your CSV here!' : 'Drag & Drop your CSV file'}
                </p>
                <p className="text-slate-400 text-sm">or click to browse files</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge-primary">CSV files only</span>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)' }}>
                  Any size
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-semibold text-sm">Upload Failed</p>
            <p className="text-red-300/80 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Success */}
      {result && info && (
        <div className="space-y-6 animate-slide-up">
          {/* Success banner */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20">
            <CheckCircle2 size={18} className="text-green-400 flex-shrink-0" />
            <div>
              <p className="text-green-400 font-semibold text-sm">Dataset Uploaded Successfully</p>
              <p className="text-green-300/70 text-xs">{info.filename} is ready for analysis</p>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 stagger-children">
            <MetricCard label="Total Rows" value={info.shape?.rows?.toLocaleString()} icon={Database} color="primary" />
            <MetricCard label="Columns" value={info.shape?.columns} icon={FileText} color="cyan" />
            <MetricCard label="Missing Values" value={info.total_missing} icon={AlertCircle} color={info.total_missing > 0 ? 'red' : 'green'} />
            <MetricCard label="Duplicates" value={info.duplicates} icon={Info} color={info.duplicates > 0 ? 'orange' : 'green'} />
          </div>

          {/* Column info */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Data Types */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Database size={16} className="text-primary-400" /> Column Data Types
              </h3>
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {Object.entries(info.dtypes || {}).map(([col, dtype]) => (
                  <div key={col} className="flex items-center justify-between px-3 py-2 rounded-lg text-sm"
                    style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <span className="text-slate-300 truncate mr-2">{col}</span>
                    <span className={`badge flex-shrink-0 ${dtype.includes('int') || dtype.includes('float') ? 'badge-primary' : 'badge-warning'}`}>
                      {dtype}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Missing Values */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <AlertCircle size={16} className="text-orange-400" /> Missing Values Per Column
              </h3>
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {Object.entries(info.missing_values || {}).map(([col, count]) => (
                  <div key={col} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm"
                    style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <span className="text-slate-300 truncate flex-1">{col}</span>
                    <div className="flex items-center gap-2">
                      <div className="progress-bar w-20 hidden sm:block">
                        <div className="progress-bar-fill"
                          style={{
                            width: `${Math.min((count / info.shape.rows) * 100, 100)}%`,
                            background: count > 0 ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #22c55e, #06b6d4)'
                          }} />
                      </div>
                      <span className={count > 0 ? 'text-orange-400 font-medium' : 'text-green-400'}>
                        {count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="glass-card p-4 text-center">
              <p className="text-xs text-slate-400 mb-1">Memory Usage</p>
              <p className="text-lg font-bold text-white">{info.memory_kb} KB</p>
            </div>
            <div className="glass-card p-4 text-center">
              <p className="text-xs text-slate-400 mb-1">Numeric Columns</p>
              <p className="text-lg font-bold text-cyan-400">
                {Object.values(info.dtypes || {}).filter(d => d.includes('int') || d.includes('float')).length}
              </p>
            </div>
            <div className="glass-card p-4 text-center">
              <p className="text-xs text-slate-400 mb-1">Categorical Columns</p>
              <p className="text-lg font-bold text-violet-400">
                {Object.values(info.dtypes || {}).filter(d => !d.includes('int') && !d.includes('float')).length}
              </p>
            </div>
          </div>

          {/* Preview Table */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <FileText size={16} className="text-cyan-400" /> Dataset Preview (First 10 Rows)
            </h3>
            <DataTable columns={info.columns || []} rows={result.preview || []} />
          </div>
        </div>
      )}
    </div>
  )
}
