import { useState } from 'react'
import AdminPdfDownloader from '../components/AdminPdfDownloader'

const API = 'http://localhost:5000/api'
const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

// ── ProjectsTab ───────────────────────────────────────────────────────────────
export default function ProjectsTab({ projects = [], loading, token, onDelete }) {
  const [search, setSearch] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const todayStr = new Date().toLocaleDateString('en-CA')
  const [selected, setSelected] = useState(null)

  const filtered = projects.filter(p => {
    const matchSearch =
      p.entityName?.toLowerCase().includes(search.toLowerCase()) ||
      p.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.user?.email?.toLowerCase().includes(search.toLowerCase())
    const matchDate = !filterDate || new Date(p.createdAt).toLocaleDateString('en-CA') === filterDate
    return matchSearch && matchDate
  })

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete report "${name}"? This cannot be undone.`)) return
    await fetch(`${API}/admin/projects/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${token}` },
    })
    if (selected?.id === id) setSelected(null)
    onDelete(id)
  }

  const Field = ({ label, value }) => value ? (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
      <span className="text-sm text-slate-700 font-medium">{value}</span>
    </div>
  ) : null

  return (
    <div className="space-y-5">
      {/* Header + filters */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between flex-wrap">
        <div>
          <h2 className="text-slate-800 font-semibold">Project Reports</h2>
          <p className="text-green-500 text-sm">{projects.length} report{projects.length !== 1 ? 's' : ''} submitted · {filtered.length} shown</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search reports..."
              className="bg-slate-100 border border-slate-200 text-slate-800 text-sm rounded-xl pl-9 pr-4 py-2.5 w-56 focus:outline-none focus:border-blue-400 placeholder-slate-400 transition" />
          </div>
        </div>
      </div>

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
            ? `Showing all ${filtered.length} report${filtered.length !== 1 ? 's' : ''}`
            : `${new Date(filterDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · ${filtered.length} report${filtered.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      <div className="flex gap-5">
        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex-1 min-w-0">
          {loading ? (
            <div className="py-16 text-center text-slate-400">Loading reports…</div>
          ) : filtered.length === 0 ? (
            <div className="py-20 flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-3xl">📊</div>
              <p className="text-red-500 font-semibold">No reports found</p>
              <p className="text-slate-400 text-sm">Project reports submitted by users will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-200">
                    {['Entity / Business', 'Owner', 'Status', 'Date', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-bold text-black uppercase tracking-wider whitespace-nowrap bg-blue-200">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map(r => (
                    <tr key={r.id} className={`transition ${selected?.id === r.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-sm flex-shrink-0">📋</div>
                          <p className="text-slate-800 font-medium text-sm truncate max-w-[140px]">{r.entityName || '—'}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-slate-700 text-sm font-medium">{r.user?.name || '—'}</p>
                        <p className="text-slate-400 text-xs">{r.user?.email || ''}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">{r.status || 'submitted'}</span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-400 text-xs whitespace-nowrap">{fmt(r.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setSelected(selected?.id === r.id ? null : r)}
                            className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition cursor-pointer ${selected?.id === r.id ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}>
                            {selected?.id === r.id ? 'Close' : 'View'}
                          </button>
                          <AdminPdfDownloader report={r} />
                          <button onClick={() => handleDelete(r.id, r.entityName)}
                            className="text-xs px-2.5 py-1.5 rounded-lg font-medium bg-red-50 text-red-500 hover:bg-red-100 transition cursor-pointer border border-red-100">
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

        {/* Detail side panel */}
        {selected && (
          <div className="w-80 flex-shrink-0 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-y-auto max-h-[75vh] p-5 space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-slate-800 font-bold text-sm leading-tight">{selected.entityName}</p>
                <p className="text-slate-400 text-xs mt-0.5">{selected.user?.name} · {selected.user?.email}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer flex-shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-green-100 text-green-700">{selected.status || 'submitted'}</span>
            <div className="space-y-3">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Business Details</p>
              <div className="grid grid-cols-1 gap-2.5 bg-slate-50 rounded-xl p-3">
                <Field label="Entity Name" value={selected.entityName} />
                <Field label="Constitution" value={selected.constitution} />
                <Field label="PAN" value={selected.pan} />
                <Field label="Business Type" value={selected.businessType} />
                <Field label="Loan Type" value={selected.loanType} />
                <Field label="Address" value={selected.address} />
                <Field label="Key Person" value={selected.keyPersonName} />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Financial Projections</p>
              <div className="grid grid-cols-1 gap-2.5 bg-slate-50 rounded-xl p-3">
                <Field label="Sales Y1 (₹)" value={selected.salesY1} />
                <Field label="Growth Rate" value={selected.growthRate && `${selected.growthRate}%`} />
                <Field label="Raw Material" value={selected.rawMaterial} />
                <Field label="Labour" value={selected.labor} />
                <Field label="Utility" value={selected.utility} />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Project Cost</p>
              <div className="grid grid-cols-1 gap-2.5 bg-slate-50 rounded-xl p-3">
                <Field label="Land Cost (₹)" value={selected.landCost} />
                <Field label="Construction (₹)" value={selected.construction} />
                <Field label="Machinery (₹)" value={selected.machinery} />
                <Field label="Installation (₹)" value={selected.installation} />
              </div>
            </div>
            <div className="text-xs text-slate-400 pt-1 border-t border-slate-100">Created: {fmt(selected.createdAt)}</div>
            <AdminPdfDownloader report={selected} />
            <button onClick={() => handleDelete(selected.id, selected.entityName)}
              className="w-full py-2.5 rounded-xl bg-red-50 text-red-500 text-sm font-semibold hover:bg-red-100 border border-red-100 transition cursor-pointer">
              🗑️ Delete This Report
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
