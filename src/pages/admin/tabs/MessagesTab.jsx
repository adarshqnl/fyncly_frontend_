import { useState } from 'react'

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

// ── MessagesTab ───────────────────────────────────────────────────────────────
export default function MessagesTab({ messages, loading, onDelete, onMark }) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterDate, setFilterDate] = useState('')
  const todayStr = new Date().toLocaleDateString('en-CA')

  const statusColor = (s) => ({
    unread:  'bg-blue-500/15 text-blue-400',
    read:    'bg-gray-500/15 text-gray-400',
    replied: 'bg-green-500/15 text-green-400',
  }[s] || 'bg-gray-500/15 text-gray-400')

  const filtered = messages.filter(m => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      m.name?.toLowerCase().includes(q) ||
      m.email?.toLowerCase().includes(q) ||
      m.message?.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'all' || m.status === filterStatus
    const matchDate = !filterDate || new Date(m.createdAt).toLocaleDateString('en-CA') === filterDate
    return matchSearch && matchStatus && matchDate
  })

  return (
    <div className="space-y-5">
      {/* Header + filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-slate-800 font-semibold">Contact Messages</h2>
          <p className="text-green-500 text-sm">{messages.length} message{messages.length !== 1 ? 's' : ''} received</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-slate-100 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-400 appearance-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </select>
          {/* Search */}
          <div className="relative">
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search messages..."
              className="bg-slate-100 border border-slate-200 text-slate-800 text-sm rounded-xl pl-9 pr-4 py-2.5 w-52 focus:outline-none focus:border-blue-400 placeholder-slate-400 transition"
            />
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
        <span className="text-pink-500 text-sm ml-auto">
          {!filterDate
            ? `Showing all ${filtered.length} message${filtered.length !== 1 ? 's' : ''}`
            : `${new Date(filterDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · ${filtered.length} message${filtered.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500">Loading messages…</div>
      ) : filtered.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-2xl py-24 flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-3xl">✉️</div>
          <div className="text-center">
            <p className="text-red-500 font-semibold">No messages found</p>
            <p className="text-gray-500 text-sm mt-1">Try adjusting your filters</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(m => (
            <div key={m.id} className="bg-white border border-green-300 rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <p className="text-pink-700 font-bold text-md">{m.name}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor(m.status)}`}>
                      {m.status}
                    </span>
                    <p className="text-gray-500 text-xs">{fmt(m.createdAt)}</p>
                  </div>
                  <p className="text-slate-900 text-xs mb-3">
                    {m.email}{m.phone && ` · ${m.phone}`}
                  </p>
                  {m.service && (
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full  text-blue-700 mb-2">
                      🛠 {m.service}
                    </span>
                  )}
                  <p className="text-slate-700 text-sm leading-relaxed bg-slate-50 rounded-xl px-4 py-3 border border-slate-100">
                    {m.message}
                  </p>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  {m.status === 'unread' && (
                    <button
                      onClick={() => onMark(m.id, 'read')}
                      className="text-xs px-3 py-1.5 rounded-lg font-medium bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 transition cursor-pointer whitespace-nowrap"
                    >
                      Mark Read
                    </button>
                  )}
                  {m.status !== 'replied' && (
                    <button
                      onClick={() => onMark(m.id, 'replied')}
                      className="text-xs px-3 py-1.5 rounded-lg font-medium bg-green-500/15 text-green-400 hover:bg-green-500/25 transition cursor-pointer whitespace-nowrap"
                    >
                      Mark Replied
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(m.id)}
                    className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-500/15 text-red-400 hover:bg-red-500/25 transition cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
