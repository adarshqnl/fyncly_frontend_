import { useState } from 'react'
import AdminAvatar from '../components/AdminAvatar'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from 'recharts'

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

const PLAN_COLORS = {
  free:       '#94a3b8',
  starter:    '#3b82f6',
  pro:        '#f59e0b',
  enterprise: '#8b5cf6',
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-2.5 text-sm">
      <p className="font-semibold text-slate-700">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.fill || p.color }} className="font-medium">
          {p.name}: <span className="text-slate-800">{p.value}</span>
        </p>
      ))}
    </div>
  )
}

// ── UsersTab ──────────────────────────────────────────────────────────────────
export default function UsersTab({ users, loading, search, setSearch, onToggle, onDelete, onView }) {
  const [confirmUser, setConfirmUser] = useState(null)

  const handleDeleteClick = (user) => setConfirmUser(user)
  const handleConfirmDelete = () => {
    if (confirmUser) { onDelete(confirmUser.id); setConfirmUser(null) }
  }

  // ── Chart data ─────────────────────────────────────────────────────────────
  const planCounts = users.reduce((acc, u) => {
    const p = u.plan || 'free'
    acc[p] = (acc[p] || 0) + 1
    return acc
  }, {})

  const barData = Object.entries(planCounts).map(([plan, count]) => ({
    plan: plan.charAt(0).toUpperCase() + plan.slice(1),
    Users: count,
    fill: PLAN_COLORS[plan] || '#94a3b8',
  }))

  const activeCount   = users.filter(u => u.isActive).length
  const inactiveCount = users.length - activeCount
  const pieData = [
    { name: 'Active',   value: activeCount,   fill: '#22c55e' },
    { name: 'Inactive', value: inactiveCount, fill: '#ef4444' },
  ].filter(d => d.value > 0)

  return (
    <div className="space-y-5">

      {/* ── Charts ──────────────────────────────────────────────────────────── */}
      {!loading && users.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Plan distribution – Bar chart */}
          <div className="bg-white border border-pink-200 rounded-2xl shadow-sm p-5">
            <p className="text-slate-700 font-semibold text-sm mb-1">Users by Plan</p>
            <p className="text-slate-400 text-xs mb-4">Distribution across subscription tiers</p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={barData} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="plan" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="Users" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {barData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Active vs Inactive – Pie chart */}
          <div className="bg-white border border-pink-200 rounded-2xl shadow-sm p-5">
            <p className="text-slate-700 font-semibold text-sm mb-1">Active vs Inactive</p>
            <p className="text-slate-400 text-xs mb-2">Account status breakdown</p>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [value, name]}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span className="text-slate-600 text-xs">{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div>
          <h2 className="text-slate-800 font-semibold">All Users</h2>
          <p className="text-pink-500 text-sm">{users.length} user{users.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="relative">
          <svg className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search users..."
            className="bg-slate-100 border border-slate-300 text-slate-800 text-sm rounded-xl pl-9 pr-4 py-2.5 w-64 focus:outline-none focus:border-blue-400 placeholder-slate-400 transition"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-500">Loading users…</div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center text-gray-500">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-green-100">
                  {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-black uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <AdminAvatar name={u.name} size={34} />
                        <div>
                          <p className="text-slate-800 text-sm font-medium">{u.name}</p>
                          <p className="text-gray-500 text-xs">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full
                        ${u.role === 'super_admin'
                          ? 'bg-purple-600 text-white'
                          : u.role === 'admin'
                            ? 'bg-red-600 text-white'
                            : 'bg-slate-200 text-slate-700'}`}>
                        {u.role === 'super_admin' ? 'Super Admin' : u.role === 'admin' ? 'Admin' : 'Customer'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full
                        ${u.isActive ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-500 text-sm">{fmt(u.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onView(u.id)}
                          className="text-xs px-3 py-1.5 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-200 transition cursor-pointer whitespace-nowrap"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => onToggle(u.id)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition cursor-pointer
                            ${u.isActive ? 'bg-orange-500/15 text-orange-400 hover:bg-orange-500/25' : 'bg-green-500/15 text-green-400 hover:bg-green-500/25'}`}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleDeleteClick(u)}
                          className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-500/15 text-red-400 hover:bg-red-500/25 transition cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Double-Confirmation Delete Modal */}
      {confirmUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setConfirmUser(null)}>
          <div className="bg-white rounded-2xl shadow-2xl p-7 w-full max-w-sm mx-4" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center mb-4 text-2xl">🗑️</div>
            <h3 className="text-[18px] font-bold text-slate-900 mb-1">Delete User?</h3>
            <p className="text-[13px] text-slate-500 mb-1">You are about to permanently delete:</p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-5">
              <p className="text-slate-800 font-semibold text-sm">{confirmUser.name}</p>
              <p className="text-slate-400 text-xs mt-0.5">{confirmUser.email}</p>
            </div>
            <p className="text-[12px] text-red-500 font-semibold mb-5">
              ⚠️ This action cannot be undone. All data for this user will be permanently removed.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={handleConfirmDelete}
                className="w-full h-11 rounded-xl bg-red-600 text-white text-[14px] font-bold hover:bg-red-700 transition cursor-pointer"
              >
                Yes, Delete User
              </button>
              <button
                onClick={() => setConfirmUser(null)}
                className="w-full h-11 rounded-xl bg-slate-100 text-slate-600 text-[14px] font-medium hover:bg-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
