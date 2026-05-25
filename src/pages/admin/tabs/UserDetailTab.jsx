import { useState, useEffect } from 'react'
import AdminAvatar from '../components/AdminAvatar'
import AdminPdfDownloader from '../components/AdminPdfDownloader'

const API = 'http://localhost:5000/api'
const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

const PLANS = ['free', 'starter', 'pro', 'enterprise']
const PLAN_META = {
  free:       { label: 'Free',       icon: '🆓', credits: 1,  color: 'bg-gray-100 text-gray-600 border-gray-200',      badge: 'bg-gray-100 text-gray-600',      grad: 'from-gray-50 to-gray-100',     ring: 'border-gray-300'   },
  starter:    { label: 'Starter',    icon: '🚀', credits: 5,  color: 'bg-blue-100 text-blue-700 border-blue-200',       badge: 'bg-blue-100 text-blue-700',      grad: 'from-blue-50 to-blue-100',     ring: 'border-blue-400'   },
  pro:        { label: 'Pro',        icon: '⚡', credits: 10, color: 'bg-amber-100 text-amber-700 border-amber-200',    badge: 'bg-amber-100 text-amber-700',    grad: 'from-amber-50 to-amber-100',   ring: 'border-amber-400'  },
  enterprise: { label: 'Enterprise', icon: '🏢', credits: 30, color: 'bg-purple-100 text-purple-700 border-purple-200', badge: 'bg-purple-100 text-purple-700',  grad: 'from-purple-50 to-purple-100', ring: 'border-purple-400' },
}

// ── ReportDetailList (nested inside UserDetailTab) ────────────────────────────
function ReportDetailList({ reports = [], token, onDelete }) {
  const [expanded, setExpanded] = useState(null)
  const toggle = (id) => setExpanded(e => e === id ? null : id)

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete report "${name}"? This cannot be undone.`)) return
    await fetch(`${API}/admin/projects/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${token}` },
    })
    if (expanded === id) setExpanded(null)
    onDelete(id)
  }

  const F = ({ label, value }) => value ? (
    <div className="flex justify-between items-start gap-3 py-1.5 border-b border-slate-100 last:border-0">
      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wide flex-shrink-0">{label}</span>
      <span className="text-xs text-slate-700 font-medium text-right">{value}</span>
    </div>
  ) : null

  if (reports.length === 0) return (
    <div className="border border-dashed border-slate-200 rounded-2xl py-16 text-center">
      <p className="text-slate-700 font-semibold">No reports</p>
      <p className="text-slate-400 text-sm mt-1">This user hasn't created any reports yet</p>
    </div>
  )

  return (
    <div className="space-y-3">
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
        {reports.length} report{reports.length !== 1 ? 's' : ''}
      </p>
      {reports.map(r => (
        <div key={r.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-base flex-shrink-0">📋</div>
              <div className="min-w-0">
                <p className="text-slate-800 font-semibold text-sm truncate">{r.entityName || '—'}</p>
                <p className="text-slate-400 text-xs mt-0.5">{fmt(r.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">
                {r.status || 'submitted'}
              </span>
              <button onClick={() => toggle(r.id)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${expanded === r.id ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}>
                {expanded === r.id ? 'Close' : 'View'}
              </button>
              <AdminPdfDownloader report={r} />
              <button onClick={() => handleDelete(r.id, r.entityName)}
                className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-50 text-red-500 hover:bg-red-100 border border-red-100 transition cursor-pointer">
                Delete
              </button>
            </div>
          </div>
          {expanded === r.id && (
            <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Business</p>
                <F label="Entity"        value={r.entityName} />
                <F label="Constitution"  value={r.constitution} />
                <F label="PAN"           value={r.pan} />
                <F label="Business Type" value={r.businessType} />
                <F label="Loan Type"     value={r.loanType} />

                <F label="Key Person"    value={r.keyPersonName} />
                <F label="Address"       value={r.address} />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Financials</p>
                <F label="Sales Y1 (₹)"  value={r.salesY1} />
                <F label="Growth Rate"   value={r.growthRate && `${r.growthRate}%`} />
                <F label="Raw Material"  value={r.rawMaterial} />
                <F label="Labour"        value={r.labor} />
                <F label="Utility"       value={r.utility} />
                <F label="Utilization"   value={r.utilization && `${r.utilization}%`} />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Project Cost</p>
                <F label="Land (₹)"         value={r.landCost} />
                <F label="Construction (₹)" value={r.construction} />
                <F label="Machinery (₹)"    value={r.machinery} />
                <F label="Auxiliary (₹)"    value={r.auxiliary} />
                <F label="Installation (₹)" value={r.installation} />
                <F label="Reg. Fees (₹)"    value={r.regFees} />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── UserDetailTab ─────────────────────────────────────────────────────────────
export default function UserDetailTab({ userId, token, onBack }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('profile')
  const [editPlan, setEditPlan] = useState('free')
  const [editCredits, setEditCredits] = useState(1)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  useEffect(() => {
    setLoading(true)
    fetch(`${API}/admin/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setData(d)
        setEditPlan(d.user?.plan || 'free')
        setEditCredits(d.user?.reportCredits ?? 1)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [userId, token])

  const savePlan = async () => {
    setSaving(true); setSaveMsg('')
    try {
      const res = await fetch(`${API}/admin/users/${userId}/plan`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: editPlan, reportCredits: Number(editCredits) }),
      })
      const d = await res.json()
      setData(prev => ({ ...prev, user: d.user }))
      setSaveMsg('✅ Saved successfully!')
    } catch { setSaveMsg('❌ Save failed') }
    finally { setSaving(false); setTimeout(() => setSaveMsg(''), 3000) }
  }

  if (loading) return <div className="py-20 text-center text-gray-500">Loading user details…</div>
  if (!data?.user) return <div className="py-20 text-center text-gray-500">User not found</div>

  const { user, reports = [], messages = [], transactions = [] } = data
  const planMeta = PLAN_META[user.plan] || PLAN_META.free

  const InfoRow = ({ label, value, badgeColor }) => (
    <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex justify-between items-center gap-4">
      <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{label}</span>
      {badgeColor ? (
        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${badgeColor}`}>{value}</span>
      ) : (
        <span className="text-slate-800 text-sm font-medium text-right">{value || '—'}</span>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 flex-wrap">
        <button onClick={onBack} className="flex items-center gap-2 text-pink-500 hover:text-slate-800 text-md transition cursor-pointer">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Users
        </button>
        <div className="flex items-center gap-3 ml-2">
          <AdminAvatar name={user.name} size={44} />
          <div>
            <p className="text-slate-800 font-semibold">{user.name}</p>
            <p className="text-gray-500 text-xs">{user.email}</p>
          </div>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ml-2 ${user.isActive ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
            {user.isActive ? 'Active' : 'Inactive'}
          </span>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${planMeta.color}`}>{planMeta.label}</span>
        </div>
      </div>

      {/* Mini tabs */}
      <div className="flex gap-1 bg-blue-100 border border-slate-200 rounded-xl p-1 w-fit flex-wrap">
        {[
          { id: 'profile',  label: 'Profile' },
          { id: 'payment',  label: 'Plan & Payment' },
          { id: 'reports',       label: `Reports (${reports.length})` },
          { id: 'messages',      label: `Messages (${messages.length})` },
          { id: 'transactions',  label: `Transactions (${transactions.length})` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer
              ${tab === t.id ? 'bg-blue-600 text-white' : 'text-slate-800 hover:text-slate-800'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Profile */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoRow label="Full Name"       value={user.name} />
          <InfoRow label="Email"           value={user.email} />
          <InfoRow label="Phone"           value={user.phone} />
          <InfoRow label="Role"            value={user.role} />
          <InfoRow label="Status"          value={user.isActive ? 'Active' : 'Inactive'} />
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex justify-between items-center gap-4">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Current Plan</span>
            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${planMeta.color}`}>{planMeta.icon} {planMeta.label}</span>
          </div>
          <InfoRow label="Credits Left"    value={user.reportCredits} />
          <InfoRow label="Reports Created" value={user.reportsCreated} />
          <InfoRow label="Joined"          value={fmt(user.createdAt)} />
          {user.planPurchasedAt && <InfoRow label="Plan Purchased" value={fmt(user.planPurchasedAt)} />}
        </div>
      )}

      {/* Plan & Payment */}
      {tab === 'payment' && (
        <div className="bg-white border border-pink-500 rounded-2xl p-6 space-y-5 max-w-lg">
          <div className={`bg-gradient-to-br ${planMeta.grad} border-2 ${planMeta.ring} rounded-2xl p-5 flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              <div className="text-3xl">{planMeta.icon}</div>
              <div>
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Current Plan</p>
                <p className="text-slate-900 font-black text-xl leading-tight">{planMeta.label}</p>
                <p className="text-slate-500 text-xs mt-0.5">{user.reportCredits ?? planMeta.credits} credits remaining · {user.reportsCreated ?? 0} created</p>
              </div>
            </div>
            <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${planMeta.color}`}>
              {user.isActive ? '● Active' : '● Inactive'}
            </span>
          </div>
          <div>
            <label className="block text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Change Plan</label>
            <select value={editPlan} onChange={e => { setEditPlan(e.target.value); setEditCredits(PLAN_META[e.target.value]?.credits ?? 1) }}
              className="w-full bg-slate-100 border border-slate-300 text-black text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-400 appearance-none cursor-pointer">
              {PLANS.map(p => <option key={p} value={p} className="bg-white">{PLAN_META[p].label} ({PLAN_META[p].credits} credits)</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Report Credits</label>
            <input type="number" min={0} max={999} value={editCredits} onChange={e => setEditCredits(e.target.value)}
              className="w-full bg-slate-100 border border-slate-300 text-black text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-400" />
          </div>
          <div className="flex items-center gap-4">
            <button onClick={savePlan} disabled={saving}
              className="h-10 px-6 rounded-full bg-blue-600 text-white text-sm font-bold hover:brightness-95 transition cursor-pointer disabled:opacity-60">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
            {saveMsg && <p className="text-sm font-medium text-green-600">{saveMsg}</p>}
          </div>
        </div>
      )}

      {/* Reports */}
      {tab === 'reports' && (
        <ReportDetailList reports={reports} token={token}
          onDelete={id => setData(d => ({ ...d, reports: d.reports.filter(r => r.id !== id) }))} />
      )}

      {/* Messages */}
      {tab === 'messages' && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-2xl py-16 text-center">
              <p className="text-slate-800 font-semibold">No messages</p>
              <p className="text-gray-500 text-sm mt-1">No contact form submissions from this user</p>
            </div>
          ) : messages.map(m => (
            <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              {/* Header row */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  m.status === 'unread'  ? 'bg-blue-500/15 text-blue-500' :
                  m.status === 'replied' ? 'bg-green-500/15 text-green-600' :
                  'bg-gray-500/15 text-gray-500'
                }`}>{m.status}</span>
                <span className="text-gray-400 text-xs">{fmt(m.createdAt)}</span>
                {m.service && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-600 ml-auto">
                    {m.service}
                  </span>
                )}
              </div>

              {/* Message body */}
              <p className="text-slate-700 text-sm leading-relaxed">{m.message}</p>

              {/* Action buttons */}
              <div className="flex gap-2 pt-1 border-t border-slate-100 flex-wrap">
                <button
                  onClick={async () => {
                    await fetch(`${API}/contact/${m.id}`, {
                      method: 'PATCH',
                      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                      body: JSON.stringify({ status: 'read' }),
                    });
                    setData(d => ({ ...d, messages: d.messages.map(x => x.id === m.id ? { ...x, status: 'read' } : x) }));
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 transition cursor-pointer"
                >
                  Mark Read
                </button>
                <button
                  onClick={async () => {
                    await fetch(`${API}/contact/${m.id}`, {
                      method: 'PATCH',
                      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                      body: JSON.stringify({ status: 'replied' }),
                    });
                    setData(d => ({ ...d, messages: d.messages.map(x => x.id === m.id ? { ...x, status: 'replied' } : x) }));
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium bg-green-50 text-green-600 hover:bg-green-100 border border-green-100 transition cursor-pointer"
                >
                  Mark Replied
                </button>
                <button
                  onClick={async () => {
                    if (!window.confirm('Delete this message?')) return;
                    await fetch(`${API}/contact/${m.id}`, {
                      method: 'DELETE',
                      headers: { Authorization: `Bearer ${token}` },
                    });
                    setData(d => ({ ...d, messages: d.messages.filter(x => x.id !== m.id) }));
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-50 text-red-500 hover:bg-red-100 border border-red-100 transition cursor-pointer ml-auto"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Transactions */}
      {tab === 'transactions' && (
        <div className="space-y-3">
          {transactions.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-2xl py-16 text-center">
              <p className="text-slate-800 font-semibold">No transactions</p>
              <p className="text-gray-500 text-sm mt-1">This user hasn't made any payments yet</p>
            </div>
          ) : transactions.map(tx => {
            const PLAN_TX = { free: 'bg-gray-100 text-gray-600', starter: 'bg-blue-100 text-blue-700', pro: 'bg-amber-100 text-amber-700', enterprise: 'bg-purple-100 text-purple-700' }
            const planColor = PLAN_TX[tx.plan] || PLAN_TX.free
            const dtFmt = new Date(tx.createdAt).toLocaleString('en-IN', {
              day: '2-digit', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit', hour12: true
            })
            return (
              <div key={tx.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-xl flex-shrink-0">💳</div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${planColor}`}>
                      {tx.plan?.toUpperCase()}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tx.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                      {tx.status}
                    </span>
                    {tx.method && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 capitalize">
                        {tx.method}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-400 mt-1">
                    {tx.paymentId && <span>Pay ID: <span className="font-mono text-slate-600">{tx.paymentId}</span></span>}
                    {tx.orderId  && <span>Order: <span className="font-mono text-slate-600">{tx.orderId}</span></span>}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-slate-800 font-bold text-base">₹{Number(tx.amount).toLocaleString('en-IN')}</p>
                  <p className="text-pink-400 text-xs mt-0.5 ">{dtFmt}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
