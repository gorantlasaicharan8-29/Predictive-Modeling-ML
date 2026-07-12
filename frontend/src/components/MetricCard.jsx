import clsx from 'clsx'

export default function MetricCard({ label, value, icon: Icon, color = 'primary', subtitle, trend }) {
  const colors = {
    primary: 'from-primary-500/20 to-violet-500/20 border-primary-500/20',
    cyan:    'from-cyan-500/20 to-primary-500/20 border-cyan-500/20',
    green:   'from-green-500/20 to-cyan-500/20 border-green-500/20',
    red:     'from-red-500/20 to-orange-500/20 border-red-500/20',
    violet:  'from-violet-500/20 to-pink-500/20 border-violet-500/20',
    orange:  'from-orange-500/20 to-yellow-500/20 border-orange-500/20',
  }
  const iconColors = {
    primary: 'text-primary-400',
    cyan:    'text-cyan-400',
    green:   'text-green-400',
    red:     'text-red-400',
    violet:  'text-violet-400',
    orange:  'text-orange-400',
  }
  const iconBg = {
    primary: 'bg-primary-500/15',
    cyan:    'bg-cyan-500/15',
    green:   'bg-green-500/15',
    red:     'bg-red-500/15',
    violet:  'bg-violet-500/15',
    orange:  'bg-orange-500/15',
  }

  return (
    <div className={clsx(
      'relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1',
      'bg-gradient-to-br backdrop-blur-sm',
      colors[color]
    )}>
      {/* Background glow */}
      <div className={clsx('absolute -top-4 -right-4 w-24 h-24 rounded-full opacity-10 blur-2xl',
        color === 'primary' ? 'bg-primary-500' :
        color === 'cyan'    ? 'bg-cyan-500' :
        color === 'green'   ? 'bg-green-500' :
        color === 'red'     ? 'bg-red-500' :
        color === 'violet'  ? 'bg-violet-500' : 'bg-orange-500'
      )} />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">{label}</p>
          <p className="text-2xl font-bold text-white truncate">{value ?? '—'}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
          {trend !== undefined && (
            <p className={clsx('text-xs font-medium mt-1', trend >= 0 ? 'text-green-400' : 'text-red-400')}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </p>
          )}
        </div>
        {Icon && (
          <div className={clsx('flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center', iconBg[color])}>
            <Icon size={20} className={iconColors[color]} />
          </div>
        )}
      </div>
    </div>
  )
}
