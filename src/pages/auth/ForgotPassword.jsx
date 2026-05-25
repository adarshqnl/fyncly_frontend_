import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, ArrowLeft } from 'lucide-react'

export default function ForgotPassword() {
  const navigate              = useNavigate()
  const [email, setEmail]     = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [sent, setSent]       = useState(false)
  const [devResetUrl, setDevResetUrl] = useState('')   // only populated in dev when email not configured

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res  = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Something went wrong')
      if (data.resetUrl) setDevResetUrl(data.resetUrl)   // dev-mode direct link
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">

        {/* ── LEFT: Form ── */}
        <div className="flex-1 flex flex-col justify-between p-10">
          <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">

            {!sent ? (
              <>
                {/* Back link */}
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-8 w-fit transition"
                >
                  <ArrowLeft size={15} />
                  Back to Sign In
                </Link>

                {/* Heading */}
                <h1 className="text-3xl font-bold text-gray-900 mb-1">Forgot Password?</h1>
                <p className="text-gray-500 text-sm mb-8">
                  Enter your registered email and we'll send you a reset link.
                </p>

                {/* Error */}
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {error}
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setError('') }}
                      placeholder="user@gmail.com"
                      required
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    id="forgot-submit-btn"
                    className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-3 rounded-full text-sm transition-all duration-200 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Sending…' : 'Send Reset Link'}
                  </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-6">
                  Remember your password?{' '}
                  <Link to="/login" className="font-semibold text-gray-900 hover:underline">
                    Sign In
                  </Link>
                </p>
              </>
            ) : (
              /* ── Success State ── */
              <div className="text-center py-4">
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    {/* Envelope illustration */}
                    <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center">
                      <svg viewBox="0 0 80 80" className="w-14 h-14" xmlns="http://www.w3.org/2000/svg">
                        <rect x="6" y="18" width="68" height="48" rx="6" fill="#dbeafe" />
                        <path d="M6 24 L40 46 L74 24" stroke="#3B6EE8" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        <line x1="6"  y1="65" x2="28" y2="44" stroke="#3B6EE8" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="74" y1="65" x2="52" y2="44" stroke="#3B6EE8" strokeWidth="2.5" strokeLinecap="round" />
                        {/* Checkmark badge */}
                        <circle cx="62" cy="22" r="13" fill="#22c55e" />
                        <path d="M56 22 L60 26 L68 16" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-gray-900 mb-3">Check your inbox!</h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-2">
                  If <span className="font-medium text-gray-700">{email}</span> is linked to a Fyncly account, you'll receive a password reset link shortly.
                </p>
                <p className="text-gray-400 text-xs mb-6">
                  The link expires in 1 hour. Check your spam folder if you don't see it.
                </p>

                <Link
                  to="/login"
                  id="back-to-login-btn"
                  className="inline-block bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-3 px-8 rounded-full text-sm transition-all duration-200"
                >
                  Back to Sign In
                </Link>

                <p className="text-center text-sm text-gray-400 mt-5">
                  Didn't receive it?{' '}
                  <button
                    onClick={() => { setSent(false); setEmail(''); setDevResetUrl('') }}
                    className="text-blue-500 hover:underline font-medium cursor-pointer"
                  >
                    Try again
                  </button>
                </p>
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

          {/* Illustration — lock + shield */}
          <div className="flex-1 flex items-center justify-center py-6">
            <svg viewBox="0 0 400 320" className="w-full max-w-xs drop-shadow-xl" xmlns="http://www.w3.org/2000/svg">
              {/* Shield body */}
              <path d="M200 40 L290 80 L290 180 Q290 240 200 275 Q110 240 110 180 L110 80 Z"
                fill="#2a56c6" stroke="white" strokeWidth="3" strokeLinejoin="round" />
              <path d="M200 60 L274 95 L274 180 Q274 228 200 258 Q126 228 126 180 L126 95 Z"
                fill="#3B6EE8" />
              {/* Lock body */}
              <rect x="170" y="160" width="60" height="50" rx="8" fill="white" opacity="0.92" />
              {/* Lock shackle */}
              <path d="M182 160 L182 142 Q182 122 200 122 Q218 122 218 142 L218 160"
                stroke="white" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              {/* Keyhole */}
              <circle cx="200" cy="182" r="7" fill="#3B6EE8" />
              <rect x="196" y="186" width="8" height="13" rx="2" fill="#3B6EE8" />
              {/* Floating sparkle TL */}
              <circle cx="85" cy="75" r="5" fill="white" opacity="0.7" />
              <circle cx="100" cy="55" r="3" fill="white" opacity="0.5" />
              <circle cx="68" cy="100" r="3" fill="white" opacity="0.5" />
              {/* Floating sparkle TR */}
              <circle cx="318" cy="75" r="5" fill="white" opacity="0.7" />
              <circle cx="335" cy="55" r="3" fill="white" opacity="0.5" />
              {/* Star accent left */}
              <path d="M75 150 L78 143 L81 150 L88 153 L81 156 L78 163 L75 156 L68 153 Z" fill="white" opacity="0.6" />
              {/* Star accent right */}
              <path d="M320 150 L323 143 L326 150 L333 153 L326 156 L323 163 L320 156 L313 153 Z" fill="white" opacity="0.6" />
              {/* Envelope bottom */}
              <rect x="100" y="240" width="200" height="40" rx="8" fill="#2a56c6" opacity="0.7" />
              <path d="M100 248 L200 272 L300 248" stroke="white" strokeWidth="2" fill="none" opacity="0.6" strokeLinecap="round" />
            </svg>
          </div>

          {/* Text */}
          <div className="text-center">
            <h2 className="text-xl font-bold mb-3 leading-snug">
              Secure password recovery<br />for your Fyncly account
            </h2>
            <p className="text-blue-200 text-xs leading-relaxed">
              We'll send a one-time link to your inbox.<br />
              The link expires in 1 hour to keep your<br />
              account safe and protected at all times.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
