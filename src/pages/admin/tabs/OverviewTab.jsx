import { useState, useEffect } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area,
} from 'recharts'

const API = 'http://localhost:5000/api'

const PLAN_BADGE = {
  starter:    'bg-blue-100 text-blue-700',
  pro:        'bg-amber-100 text-amber-700',
  enterprise: 'bg-purple-100 text-purple-700',
  free:       'bg-gray-100 text-gray-600',
}

// Build last-N-days labels and aggregate data from arrays
function buildDailyData(users, txs, days = 14) {
  const result = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
    const dateStr = d.toLocaleDateString('en-CA')
    const usersCount = users.filter(
      u => new Date(u.createdAt).toLocaleDateString('en-CA') === dateStr,
    ).length
    const revenue = txs
      .filter(t => new Date(t.createdAt).toLocaleDateString('en-CA') === dateStr)
      .reduce((s, t) => s + (t.amount || 0), 0)
    result.push({ date: label, Users: usersCount, Revenue: revenue })
  }
  return result
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.name === 'Revenue'
            ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p.value)
            : p.value}
        </p>
      ))}
    </div>
  )
}

// ── OverviewTab ───────────────────────────────────────────────────────────────
export default function OverviewTab({ stats, setActive, token }) {
  const todayStr = new Date().toLocaleDateString('en-CA')
  const [date, setDate] = useState(todayStr)
  const [allUsers, setAllUsers] = useState([])
  const [allTx, setAllTx] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      fetch(`${API}/admin/users`,        { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      fetch(`${API}/admin/transactions`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    ])
      .then(([ud, td]) => {
        setAllUsers(ud.users || [])
        setAllTx(td.transactions || [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  const toDateStr = (iso) => new Date(iso).toLocaleDateString('en-CA')

  const usersOnDate = allUsers.filter(u => toDateStr(u.createdAt) === date)
  const txOnDate    = allTx.filter(t => toDateStr(t.createdAt) === date)

  const fmtINR = (n) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

  const txRevOnDate = txOnDate.reduce((s, t) => s + (t.amount || 0), 0)

  const dailyData = buildDailyData(allUsers, allTx, 14)

  const statCards = [
    { label: 'Total Users',        value: stats?.totalUsers    ?? '—', icon: '👥', bg: 'bg-blue-50',    border: 'border-blue-200',    text: 'text-blue-700'   },
    { label: 'Customers',          value: stats?.customers     ?? '—', icon: '🧑‍💼', bg: 'bg-indigo-50',  border: 'border-indigo-200',  text: 'text-indigo-700'  },
    { label: 'Active Users',       value: stats?.activeUsers   ?? '—', icon: '✅', bg: 'bg-green-50',   border: 'border-green-200',   text: 'text-green-700'  },
    { label: 'Total Transactions', value: allTx.length,                icon: '💳', bg: 'bg-violet-50',  border: 'border-violet-200',  text: 'text-violet-700' },
    { label: 'Total Revenue',      value: fmtINR(allTx.reduce((s, t) => s + (t.amount || 0), 0)), icon: '💰', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700' },
  ]

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map(c => (
          <div key={c.label} className={`${c.bg} border ${c.border} rounded-2xl p-5 shadow-sm`}>
            <div className="text-2xl mb-3">{c.icon}</div>
            <p className={`text-2xl font-bold ${c.text} truncate`}>{c.value}</p>
            <p className="text-slate-500 text-xs mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      {/* ── Charts Row ──────────────────────────────────────────────────────── */}
      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Daily Signups – Line chart */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
            <p className="text-slate-700 font-semibold text-sm mb-1">New Signups — Last 14 Days</p>
            <p className="text-slate-400 text-xs mb-4">Daily user registrations</p>
            <ResponsiveContainer width="100%" height={210}>
              <LineChart data={dailyData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="Users"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#3b82f6' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Daily Revenue – Area chart */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
            <p className="text-slate-700 font-semibold text-sm mb-1">Revenue — Last 14 Days</p>
            <p className="text-slate-400 text-xs mb-4">Total payments collected per day</p>
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={dailyData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => v === 0 ? '0' : `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Revenue"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                  dot={{ r: 3, fill: '#10b981' }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Date Filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-pink-500 text-sm font-semibold">Filter by date:</span>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          max={todayStr}
          className="bg-white border border-slate-300 text-slate-800 text-sm rounded-xl px-4 py-2 focus:outline-none focus:border-blue-400 transition cursor-pointer"
        />
        {date !== todayStr && (
          <button
            onClick={() => setDate(todayStr)}
            className="text-xs px-3 py-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 font-semibold hover:bg-blue-100 transition cursor-pointer"
          >
            Reset to Today
          </button>
        )}
        <span className="text-pink-400 text-sm ml-auto font-semibold" >
          {date === todayStr
            ? 'Showing today'
            : `Showing ${new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`}
        </span>
      </div>

      {/* Date-filtered panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Users Joined */}
        <div className="bg-white border border-blue-300 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-red-100 flex items-center justify-between bg-blue-100">
            <div>
              <p className="text-slate-800 font-bold text-sm">Users Joined</p>
              <p className="text-pink-400 text-sm mt-0.5">
                {usersOnDate.length} user{usersOnDate.length !== 1 ? 's' : ''} on this date
              </p>
            </div>
            <span className="text-2xl">👥</span>
          </div>
          {loading ? (
            <div className="py-10 text-center text-slate-400 text-sm">Loading…</div>
          ) : usersOnDate.length === 0 ? (
            <div className="py-10 text-center text-red-400 text-sm">No users joined on this date</div>
          ) : (
            <div className="divide-y divide-slate-200 max-h-64 overflow-y-auto">
              {usersOnDate.map(u => (
                <div key={u.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-blue-700 text-sm font-medium truncate">{u.name}</p>
                    <p className="text-slate-500 text-xs truncate">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PLAN_BADGE[u.plan] || PLAN_BADGE.free}`}>
                      {u.plan || 'free'}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transactions */}
        <div className="bg-white border border-blue-300 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-100">
            <div>
              <p className="text-slate-800 font-bold text-md">Transactions</p>
              <p className="text-pink-400 text-sm mt-0.5">
                {txOnDate.length} payment{txOnDate.length !== 1 ? 's' : ''} · {fmtINR(txRevOnDate)}
              </p>
            </div>
            <span className="text-2xl">💳</span>
          </div>
          {loading ? (
            <div className="py-10 text-center text-slate-400 text-sm">Loading…</div>
          ) : txOnDate.length === 0 ? (
            <div className="py-10 text-center text-red-400 text-sm">No transactions on this date</div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {txOnDate.map(t => (
                <div key={t.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-blue-900 text-sm font-medium truncate">{t.user?.name || '—'}</p>
                    <p className="text-slate-400 text-xs truncate">{t.user?.email || ''}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      t.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                    }`}>
                      {t.status}
                    </span>
                    <span className="text-sm font-bold text-pink-700">{fmtINR(t.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-3">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { emoji: '👥', title: 'Manage Users',  desc: 'View, activate or delete users', tab: 'users'    },
            { emoji: '📊', title: 'View Projects', desc: 'Browse all project reports',     tab: 'projects' },
            { emoji: '💳', title: 'Pricing',       desc: 'Manage plan prices & credits',   tab: 'pricing'  },
          ].map(a => (
            <button
              key={a.title}
              onClick={() => setActive(a.tab)}
              className="flex items-center gap-4 bg-white border border-slate-200 rounded-2xl px-5 py-4 hover:bg-blue-50 hover:border-blue-300 shadow-sm transition text-left cursor-pointer group"
            >
              <span className="text-2xl">{a.emoji}</span>
              <div>
                <p className="text-slate-700 text-sm font-semibold group-hover:text-blue-600 transition">{a.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">{a.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
