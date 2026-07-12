import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Upload, Sliders, BarChart2, Target, Scissors,
  Brain, BarChartHorizontal, GitCompare, Zap, Star, FileText,
  Info, ChevronLeft, ChevronRight, Bot
} from 'lucide-react'
import useAppStore from '../store/useAppStore'
import clsx from 'clsx'

const navItems = [
  { to: '/',               icon: LayoutDashboard,     label: 'Dashboard' },
  { to: '/upload',         icon: Upload,              label: 'Dataset Upload' },
  { to: '/preprocessing',  icon: Sliders,             label: 'Preprocessing' },
  { to: '/eda',            icon: BarChart2,           label: 'EDA' },
  { to: '/features',       icon: Target,              label: 'Feature Selection' },
  { to: '/split',          icon: Scissors,            label: 'Train-Test Split' },
  { to: '/training',       icon: Brain,               label: 'Model Training' },
  { to: '/evaluation',     icon: BarChartHorizontal,  label: 'Evaluation' },
  { to: '/comparison',     icon: GitCompare,          label: 'Model Comparison' },
  { to: '/prediction',     icon: Zap,                 label: 'Prediction' },
  { to: '/importance',     icon: Star,                label: 'Feature Importance' },
  { to: '/reports',        icon: FileText,            label: 'Reports' },
  { to: '/about',          icon: Info,                label: 'About' },
]

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useAppStore()

  return (
    <aside
      className={clsx(
        'fixed top-0 left-0 h-screen z-40 flex flex-col transition-all duration-300',
        sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
      )}
      style={{
        background: 'linear-gradient(180deg, #0d0d22 0%, #0a0a18 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center glow-primary"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
          <Bot size={18} className="text-white" />
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="text-sm font-bold text-white leading-tight">ML Platform</p>
            <p className="text-xs text-slate-500 truncate">Predictive Modeling</p>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx('nav-item group', isActive && 'active')
            }
            title={sidebarCollapsed ? label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!sidebarCollapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="p-3 border-t border-white/5">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl
            text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all duration-200 text-sm"
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : (
            <>
              <ChevronLeft size={16} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}
