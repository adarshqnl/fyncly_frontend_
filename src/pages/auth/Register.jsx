import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, User, Phone } from 'lucide-react'
import GoogleAuthButton from '../../components/common/GoogleAuthButton'

export default function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'customer' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleGoogleSuccess = async (tokenResponse) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('http://localhost:5000/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: tokenResponse.access_token }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Google sign-up failed')
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // ── Client-side validation ──────────────────────────────────
    if (!form.name.trim()) {
      setError('Please enter your full name.')
      return
    }
    if (!form.email.trim()) {
      setError('Please enter a valid email address.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    // ────────────────────────────────────────────────────────────

    setLoading(true)
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Registration failed')
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard')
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
            {/* Heading */}
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Create an Account</h1>
            <p className="text-gray-500 text-sm mb-7">Sign up to get started with Fyncly</p>

            {/* Google Button */}
            <GoogleAuthButton
              label="Sign Up with Google"
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google sign-up was cancelled or failed.')}
              disabled={loading}
            />

            {/* Divider */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-gray-400 text-xs">or with e-mail</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
              {/* Full Name */}
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  required
                  autoComplete="off"
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              {/* Email */}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="user@gmail.com"
                  required
                  autoComplete="off"
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              {/* Phone */}
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone Number (optional)"
                  autoComplete="off"
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Password"
                  required
                  autoComplete="new-password"
                  className="w-full pl-4 pr-11 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
              {/* Password strength hint */}
              {form.password.length > 0 && form.password.length < 6 && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <span>⚠️</span> Password must be at least 6 characters
                  <span className="ml-auto font-semibold text-red-400">{form.password.length}/6</span>
                </p>
              )}
              {form.password.length >= 6 && (
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <span>✅</span> Password strength looks good
                </p>
              )}



              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold py-3 rounded-full text-sm transition-all duration-200 disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>

            {/* Sign In Link */}
            <p className="text-center text-sm text-gray-500 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-gray-900 hover:underline">
                Sign In
              </Link>
            </p>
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

          {/* Illustration */}
          <div className="flex-1 flex items-center justify-center py-6">
            <svg viewBox="0 0 400 320" className="w-full max-w-xs drop-shadow-xl" xmlns="http://www.w3.org/2000/svg">
              <rect x="60" y="230" width="280" height="14" rx="7" fill="#2a56c6"/>
              <rect x="100" y="244" width="20" height="40" rx="4" fill="#2a56c6"/>
              <rect x="280" y="244" width="20" height="40" rx="4" fill="#2a56c6"/>
              <rect x="110" y="200" width="160" height="10" rx="5" fill="#1e3a8a"/>
              <rect x="120" y="130" width="140" height="75" rx="6" fill="#1e3a8a"/>
              <rect x="125" y="135" width="130" height="65" rx="4" fill="#dbeafe"/>
              <rect x="135" y="165" width="12" height="30" rx="2" fill="#3B6EE8"/>
              <rect x="153" y="155" width="12" height="40" rx="2" fill="#60a5fa"/>
              <rect x="171" y="170" width="12" height="25" rx="2" fill="#3B6EE8"/>
              <rect x="189" y="148" width="12" height="47" rx="2" fill="#60a5fa"/>
              <rect x="207" y="160" width="12" height="35" rx="2" fill="#3B6EE8"/>
              <rect x="225" y="153" width="12" height="42" rx="2" fill="#60a5fa"/>
              <ellipse cx="200" cy="215" rx="30" ry="15" fill="#1e3a8a"/>
              <rect x="175" y="185" width="50" height="35" rx="8" fill="#1e40af"/>
              <circle cx="200" cy="175" r="18" fill="#fcd34d"/>
              <ellipse cx="200" cy="160" rx="18" ry="8" fill="#1e293b"/>
              <rect x="290" y="80" width="75" height="55" rx="8" fill="white" opacity="0.95"/>
              <rect x="298" y="105" width="8" height="22" rx="2" fill="#3B6EE8"/>
              <rect x="310" y="98" width="8" height="29" rx="2" fill="#60a5fa"/>
              <rect x="322" y="110" width="8" height="17" rx="2" fill="#3B6EE8"/>
              <rect x="334" y="95" width="8" height="32" rx="2" fill="#60a5fa"/>
              <rect x="346" y="103" width="8" height="24" rx="2" fill="#3B6EE8"/>
              <rect x="30" y="70" width="80" height="55" rx="8" fill="white" opacity="0.95"/>
              <circle cx="55" cy="90" r="14" fill="#dbeafe"/>
              <path d="M48 90 L55 83 L62 90 L59 90 L59 97 L51 97 L51 90 Z" fill="#3B6EE8"/>
              <rect x="75" y="83" width="25" height="5" rx="2" fill="#cbd5e1"/>
              <rect x="75" y="93" width="18" height="5" rx="2" fill="#e2e8f0"/>
              <rect x="75" y="103" width="22" height="5" rx="2" fill="#e2e8f0"/>
              <rect x="295" y="175" width="70" height="55" rx="8" fill="white" opacity="0.95"/>
              <rect x="305" y="185" width="50" height="5" rx="2" fill="#cbd5e1"/>
              <rect x="305" y="195" width="40" height="5" rx="2" fill="#e2e8f0"/>
              <rect x="305" y="205" width="45" height="5" rx="2" fill="#e2e8f0"/>
              <rect x="305" y="215" width="35" height="5" rx="2" fill="#e2e8f0"/>
              <circle cx="355" cy="218" r="10" fill="#fbbf24"/>
              <path d="M350 218 L354 222 L361 214" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/>
            </svg>
          </div>

          {/* Text */}
          <div className="text-center">
            <h2 className="text-xl font-bold mb-3 leading-snug">
              Fyncly helps you create accurate,<br />bank ready financial reports in minutes
            </h2>
            <p className="text-blue-200 text-xs leading-relaxed">
              Create accurate financial reports quickly and effortlessly.<br />
              Built to meet real banking standards. Generate bank-ready<br />
              reports with speed and precision.<br />
              Simplifying financial documentation for faster approvals.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
