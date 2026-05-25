import { useState } from 'react'

const PLANS = ['free', 'starter', 'pro', 'enterprise']
const PS = {
  free:       { icon: '🆓', ring: 'border-gray-200',   bg: 'bg-gray-50',   badge: 'bg-gray-100 text-gray-600'      },
  starter:    { icon: '🚀', ring: 'border-blue-200',   bg: 'bg-blue-50',   badge: 'bg-blue-100 text-blue-700'      },
  pro:        { icon: '⚡', ring: 'border-amber-200',  bg: 'bg-amber-50',  badge: 'bg-amber-100 text-amber-700'    },
  enterprise: { icon: '🏢', ring: 'border-purple-200', bg: 'bg-purple-50', badge: 'bg-purple-100 text-purple-700'  },
}

export default function PricingTab({ pricing, loading, token, onUpdate }) {
  const [edits, setEdits] = useState({})
  const [saving, setSaving] = useState(null)
  const [msg, setMsg] = useState({})
  const [cardTab, setCardTab] = useState({}) // { [planId]: 'annual' | 'monthly' }

  const getTab = (planId) => cardTab[planId] || 'annual'
  const setTab = (planId, tab) => setCardTab(p => ({ ...p, [planId]: tab }))

  const get = (id, f) => {
    if (edits[id]?.[f] !== undefined) return edits[id][f]
    const dbVal = pricing?.[id]?.[f]
    return dbVal === null ? '' : (dbVal ?? '')
  }
  const set = (id, f, v) => setEdits(p => ({ ...p, [id]: { ...p[id], [f]: v } }))

  const save = async (planId) => {
    setSaving(planId)
    const db = pricing?.[planId] ?? {}
    const ed = edits[planId] ?? {}
    const loanRaw = ed.loanLimit !== undefined ? ed.loanLimit : (db.loanLimit ?? '')
    const payload = {
      planId,
      priceINR:        Number(ed.priceINR        ?? db.priceINR        ?? 0),
      monthlyPriceINR: Number(ed.monthlyPriceINR ?? db.monthlyPriceINR ?? 0),
      credits:         Number(ed.credits         ?? db.credits         ?? 1),
      monthlyCredits:  Number(ed.monthlyCredits  ?? db.monthlyCredits  ?? 1),
      maxYears:        Number(ed.maxYears        ?? db.maxYears        ?? 3),
      loanLimit:       loanRaw === '' ? '' : Number(loanRaw),
      description:     ed.description ?? db.description ?? '',
    }
    try {
      const res = await fetch('http://localhost:5000/api/admin/pricing', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.message || 'Save failed')
      onUpdate(d.pricing)
      setEdits(p => { const n = { ...p }; delete n[planId]; return n })
      setMsg(m => ({ ...m, [planId]: '✅ Saved!' }))
    } catch (err) {
      setMsg(m => ({ ...m, [planId]: `❌ ${err.message}` }))
    } finally {
      setSaving(null)
      setTimeout(() => setMsg(m => { const n = { ...m }; delete n[planId]; return n }), 3000)
    }
  }

  if (loading) return <div className="py-20 text-center text-slate-400">Loading pricing…</div>
  if (!pricing) return <div className="py-20 text-center text-slate-400">Could not load pricing.</div>

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-800 font-semibold">Pricing Management</h2>
        <p className="text-slate-500 text-sm">Edit annual and monthly prices, credits, max years, and loan limits per plan</p>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-3 flex items-center gap-3">
        <span className="text-lg">ℹ️</span>
        <p className="text-blue-700 text-sm">
          Each plan has separate <strong>Annual</strong> (one-time) and <strong>Monthly</strong> pricing with independent credit grants.
          <strong> Max Years</strong> and <strong>Loan Limit</strong> are shared across both billing modes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {PLANS.map(planId => {
          const s = PS[planId]
          const isDirty = !!edits[planId]
          const loanVal = get(planId, 'loanLimit')
          const tab = getTab(planId)

          return (
            <div key={planId} className={`bg-white border-2 ${s.ring} rounded-2xl p-5 shadow-sm flex flex-col gap-4`}>

              {/* Plan header */}
              <div className="flex items-center gap-2">
                <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center text-lg`}>{s.icon}</div>
                <div>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${s.badge}`}>{pricing[planId]?.label}</span>
                  {isDirty && <span className="block text-[10px] text-orange-500 font-medium mt-0.5">● Unsaved changes</span>}
                </div>
              </div>

              {/* Annual / Monthly tab toggle */}
              <div className="flex rounded-xl overflow-hidden border border-slate-200">
                <button
                  onClick={() => setTab(planId, 'annual')}
                  className={`flex-1 py-1.5 text-xs font-bold transition cursor-pointer ${tab === 'annual' ? 'bg-blue-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
                >
                  Annual
                </button>
                <button
                  onClick={() => setTab(planId, 'monthly')}
                  className={`flex-1 py-1.5 text-xs font-bold transition cursor-pointer ${tab === 'monthly' ? 'bg-blue-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
                >
                  Monthly
                </button>
              </div>

              {/* Tab-specific fields */}
              {tab === 'annual' ? (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">One-time Price (₹)</label>
                    <input type="number" min={0} value={get(planId, 'priceINR')} onChange={e => set(planId, 'priceINR', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-400 transition" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Report Credits</label>
                    <input type="number" min={1} value={get(planId, 'credits')} onChange={e => set(planId, 'credits', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-400 transition" />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Monthly Price (₹)</label>
                    <input type="number" min={0} value={get(planId, 'monthlyPriceINR')} onChange={e => set(planId, 'monthlyPriceINR', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-400 transition" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Monthly Credits</label>
                    <input type="number" min={1} value={get(planId, 'monthlyCredits')} onChange={e => set(planId, 'monthlyCredits', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-400 transition" />
                  </div>
                </>
              )}

              {/* Shared fields */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">📅 Max Projection Years</label>
                <input type="number" min={1} max={25} value={get(planId, 'maxYears')} onChange={e => set(planId, 'maxYears', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-400 transition" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-pink-700 uppercase tracking-wider mb-1">💰 Loan Limit (₹) — blank = Unlimited</label>
                <input type="number" min={0} value={loanVal} onChange={e => set(planId, 'loanLimit', e.target.value)}
                  placeholder="Unlimited" className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-400 transition placeholder:text-slate-300" />
                {loanVal === '' ? (
                  <p className="text-[10px] text-green-600 mt-1 font-semibold">✓ No limit — Unlimited loans</p>
                ) : (
                  <p className="text-[10px] text-slate-400 mt-1">= ₹{Number(loanVal || 0).toLocaleString('en-IN')}</p>
                )}
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                <input type="text" value={get(planId, 'description')} onChange={e => set(planId, 'description', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-blue-400 transition" />
              </div>

              {/* Save / Reset */}
              <div className="flex items-center gap-2 pt-1">
                <button onClick={() => save(planId)} disabled={saving === planId}
                  className="flex-1 h-10 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed">
                  {saving === planId ? '⏳ Saving…' : isDirty ? '💾 Save Changes' : '✓ Update'}
                </button>
                {isDirty && (
                  <button onClick={() => setEdits(p => { const n = { ...p }; delete n[planId]; return n })}
                    className="px-3 h-10 rounded-xl border border-slate-200 text-slate-500 text-xs hover:bg-slate-50 cursor-pointer">Reset</button>
                )}
              </div>
              {msg[planId] && (
                <p className={`text-sm text-center font-semibold ${msg[planId].startsWith('✅') ? 'text-green-600' : 'text-red-500'}`}>{msg[planId]}</p>
              )}
            </div>
          )
        })}
      </div>

      {/* Live Pricing Summary */}
      <div className="bg-white border border-pink-700 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-slate-700 font-semibold text-sm">Live Pricing Summary</h3>
          <p className="text-slate-400 text-xs mt-0.5">These values are saved in the database and shown live to customers</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-green-100">
              <tr className="border-b border-slate-800">
                {['Plan', 'Annual Price', 'Annual Credits', 'Monthly Price', 'Monthly Credits', 'Max Years', 'Loan Limit', 'Description'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-bold text-red-800 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PLANS.map(planId => {
                const p = pricing[planId]
                const s = PS[planId]
                return (
                  <tr key={planId} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3"><span className={`text-xs font-bold px-2.5 py-1 rounded-full ${s.badge}`}>{p?.label}</span></td>
                    <td className="px-4 py-3 text-slate-800 font-semibold text-sm">₹{p?.priceINR?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-slate-600 text-sm">{p?.credits}</td>
                    <td className="px-4 py-3 text-slate-800 text-sm">
                      {p?.monthlyPriceINR
                        ? <span>₹{Number(p.monthlyPriceINR).toLocaleString('en-IN')}<span className="text-slate-400 text-xs">/mo</span></span>
                        : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-sm">{p?.monthlyCredits ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">📅 {p?.maxYears ?? '—'} yrs</span>
                    </td>
                    <td className="px-4 py-3">
                      {p?.loanLimit
                        ? <span className="text-sm font-medium text-slate-700">₹{Number(p.loanLimit).toLocaleString('en-IN')}</span>
                        : <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Unlimited</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-sm">{p?.description}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
