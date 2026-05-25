import { useState } from 'react'

const API = 'http://localhost:5000/api'

export default function ServicesTab({ services, loading, token, onUpdate }) {
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [adding, setAdding] = useState(false)
  const [addMsg, setAddMsg] = useState('')

  const handleAdd = async () => {
    if (!name.trim()) { setAddMsg('Service name is required.'); return }
    setAdding(true); setAddMsg('')
    try {
      const res = await fetch(`${API}/services`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), description: desc.trim() }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.message)
      onUpdate(prev => [d.service, ...prev])
      setName(''); setDesc('')
      setAddMsg('Service added!')
    } catch (err) { setAddMsg(err.message) }
    finally { setAdding(false); setTimeout(() => setAddMsg(''), 3000) }
  }

  const handleToggle = async (id, current) => {
    const res = await fetch(`${API}/services/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    const d = await res.json()
    if (d.service) onUpdate(prev => prev.map(s => s.id === id ? d.service : s))
  }

  const handleDelete = async (id, sname) => {
    if (!window.confirm(`Delete service "${sname}"?`)) return
    await fetch(`${API}/services/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    onUpdate(prev => prev.filter(s => s.id !== id))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-800 font-semibold">Contact Form Services</h2>
        <p className="text-slate-500 text-sm">These appear as options in the Contact Us service dropdown.</p>
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <p className="text-pink-700 font-semibold text-md">Add New Service </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Service Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Project Report"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-400 transition" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Description (optional)</label>
            <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Short description"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-400 transition" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleAdd} disabled={adding}
            className="h-10 px-6 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition cursor-pointer disabled:opacity-60">
            {adding ? 'Adding...' : '+ Add Service'}
          </button>
          {addMsg && <p className="text-sm text-slate-600">{addMsg}</p>}
        </div>
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-16 text-center text-slate-400">Loading...</div>
        ) : services.length === 0 ? (
          <div className="py-16 text-center text-slate-400">No services yet. Add one above.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-blue-200 border-b border-slate-200">
              <tr>
                {['Service', 'Description', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-bold text-black uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.map(s => (
                <tr key={s.id} className="hover:bg-slate-50 transition">
                  <td className="px-5 py-4 text-slate-800 font-semibold text-sm">{s.name}</td>
                  <td className="px-5 py-4 text-slate-500 text-sm">{s.description || '-'}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${s.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {s.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleToggle(s.id, s.isActive)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer transition ${s.isActive ? 'bg-orange-50 text-orange-500 hover:bg-orange-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                        {s.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => handleDelete(s.id, s.name)}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-50 text-red-500 hover:bg-red-100 cursor-pointer transition">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
