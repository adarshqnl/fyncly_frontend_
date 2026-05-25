import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:5000/api'

const PLAN_META = {
  free:       { label: 'Free',       total: 1,  color: 'bg-gray-100 text-gray-600',    bar: 'bg-gray-400' },
  starter:    { label: 'Starter',    total: 5,  color: 'bg-blue-100 text-blue-700',    bar: 'bg-blue-500' },
  pro:        { label: 'Pro',        total: 10, color: 'bg-yellow-100 text-yellow-700', bar: 'bg-yellow-500' },
  enterprise: { label: 'Enterprise', total: 30, color: 'bg-purple-100 text-purple-700', bar: 'bg-purple-500' },
}

const nameToColor = (name = '') => {
  const colors = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6']
  let h = 0
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return colors[Math.abs(h) % colors.length]
}
const getInitials = (name = '') => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

function Avatar({ user, size = 48 }) {
  const [err, setErr] = useState(false)
  if (user?.picture && !err)
    return <img src={user.picture} alt={user.name} onError={() => setErr(true)}
      style={{ width: size, height: size }}
      className="rounded-full object-cover ring-2 ring-[#f5c518]" />
  return (
    <div style={{ width: size, height: size, background: nameToColor(user?.name) }}
      className="rounded-full flex items-center justify-center ring-2 ring-[#f5c518] text-white font-bold text-base select-none">
      {getInitials(user?.name)}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  const [activeTab, setActiveTab] = useState('overview')
  const [planData, setPlanData] = useState(null)
  const [reports, setReports] = useState([])
  const [reportsLoading, setReportsLoading] = useState(false)

  useEffect(() => {
    if (!token) return
    fetch(`${API}/user/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setPlanData(d))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (activeTab !== 'reports' || !token) return
    setReportsLoading(true)
    fetch(`${API}/reports`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setReports(d.reports || []))
      .catch(() => {})
      .finally(() => setReportsLoading(false))
  }, [activeTab])

  const deleteReport = async (id) => {
    if (!window.confirm('Delete this report? This cannot be undone.')) return
    await fetch(`${API}/reports/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    setReports(prev => prev.filter(r => r.id !== id))
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  if (!user) { navigate('/login'); return null }

  const plan = planData?.plan || user.plan || 'free'
  const credits = planData?.reportCredits ?? user.reportCredits ?? 1
  const used = planData?.reportsCreated ?? user.reportsCreated ?? 0
  const meta = PLAN_META[plan] || PLAN_META.free
  const usedPercent = Math.min(100, Math.round((used / meta.total) * 100))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">

        {/* Welcome header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar user={user} size={52} />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.name?.split(' ')[0]}!</h1>
              <p className="text-gray-500 text-sm mt-0.5">Here's your Fyncly dashboard</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-500 border border-gray-200 hover:border-red-200 hover:bg-red-50 px-4 py-2 rounded-full transition-all cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>

        {/* Plan + Credit Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-gray-900 font-bold text-base">Your Plan</p>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${meta.color}`}>
                    {meta.label}
                  </span>
                </div>
                <p className="text-gray-500 text-sm">
                  <span className="font-bold text-gray-900">{credits}</span> report{credits !== 1 ? 's' : ''} remaining
                  &nbsp;·&nbsp;
                  <span className="font-bold text-gray-900">{used}</span> created
                </p>
              </div>
            </div>
            {plan === 'free' ? (
              <button onClick={() => navigate('/upgrade')}
                className="flex items-center gap-2 bg-[#f5c518] text-black text-sm font-bold px-5 py-2.5 rounded-full hover:bg-yellow-400 transition cursor-pointer flex-shrink-0">
                ⚡ Upgrade Plan
              </button>
            ) : (
              <button onClick={() => navigate('/upgrade')}
                className="flex items-center gap-2 border border-gray-200 text-gray-600 text-sm font-semibold px-5 py-2.5 rounded-full hover:border-gray-300 hover:bg-gray-50 transition cursor-pointer flex-shrink-0">
                Manage Plan
              </button>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="flex justify-between text-xs text-pink-600 mb-1.5">
              <span>{used} of {meta.total} reports used</span>
              <span>{usedPercent}%</span>
            </div>
            <div className="h-2 bg-green-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-700 ${meta.bar}`}
                style={{ width: `${usedPercent}%` }} />
            </div>
            {credits === 0 && (
              <p className="text-xs text-red-500 mt-2 font-medium">
                ⚠️ No credits left.{' '}
                <button onClick={() => navigate('/upgrade')} className="underline cursor-pointer">Upgrade to create more reports.</button>
              </p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 w-fit">
          {['overview', 'reports'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize cursor-pointer
                ${activeTab === tab ? 'bg-[#111111] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}>
              {tab === 'overview' ? 'Overview' : 'Project Reports'}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Reports Created', value: used, icon: '📄', bg: 'bg-blue-50 border-blue-100' },
                { label: 'Credits Remaining', value: credits, icon: '🎟️', bg: 'bg-green-50 border-green-100' },
                { label: 'Current Plan', value: meta.label, icon: '⭐', bg: 'bg-yellow-50 border-yellow-100' },
              ].map(s => (
                <div key={s.label} className={`bg-white border ${s.bg} rounded-2xl p-6 border`}>
                  <div className="text-3xl mb-3">{s.icon}</div>
                  <p className="text-3xl font-bold text-gray-900">{s.value}</p>
                  <p className="text-gray-500 text-sm mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Banner */}
            <div className="bg-gradient-to-r from-[#3B6EE8]/10 via-blue-50 to-transparent border border-blue-100 rounded-2xl p-6 flex items-center justify-between gap-6">
              <div>
                <h2 className="text-gray-900 font-bold text-lg">
                  {credits > 0 ? 'Create a project report' : 'Upgrade to create more reports'}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {credits > 0
                    ? 'Generate bank-ready financial project reports in minutes.'
                    : 'You have used all your report credits. Upgrade your plan to continue.'}
                </p>
              </div>
              <button
                onClick={() => credits > 0 ? navigate('/createproject') : navigate('/upgrade')}
                className="flex-shrink-0 bg-[#f5c518] text-black font-bold text-sm px-5 py-2.5 rounded-full hover:bg-yellow-300 transition cursor-pointer"
              >
                {credits > 0 ? '+ New Report' : '⚡ Upgrade'}
              </button>
            </div>

            {/* Quick Status */}
            <div>
              <h3 className="text-gray-700 text-sm font-semibold mb-3">Quick Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button onClick={() => credits > 0 ? navigate('/createproject') : navigate('/upgrade')}
                  className="flex items-center gap-4 bg-white border border-gray-200 rounded-2xl px-5 py-4 hover:border-gray-300 hover:shadow-sm transition text-left cursor-pointer group">
                  <span className="text-2xl">📊</span>
                  <div>
                    <p className="text-gray-900 text-sm font-semibold group-hover:text-[#3B6EE8] transition">New Report</p>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {credits > 0 ? `${credits} credit${credits > 1 ? 's' : ''} remaining` : 'No credits — upgrade to continue'}
                    </p>
                  </div>
                </button>
                <button onClick={() => setActiveTab('reports')}
                  className="flex items-center gap-4 bg-white border border-gray-200 rounded-2xl px-5 py-4 hover:border-gray-300 hover:shadow-sm transition text-left cursor-pointer group">
                  <span className="text-2xl">📁</span>
                  <div>
                    <p className="text-gray-900 text-sm font-semibold group-hover:text-[#3B6EE8] transition">My Reports</p>
                    <p className="text-gray-500 text-xs mt-0.5">View all your project reports</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-gray-900 font-bold text-lg">My Project Reports</h2>
                <p className="text-gray-500 text-sm">{reports.length} report{reports.length !== 1 ? 's' : ''} found</p>
              </div>
              <button
                onClick={() => credits > 0 ? navigate('/createprojectreport') : navigate('/upgrade')}
                className="flex items-center gap-2 bg-[#f5c518] text-black text-sm font-bold px-4 py-2.5 rounded-full hover:bg-yellow-300 transition cursor-pointer">
                {credits > 0 ? '+ New Report' : '⚡ Upgrade'}
              </button>
            </div>

            {reportsLoading ? (
              <div className="py-16 text-center text-gray-400 text-sm">Loading reports…</div>
            ) : reports.length === 0 ? (
              <div className="border-2 border-dashed border-gray-200 rounded-2xl py-20 flex flex-col items-center gap-4 bg-white">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center text-3xl">📄</div>
                <div className="text-center">
                  <p className="text-gray-800 font-semibold">No reports yet</p>
                  <p className="text-gray-400 text-sm mt-1">Create your first financial project report to get started</p>
                </div>
                <button
                  onClick={() => credits > 0 ? navigate('/createprojectreport') : navigate('/upgrade')}
                  className="mt-1 bg-[#111111] text-white text-sm font-bold px-6 py-2.5 rounded-full hover:bg-gray-800 transition cursor-pointer">
                  {credits > 0 ? 'Create Report' : 'Upgrade Plan'}
                </button>
              </div>
            ) : (
              <ReportList reports={reports} onDelete={deleteReport} onNavigate={navigate} credits={credits} />
            )}
          </div>
        )}

      </div>
    </div>
  )
}

// ── ReportList: expandable report cards ───────────────────────────────────────
function ReportList({ reports, onDelete, onNavigate, credits }) {
  const [expanded, setExpanded] = useState(null)
  const toggle = (id) => setExpanded(e => e === id ? null : id)
  const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  const Row = ({ label, value }) => value ? (
    <div className="flex justify-between items-start gap-4 py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-400 font-medium uppercase tracking-wide flex-shrink-0">{label}</span>
      <span className="text-xs text-gray-700 font-semibold text-right">{value}</span>
    </div>
  ) : null

  return (
    <div className="space-y-3">
      {reports.map(r => (
        <div key={r.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-sm transition">
          {/* Header row */}
          <div className="px-5 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-xl flex-shrink-0">📊</div>
              <div className="min-w-0">
                <p className="text-gray-900 font-semibold text-sm truncate">{r.entityName}</p>
                <p className="text-gray-400 text-xs mt-0.5">
                  {r.industry && <span className="mr-2">{r.industry}</span>}
                  {fmt(r.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-50 text-green-600 border border-green-100">
                {r.status || 'submitted'}
              </span>
              {/* Edit button — only shown when user has credits */}
              {credits > 0 && (
                <button
                  onClick={() => {
                    // Store report data so the form can pre-fill
                    sessionStorage.setItem('editReport', JSON.stringify(r))
                    onNavigate('/createprojectreport')
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition cursor-pointer border border-blue-100"
                >
                  ✏️ Edit
                </button>
              )}
              <button onClick={() => toggle(r.id)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${expanded === r.id ? 'bg-[#111] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {expanded === r.id ? 'Hide' : 'View'}
              </button>
              <button onClick={() => onDelete(r.id)}
                className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-50 text-red-400 hover:bg-red-100 transition cursor-pointer border border-red-100">
                Delete
              </button>
            </div>
          </div>

          {/* Expanded details */}
          {expanded === r.id && (
            <div className="border-t border-gray-100 px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-5 bg-gray-50/60">
              {/* Business */}
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Business Details</p>
                <Row label="Entity"        value={r.entityName} />
                <Row label="Constitution"  value={r.constitution} />
                <Row label="PAN"           value={r.pan} />
                <Row label="Business Type" value={r.businessType} />
                <Row label="Loan Type"     value={r.loanType} />
                <Row label="Industry"      value={r.industry} />
                <Row label="Key Person"    value={r.keyPersonName} />
                <Row label="Address"       value={r.address} />
              </div>
              {/* Financial */}
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Financial Projections</p>
                <Row label="Sales Y1 (₹)"  value={r.salesY1} />
                <Row label="Growth Rate"   value={r.growthRate && `${r.growthRate}%`} />
                <Row label="Raw Material"  value={r.rawMaterial} />
                <Row label="Labour"        value={r.labor} />
                <Row label="Utility"       value={r.utility} />
                <Row label="Utilization"   value={r.utilization && `${r.utilization}%`} />
              </div>
              {/* Cost */}
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Project Cost</p>
                <Row label="Land (₹)"         value={r.landCost} />
                <Row label="Construction (₹)" value={r.construction} />
                <Row label="Machinery (₹)"    value={r.machinery} />
                <Row label="Auxiliary (₹)"    value={r.auxiliary} />
                <Row label="Installation (₹)" value={r.installation} />
                <Row label="Reg. Fees (₹)"    value={r.regFees} />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
