import React, { useState, useEffect } from 'react'
import { BarChart2, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { getEDAColumns, generateChart } from '../api/client'
import useAppStore from '../store/useAppStore'
import { PagePlaceholder } from '../components/LoadingSpinner'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, LineChart, Line, PieChart, Pie, Cell,
  Legend, AreaChart, Area
} from 'recharts'

const CHART_TYPES = [
  { id: 'histogram',    label: 'Histogram',    needsX: true,  numericX: true  },
  { id: 'bar',          label: 'Bar Chart',    needsX: true,  numericX: false },
  { id: 'scatter',      label: 'Scatter Plot', needsX: true,  needsY: true, numericX: true },
  { id: 'line',         label: 'Line Chart',   needsY: true,  numericY: true  },
  { id: 'pie',          label: 'Pie Chart',    needsX: true,  numericX: false },
  { id: 'box',          label: 'Box Plot',     needsX: true,  numericX: true  },
  { id: 'correlation',  label: 'Correlation Heatmap', auto: true },
  { id: 'distribution', label: 'Distribution', needsX: true,  numericX: true  },
  { id: 'count',        label: 'Count Plot',   needsX: true,  numericX: false },
]

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#a855f7', '#ec4899']

function CorrelationHeatmap({ data }) {
  if (!data) return null
  const { columns, matrix } = data
  const min = Math.min(...matrix.flat())
  const max = Math.max(...matrix.flat())
  
  const getColor = (val) => {
    const norm = (val - min) / (max - min)
    if (norm > 0.66) return `rgba(99,102,241,${0.3 + norm * 0.7})`
    if (norm > 0.33) return `rgba(139,92,246,${0.3 + norm * 0.5})`
    return `rgba(6,182,212,${0.2 + norm * 0.4})`
  }

  return (
    <div className="overflow-auto">
      <div className="inline-block min-w-full">
        <div className="grid" style={{ gridTemplateColumns: `120px repeat(${columns.length}, 1fr)` }}>
          <div />
          {columns.map(col => (
            <div key={col} className="p-2 text-xs text-slate-400 text-center truncate" style={{ maxWidth: 80 }}
              title={col}>{col.slice(0, 8)}</div>
          ))}
          {matrix.map((row, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <div className="p-2 text-xs text-slate-400 truncate self-center">{columns[i]}</div>
              {row.map((val, j) => (
                <div key={j} className="m-0.5 rounded flex items-center justify-center text-xs font-medium"
                  style={{ background: getColor(val), minHeight: 36, color: Math.abs(val) > 0.5 ? 'white' : '#94a3b8' }}>
                  {val.toFixed(2)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function BoxPlotViz({ data }) {
  if (!data) return null
  const { min, q1, median, q3, max, column } = data
  const range = max - min || 1
  const pct = v => ((v - min) / range * 100).toFixed(1) + '%'
  const w = v => (((v - min) / range) * 100).toFixed(1) + '%'

  return (
    <div className="px-8 py-6">
      <p className="text-xs text-slate-400 mb-4 text-center">{column}</p>
      <div className="relative h-16 flex items-center">
        <div className="absolute inset-x-0 h-0.5 bg-slate-600" />
        {/* Whisker left */}
        <div className="absolute h-4 border-l-2 border-slate-400" style={{ left: '0%' }} />
        <div className="absolute h-0.5 bg-slate-400" style={{ left: '0%', width: pct(q1) }} />
        {/* Box */}
        <div className="absolute h-8 rounded border-2 border-primary-400"
          style={{ left: pct(q1), width: `calc(${pct(q3)} - ${pct(q1)})`, background: 'rgba(99,102,241,0.2)' }}>
          <div className="absolute inset-y-0 border-l-2 border-cyan-400" style={{ left: `${((median - q1)/(q3-q1||1))*100}%` }} />
        </div>
        {/* Whisker right */}
        <div className="absolute h-0.5 bg-slate-400" style={{ left: pct(q3), width: `calc(100% - ${pct(q3)})` }} />
        <div className="absolute h-4 border-r-2 border-slate-400" style={{ right: '0%' }} />
      </div>
      <div className="flex justify-between text-xs text-slate-500 mt-3">
        <span>Min: {min.toFixed(2)}</span>
        <span>Q1: {q1.toFixed(2)}</span>
        <span className="text-cyan-400 font-semibold">Med: {median.toFixed(2)}</span>
        <span>Q3: {q3.toFixed(2)}</span>
        <span>Max: {max.toFixed(2)}</span>
      </div>
    </div>
  )
}

function ChartRenderer({ chartData }) {
  if (!chartData) return null
  const { type, data } = chartData

  const tooltipStyle = {
    contentStyle: {
      background: 'rgba(15,15,30,0.95)',
      border: '1px solid rgba(99,102,241,0.3)',
      borderRadius: 12,
      color: '#e2e8f0',
      fontSize: 12,
    }
  }

  if (type === 'histogram' || type === 'distribution') {
    const chartArr = data.x.map((x, i) => ({ x: +x.toFixed(2), y: data.y[i] }))
    return (
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartArr} {...tooltipStyle}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="x" tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <Tooltip {...tooltipStyle} />
          <Bar dataKey="y" name="Count" fill="url(#grad1)" radius={[4,4,0,0]} />
          <defs>
            <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.6} />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    )
  }

  if (type === 'bar' || type === 'count') {
    const chartArr = data.labels.map((l, i) => ({ name: String(l).slice(0, 15), value: data.values[i] }))
    return (
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartArr} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={100} />
          <Tooltip {...tooltipStyle} />
          <Bar dataKey="value" name="Count" fill="url(#grad2)" radius={[0,4,4,0]} />
          <defs>
            <linearGradient id="grad2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.8} />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    )
  }

  if (type === 'scatter') {
    const pts = data.x.map((x, i) => ({ x, y: data.y[i] }))
    return (
      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="x" name={data.x_col} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis dataKey="y" name={data.y_col} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <Tooltip {...tooltipStyle} cursor={{ strokeDasharray: '3 3' }} />
          <Scatter data={pts} fill="#6366f1" fillOpacity={0.7} />
        </ScatterChart>
      </ResponsiveContainer>
    )
  }

  if (type === 'line') {
    const pts = data.x.map((x, i) => ({ x, y: data.y[i] }))
    return (
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={pts}>
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="x" tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <Tooltip {...tooltipStyle} />
          <Area type="monotone" dataKey="y" name={data.column} stroke="#6366f1" fill="url(#areaGrad)" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  if (type === 'pie') {
    const pts = data.labels.map((l, i) => ({ name: String(l), value: data.values[i] }))
    return (
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie data={pts} cx="50%" cy="50%" outerRadius={120} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
            {pts.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip {...tooltipStyle} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    )
  }

  if (type === 'box') {
    return <BoxPlotViz data={data} />
  }

  if (type === 'correlation') {
    return <CorrelationHeatmap data={data} />
  }

  return <p className="text-slate-400 text-sm text-center py-8">Chart type not supported</p>
}

export default function EDA() {
  const { dataset } = useAppStore()
  const [columns, setColumns] = useState(null)
  const [selectedChart, setSelectedChart] = useState('histogram')
  const [xCol, setXCol] = useState('')
  const [yCol, setYCol] = useState('')
  const [chartData, setChartData] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (dataset) {
      getEDAColumns().then(r => {
        setColumns(r.data)
        setXCol(r.data.numeric_columns?.[0] || r.data.all_columns?.[0] || '')
        setYCol(r.data.numeric_columns?.[1] || r.data.all_columns?.[1] || '')
      }).catch(() => {})
    }
  }, [dataset])

  if (!dataset) return (
    <div className="page-wrapper">
      <PagePlaceholder icon={BarChart2} title="No Dataset Loaded" description="Upload a CSV dataset to start exploring data." />
    </div>
  )

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const payload = { chart_type: selectedChart, x_col: xCol || null, y_col: yCol || null }
      const res = await generateChart(payload)
      setChartData(res.data)
    } catch (e) {}
    finally { setLoading(false) }
  }

  const chartDef = CHART_TYPES.find(c => c.id === selectedChart)

  return (
    <div className="page-wrapper">
      <div>
        <h1 className="section-title gradient-text">Exploratory Data Analysis</h1>
        <p className="section-subtitle">Visualize your dataset with interactive charts</p>
      </div>

      {/* Controls */}
      <div className="glass-card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Chart type */}
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Chart Type</label>
            <select className="select-field" value={selectedChart} onChange={e => { setSelectedChart(e.target.value); setChartData(null) }}>
              {CHART_TYPES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>

          {/* X Column */}
          {chartDef?.needsX && (
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">X-Axis Column</label>
              <select className="select-field" value={xCol} onChange={e => setXCol(e.target.value)}>
                {(chartDef.numericX ? (columns?.numeric_columns || []) : (columns?.all_columns || [])).map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {/* Y Column */}
          {chartDef?.needsY && (
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Y-Axis Column</label>
              <select className="select-field" value={yCol} onChange={e => setYCol(e.target.value)}>
                {columns?.numeric_columns?.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          )}

          {chartDef?.auto && (
            <div className="flex items-end">
              <p className="text-xs text-slate-500">Auto-generated from all numeric columns</p>
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button onClick={handleGenerate} disabled={loading} className="btn-primary">
            {loading
              ? <><span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Generating...</>
              : <><BarChart2 size={16} /> Generate Chart</>
            }
          </button>
        </div>
      </div>

      {/* Chart Display */}
      {chartData && (
        <div className="glass-card p-6 animate-slide-up">
          <h3 className="text-sm font-bold text-white mb-4">
            {CHART_TYPES.find(c => c.id === chartData.type)?.label}
            {chartData.data?.column && ` — ${chartData.data.column}`}
            {chartData.data?.x_col && ` — ${chartData.data.x_col} vs ${chartData.data.y_col}`}
          </h3>
          <ChartRenderer chartData={chartData} />
        </div>
      )}

      {/* Quick Chart Gallery */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-bold text-white mb-4">Quick Charts</h3>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {CHART_TYPES.map(c => (
            <button
              key={c.id}
              onClick={() => { setSelectedChart(c.id); setChartData(null) }}
              className="py-3 px-2 rounded-xl text-xs font-medium text-center transition-all duration-200"
              style={{
                background: selectedChart === c.id ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${selectedChart === c.id ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}`,
                color: selectedChart === c.id ? '#a5b4fc' : '#94a3b8'
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
