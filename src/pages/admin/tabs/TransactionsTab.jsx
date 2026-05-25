import { useState } from 'react'
import AdminAvatar from '../components/AdminAvatar'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'

const API = 'http://localhost:5000/api'

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

const fmtINR = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

const PLAN_META = {
  starter:    { label: 'Starter',    color: 'bg-blue-500/15 text-blue-400',   chartColor: '#3b82f6' },
  pro:        { label: 'Pro',        color: 'bg-yellow-500/15 text-yellow-400', chartColor: '#f59e0b' },
  enterprise: { label: 'Enterprise', color: 'bg-purple-500/15 text-purple-400', chartColor: '#8b5cf6' },
}

// Build last-N-days revenue series
function buildRevenueData(transactions, days = 14) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (days - 1 - i))
    const label   = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
    const dateStr = d.toLocaleDateString('en-CA')
    const Revenue = transactions
      .filter(t => new Date(t.createdAt).toLocaleDateString('en-CA') === dateStr)
      .reduce((s, t) => s + (t.amount || 0), 0)
    return { date: label, Revenue }
  })
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-2.5 text-sm">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.stroke || p.fill }} className="font-medium">
          {p.name}: {fmtINR(p.value)}
        </p>
      ))}
    </div>
  )
}

// ── TransactionsTab ───────────────────────────────────────────────────────────
export default function TransactionsTab({ transactions, total, loading }) {
  const [search, setSearch]         = useState('')
  const [filterPlan, setFilterPlan] = useState('all')
  const [filterYear, setFilterYear] = useState('all')
  const todayStr = new Date().toLocaleDateString('en-CA')
  const [filterDate, setFilterDate] = useState('')

  const availableYears = [
    ...new Set(transactions.map(t => new Date(t.createdAt).getFullYear())),
  ].sort((a, b) => b - a)

  const filtered = transactions.filter(t => {
    const matchPlan   = filterPlan === 'all' || t.plan === filterPlan
    const matchYear   = filterYear === 'all' || new Date(t.createdAt).getFullYear().toString() === filterYear
    const matchDate   = !filterDate || new Date(t.createdAt).toLocaleDateString('en-CA') === filterDate
    const q           = search.toLowerCase()
    const matchSearch =
      !q ||
      t.user?.name?.toLowerCase().includes(q) ||
      t.user?.email?.toLowerCase().includes(q) ||
      t.paymentId?.toLowerCase().includes(q) ||
      t.orderId?.toLowerCase().includes(q)
    return matchPlan && matchYear && matchDate && matchSearch
  })

  // Revenue for selected date (defaults to today)
  const revenueDate = filterDate || todayStr
  const dateRevenue = transactions
    .filter(t => new Date(t.createdAt).toLocaleDateString('en-CA') === revenueDate)
    .reduce((s, t) => s + t.amount, 0)
  const revenueDateLabel = revenueDate === todayStr
    ? "Today's Revenue"
    : `${new Date(revenueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} Revenue`

  // ── Chart data ─────────────────────────────────────────────────────────────
  const revenueData = buildRevenueData(transactions, 14)

  const planRevenue = transactions.reduce((acc, t) => {
    const p = t.plan || 'other'
    acc[p] = (acc[p] || 0) + (t.amount || 0)
    return acc
  }, {})
  const pieData = Object.entries(planRevenue)
    .map(([plan, value]) => ({
      name:  PLAN_META[plan]?.label || plan,
      value,
      fill:  PLAN_META[plan]?.chartColor || '#94a3b8',
    }))
    .filter(d => d.value > 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-slate-800 font-semibold">All Transactions</h2>
          <p className="text-green-500 text-sm">{transactions.length} payment{transactions.length !== 1 ? 's' : ''} recorded</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Plan filter */}
          <select
            value={filterPlan}
            onChange={e => setFilterPlan(e.target.value)}
            className="bg-slate-100 border border-slate-300 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-400 appearance-none cursor-pointer"
          >
            <option value="all">All Plans</option>
            <option value="starter">Starter</option>
            <option value="pro">Pro</option>
            <option value="enterprise">Enterprise</option>
          </select>
          {/* Year filter */}
          <select
            value={filterYear}
            onChange={e => setFilterYear(e.target.value)}
            className="bg-slate-100 border border-slate-300 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-400 appearance-none cursor-pointer"
          >
            <option value="all">All Years</option>
            {availableYears.map(y => <option key={y} value={String(y)}>{y}</option>)}
          </select>
          {/* Search */}
          <div className="relative">
            <svg className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search user, payment ID…"
              className="bg-slate-100 border border-slate-300 text-slate-800 text-sm rounded-xl pl-9 pr-4 py-2.5 w-60 focus:outline-none focus:border-blue-400 placeholder-slate-400 transition"
            />
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue',  value: fmtINR(total),           icon: '💰', color: 'from-green-500/20 to-green-900/10',  border: 'border-green-500/20'  },
          { label: revenueDateLabel, value: fmtINR(dateRevenue),      icon: '📅', color: 'from-blue-500/20 to-blue-900/10',   border: 'border-blue-500/20'   },
          { label: 'Total Payments', value: transactions.length,      icon: '📄', color: 'from-purple-500/20 to-purple-900/10', border: 'border-purple-500/20' },
          { label: 'Shown',          value: filtered.length,          icon: '📊', color: 'from-yellow-500/20 to-yellow-900/10', border: 'border-yellow-500/20' },
        ].map(c => (
          <div key={c.label} className={`bg-gradient-to-br ${c.color} border ${c.border} rounded-2xl p-4`}>
            <div className="text-xl mb-2">{c.icon}</div>
            <p className="text-2xl font-bold text-slate-900">{c.value}</p>
            <p className="text-slate-500 text-xs mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      {/* ── Charts Row ──────────────────────────────────────────────────────── */}
      {!loading && transactions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Revenue trend – Area chart */}
          <div className="bg-white border border-pink-200 rounded-2xl shadow-sm p-5">
            <p className="text-slate-700 font-semibold text-sm mb-1">Revenue — Last 14 Days</p>
            <p className="text-slate-400 text-xs mb-4">Daily payment totals collected</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="txRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={v => v === 0 ? '0' : `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Revenue"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#txRevGrad)"
                  dot={{ r: 3, fill: '#6366f1' }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue by plan – Pie chart */}
          <div className="bg-white border border-pink-200 rounded-2xl shadow-sm p-5">
            <p className="text-slate-700 font-semibold text-sm mb-1">Revenue by Plan</p>
            <p className="text-slate-400 text-xs mb-2">Share of total revenue per subscription tier</p>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [fmtINR(value), 'Revenue']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={v => <span className="text-slate-600 text-xs">{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Date Filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-pink-500 text-sm font-semibold">Filter by date:</span>
        <input
          type="date"
          value={filterDate}
          onChange={e => setFilterDate(e.target.value)}
          max={todayStr}
          className="bg-white border border-slate-300 text-slate-800 text-sm rounded-xl px-4 py-2 focus:outline-none focus:border-blue-400 transition cursor-pointer"
        />
        {filterDate && (
          <button
            onClick={() => setFilterDate('')}
            className="text-xs px-3 py-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 font-semibold hover:bg-blue-100 transition cursor-pointer"
          >
            Show All Dates
          </button>
        )}
        <span className="text-pink-600 text-sm ml-auto">
          {!filterDate
            ? `Showing all ${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}`
            : filterDate === todayStr
              ? `Today · ${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}`
              : `${new Date(filterDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · ${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-500">Loading transactions…</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-3xl">💳</div>
            <div className="text-center">
              <p className="text-red-500 font-semibold">No transactions found</p>
              <p className="text-gray-500 text-sm mt-1">Razorpay payments will appear here once customers upgrade</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Customer', 'Plan', 'Amount', 'Status', 'Payment ID', 'Order ID', 'Date'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-900 uppercase tracking-wider whitespace-nowrap bg-blue-100">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50 transition group">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <AdminAvatar name={t.user?.name} size={32} />
                        <div>
                          <p className="text-slate-800 text-sm font-medium leading-tight">{t.user?.name || '—'}</p>
                          <p className="text-gray-500 text-xs mt-0.5">{t.user?.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${PLAN_META[t.plan]?.color || 'bg-gray-500/15 text-gray-400'}`}>
                        {PLAN_META[t.plan]?.label || t.plan}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-pink-700 font-bold text-sm">{fmtINR(t.amount)}</span>
                      <p className="text-gray-600 text-xs mt-0.5">{t.creditsGranted} credits</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        t.status === 'success'  ? 'bg-green-500/15 text-green-400'  :
                        t.status === 'refunded' ? 'bg-orange-500/15 text-orange-400' :
                                                  'bg-red-500/15 text-red-400'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs text-gray-400 group-hover:text-gray-300 transition" title={t.paymentId}>
                        {t.paymentId ? `${t.paymentId.slice(0, 16)}…` : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs text-gray-500" title={t.orderId}>
                        {t.orderId ? `${t.orderId.slice(0, 14)}…` : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-400 text-sm whitespace-nowrap">{fmt(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
