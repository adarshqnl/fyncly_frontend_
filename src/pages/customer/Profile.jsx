import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Phone, Lock, ChevronLeft, CheckCircle2, AlertCircle } from 'lucide-react'

const API = 'http://localhost:5000/api'

const PLAN_BADGE = {
  free:       'bg-gray-100 text-gray-600',
  starter:    'bg-blue-100 text-blue-700',
  pro:        'bg-yellow-100 text-yellow-700',
  enterprise: 'bg-purple-100 text-purple-700',
}

const nameToColor = (name = '') => {
  const colors = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6']
  let h = 0
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return colors[Math.abs(h) % colors.length]
}
const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

function Avatar({ name, size = 72 }) {
  return (
    <div
      style={{ width: size, height: size, background: nameToColor(name) }}
      className="rounded-full flex items-center justify-center ring-4 ring-white text-white font-bold text-2xl select-none flex-shrink-0"
    >
      {getInitials(name)}
    </div>
  )
}

function InputField({ label, id, type = 'text', value, onChange, placeholder, disabled }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`px-4 py-3 rounded-xl border text-sm outline-none transition
          ${disabled
            ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
            : 'bg-white border-gray-200 text-gray-900 focus:border-blue-400 focus:ring-2 focus:ring-blue-100'
          }`}
      />
    </div>
  )
}

function Toast({ msg, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [])
  if (!msg) return null
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-lg text-sm font-semibold
      ${msg.ok ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-600'}`}>
      {msg.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
      {msg.text}
    </div>
  )
}

export default function Profile() {
  const navigate = useNavigate()
  const storedUser = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')

  const [profile, setProfile]         = useState(storedUser)
  const [loading, setLoading]         = useState(true)

  // Editable fields
  const [companyName, setCompanyName] = useState('')
  const [phone, setPhone]             = useState('')

  // Password fields
  const [currentPw, setCurrentPw]   = useState('')
  const [newPw, setNewPw]           = useState('')
  const [confirmPw, setConfirmPw]   = useState('')

  // UI state
  const [saving, setSaving]   = useState(false)
  const [pwSaving, setPwSaving] = useState(false)
  const [toast, setToast]     = useState(null)

  // Section refs for scroll-to
  const companyRef  = useRef(null)
  const phoneRef    = useRef(null)
  const passwordRef = useRef(null)

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    fetch(`${API}/user/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        if (d.user) {
          setProfile(d.user)
          setPhone(d.user.phone || '')
          setCompanyName(d.user.companyName || '')
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  const showToast = (ok, text) => setToast({ ok, text })

  // Save company + phone together
  const handleSaveInfo = async () => {
    setSaving(true)
    try {
      const res = await fetch(`${API}/user/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ phone, companyName }),
      })
      const d = await res.json()
      if (res.ok) {
        setProfile(prev => ({ ...prev, phone: d.user.phone, companyName: d.user.companyName }))
        localStorage.setItem('user', JSON.stringify({ ...storedUser, phone: d.user.phone, companyName: d.user.companyName }))
        showToast(true, 'Profile information updated!')
      } else {
        showToast(false, d.message || 'Failed to update')
      }
    } catch {
      showToast(false, 'Network error')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (newPw !== confirmPw) { showToast(false, 'Passwords do not match'); return }
    if (newPw.length < 6)    { showToast(false, 'Password must be at least 6 characters'); return }
    setPwSaving(true)
    try {
      const res = await fetch(`${API}/user/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      })
      const d = await res.json()
      if (res.ok) {
        showToast(true, 'Password changed successfully!')
        setCurrentPw(''); setNewPw(''); setConfirmPw('')
      } else {
        showToast(false, d.message || 'Failed to change password')
      }
    } catch {
      showToast(false, 'Network error')
    } finally {
      setPwSaving(false)
    }
  }

  if (!storedUser) { navigate('/login'); return null }

  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'
  const planLabel = (profile?.plan || 'free').charAt(0).toUpperCase() + (profile?.plan || 'free').slice(1)
  const badgeClass = PLAN_BADGE[profile?.plan] || PLAN_BADGE.free

  // Quick-action cards shown ABOVE the forms
  const quickOptions = [
    {
      icon: <Building2 size={20} />,
      label: 'Company Name',
      desc: profile?.companyName || 'Not set',
      color: 'bg-blue-50 text-blue-600',
      onClick: () => scrollTo(companyRef),
    },
    {
      icon: <Phone size={20} />,
      label: 'Phone Number',
      desc: profile?.phone || 'Not set',
      color: 'bg-emerald-50 text-emerald-600',
      onClick: () => scrollTo(phoneRef),
    },
    {
      icon: <Lock size={20} />,
      label: 'Change Password',
      desc: '••••••••',
      color: 'bg-purple-50 text-purple-600',
      onClick: () => scrollTo(passwordRef),
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Back */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition cursor-pointer"
        >
          <ChevronLeft size={16} />
          Back to Dashboard
        </button>

        {/* Profile card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-[#111111] to-[#3B6EE8]" />
          <div className="px-6 pb-6">
            <div className="flex items-end gap-5 -mt-9 mb-5">
              <Avatar name={profile?.name || ''} size={72} />
              <div className="pb-1">
                <h1 className="text-xl font-bold text-gray-900 leading-tight">{profile?.name || '—'}</h1>
                <p className="text-sm text-gray-400">{profile?.email || '—'}</p>
                {profile?.companyName && (
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <Building2 size={11} /> {profile.companyName}
                  </p>
                )}
              </div>
              <span className={`ml-auto mb-1 text-xs font-bold px-3 py-1 rounded-full ${badgeClass}`}>
                {planLabel}
              </span>
            </div>

            {loading ? (
              <p className="text-sm text-gray-400 py-4 text-center">Loading profile…</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                {[
                  { label: 'Plan',         value: planLabel },
                  { label: 'Credits',      value: profile?.reportCredits ?? '—' },
                  { label: 'Reports',      value: profile?.reportsCreated ?? 0 },
                  { label: 'Member since', value: fmt(profile?.createdAt) },
                ].map(s => (
                  <div key={s.label} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-base font-bold text-gray-900">{s.value}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── QUICK OPTIONS (above the forms) ── */}
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Profile Options</p>
          <div className="grid grid-cols-3 gap-3">
            {quickOptions.map(opt => (
              <button
                key={opt.label}
                onClick={opt.onClick}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 text-left hover:shadow-md hover:border-gray-300 transition cursor-pointer group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${opt.color}`}>
                  {opt.icon}
                </div>
                <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition">{opt.label}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* ── EDIT FORMS ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
          <h2 className="text-base font-bold text-gray-900">Edit Profile Information</h2>

          <InputField label="Full Name"      id="name"  value={profile?.name  || ''} disabled />
          <InputField label="Email Address"  id="email" value={profile?.email || ''} disabled />

          {/* Company Name */}
          <div ref={companyRef}>
            <InputField
              label="Company / Business Name (optional)"
              id="company-name"
              value={companyName}
              onChange={e => setCompanyName(e.target.value)}
              placeholder="e.g. Acme Pvt. Ltd."
            />
          </div>

          {/* Phone */}
          <div ref={phoneRef}>
            <InputField
              label="Phone Number"
              id="phone"
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
            />
          </div>

          <button
            id="save-info-btn"
            onClick={handleSaveInfo}
            disabled={saving}
            className="w-full bg-[#111111] text-white text-sm font-bold py-3 rounded-xl hover:bg-gray-800 transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>

        {/* ── CHANGE PASSWORD ── */}
        <div ref={passwordRef} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Lock size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Change Password</h2>
              <p className="text-xs text-gray-400">Keep your account secure with a strong password.</p>
            </div>
          </div>

          <InputField
            label="Current Password"
            id="current-pw"
            type="password"
            value={currentPw}
            onChange={e => setCurrentPw(e.target.value)}
            placeholder="Enter current password"
          />
          <InputField
            label="New Password"
            id="new-pw"
            type="password"
            value={newPw}
            onChange={e => setNewPw(e.target.value)}
            placeholder="At least 6 characters"
          />
          <InputField
            label="Confirm New Password"
            id="confirm-pw"
            type="password"
            value={confirmPw}
            onChange={e => setConfirmPw(e.target.value)}
            placeholder="Repeat new password"
          />

          <button
            id="confirm-change-pw-btn"
            onClick={handleChangePassword}
            disabled={pwSaving}
            className="w-full bg-purple-600 text-white text-sm font-bold py-3 rounded-xl hover:bg-purple-700 transition disabled:opacity-50 cursor-pointer"
          >
            {pwSaving ? 'Updating…' : '🔒 Update Password'}
          </button>
        </div>

        {/* Plan */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">Current Plan</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              <span className={`font-bold px-2 py-0.5 rounded-full text-xs ${badgeClass}`}>{planLabel}</span>
              {' '}· {profile?.reportCredits ?? 0} credits remaining
            </p>
          </div>
          <button
            onClick={() => navigate('/upgrade')}
            className="flex-shrink-0 bg-[#f5c518] text-black text-sm font-bold px-5 py-2.5 rounded-full hover:bg-yellow-300 transition cursor-pointer"
          >
            ⚡ {profile?.plan === 'free' ? 'Upgrade' : 'Manage Plan'}
          </button>
        </div>

      </div>

      {/* Toast notification */}
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  )
}
