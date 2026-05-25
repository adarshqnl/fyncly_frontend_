import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, Lock, ArrowLeft, CheckCircle } from 'lucide-react'

export default function ResetPassword() {
  const [searchParams]          = useSearchParams()
  const navigate                = useNavigate()

  const token = searchParams.get('token') || ''
  const email = searchParams.get('email') || ''

  const [form, setForm]           = useState({ password: '', confirm: '' })
  const [showPwd, setShowPwd]     = useState(false)
  const [showConf, setShowConf]   = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState(false)
  const [invalid, setInvalid]     = useState(false)

  // Guard: if no token/email in URL, flag as invalid
  useEffect(() => {
    if (!token || !email) setInvalid(true)
  }, [token, email])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError("Passwords don't match.")
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res  = await fetch('http://localhost:5000/api/auth/reset-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token, email, password: form.password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Reset failed')
      setSuccess(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /* ── Invalid link state ── */
  if (invalid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-10 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <Lock size={28} className="text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invalid Reset Link</h1>
          <p className="text-gray-500 text-sm mb-7">
            This link is missing required information. Please request a new password reset.
          </p>
          <Link
            to="/forgot-password"
            className="inline-block bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-3 px-8 rounded-full text-sm transition-all duration-200"
          >
            Request New Link
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">

        {/* ── LEFT: Form ── */}
        <div className="flex-1 flex flex-col justify-between p-10">
          <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">

            {!success ? (
              <>
                {/* Back link */}
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-8 w-fit transition"
                >
                  <ArrowLeft size={15} />
                  Back to Sign In
                </Link>

                <h1 className="text-3xl font-bold text-gray-900 mb-1">Set New Password</h1>
                <p className="text-gray-500 text-sm mb-8">
                  Resetting password for <span className="font-medium text-gray-700">{email}</span>
                </p>

                {/* Error */}
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* New password */}
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      id="reset-password"
                      type={showPwd ? 'text' : 'password'}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="New password"
                      required
                      className="w-full pl-11 pr-11 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showPwd ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>

                  {/* Confirm password */}
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      id="reset-confirm"
                      type={showConf ? 'text' : 'password'}
                      name="confirm"
                      value={form.confirm}
                      onChange={handleChange}
                      placeholder="Confirm new password"
                      required
                      className="w-full pl-11 pr-11 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConf(!showConf)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showConf ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>

                  {/* Password match indicator */}
                  {form.confirm.length > 0 && (
                    <p className={`text-xs font-medium ${form.password === form.confirm ? 'text-green-600' : 'text-red-500'}`}>
                      {form.password === form.confirm ? '✓ Passwords match' : '✗ Passwords do not match'}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    id="reset-submit-btn"
                    className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-3 rounded-full text-sm transition-all duration-200 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Resetting…' : 'Reset Password'}
                  </button>
                </form>
              </>
            ) : (
              /* ── Success State ── */
              <div className="text-center py-4">
                <div className="flex justify-center mb-6">
                  <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center">
                    <CheckCircle size={48} className="text-green-500" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Password Reset!</h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-8">
                  Your password has been reset successfully.<br />
                  You can now sign in with your new password.
                </p>
                <button
                  id="go-to-login-btn"
                  onClick={() => navigate('/login')}
                  className="inline-block bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-3 px-8 rounded-full text-sm transition-all duration-200 cursor-pointer"
                >
                  Sign In Now
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center text-xs text-gray-400 pt-8 mt-4">
            <span className="hover:underline cursor-pointer">Privacy Policy</span>
            <span>2026 © Fyncly Website</span>
          </div>
        </div>

        {/* ── RIGHT: Blue Panel ── */}
        <div className="hidden md:flex w-[45%] bg-[#3B6EE8] rounded-2xl m-3 flex-col items-center justify-between p-8 text-white">
          <div className="w-full">
            <span className="font-semibold text-lg">Fyncly</span>
          </div>

          {/* Lock illustration */}
          <div className="flex-1 flex items-center justify-center py-6">
            <svg viewBox="0 0 400 320" className="w-full max-w-xs drop-shadow-xl" xmlns="http://www.w3.org/2000/svg">
              {/* Background ring */}
              <circle cx="200" cy="170" r="110" fill="#2a56c6" opacity="0.4" />
              <circle cx="200" cy="170" r="85" fill="#2a56c6" opacity="0.5" />

              {/* Lock outer body */}
              <rect x="148" y="165" width="104" height="88" rx="14" fill="white" opacity="0.95" />

              {/* Lock shackle */}
              <path d="M168 165 L168 135 Q168 105 200 105 Q232 105 232 135 L232 165"
                stroke="white" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />

              {/* Keyhole */}
              <circle cx="200" cy="198" r="12" fill="#3B6EE8" />
              <rect x="194" y="207" width="12" height="20" rx="3" fill="#3B6EE8" />

              {/* Check mark — after success */}
              <circle cx="246" cy="155" r="20" fill="#22c55e" />
              <path d="M237 155 L243 162 L256 146" stroke="white" strokeWidth="3" fill="none"
                strokeLinecap="round" strokeLinejoin="round" />

              {/* Floating dots */}
              <circle cx="80"  cy="90"  r="5" fill="white" opacity="0.5" />
              <circle cx="100" cy="68"  r="3" fill="white" opacity="0.4" />
              <circle cx="320" cy="90"  r="5" fill="white" opacity="0.5" />
              <circle cx="300" cy="68"  r="3" fill="white" opacity="0.4" />
              <circle cx="80"  cy="270" r="4" fill="white" opacity="0.4" />
              <circle cx="320" cy="270" r="4" fill="white" opacity="0.4" />
            </svg>
          </div>

          {/* Text */}
          <div className="text-center">
            <h2 className="text-xl font-bold mb-3 leading-snug">
              Create a strong,<br />memorable password
            </h2>
            <p className="text-blue-200 text-xs leading-relaxed">
              Use at least 6 characters with a mix<br />
              of letters and numbers. Your account<br />
              security is our top priority.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
