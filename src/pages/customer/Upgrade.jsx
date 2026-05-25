import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:5000/api'
const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    credits: 1,
    color: 'border-gray-200',
    badge: 'bg-gray-100 text-gray-600',
    btn: 'bg-gray-100 text-gray-400 cursor-not-allowed',
    features: ['1 project report', 'Free download', 'Up to 3 years of projections', 'Only for loans under ₹2 Lakhs', 'Basic support'],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 1999,
    credits: 5,
    color: 'border-blue-200',
    badge: 'bg-blue-100 text-blue-600',
    btn: 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer',
    features: ['5 project reports', 'Free downloads', 'Up to 5 years of projections', 'Loans up to ₹10 Lakhs', 'Email support', 'PDF export'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 3999,
    credits: 10,
    color: 'border-[#f5c518] ring-2 ring-[#f5c518]/30',
    badge: 'bg-yellow-100 text-yellow-700',
    btn: 'bg-[#f5c518] hover:bg-yellow-400 text-black cursor-pointer',
    popular: true,
    features: ['10 project reports', 'Free downloads', 'Up to 7 years of projections', 'Loans up to ₹50 Lakhs', 'Priority support', 'PDF export', 'Advanced analytics'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 5999,
    credits: 30,
    color: 'border-purple-200',
    badge: 'bg-purple-100 text-purple-700',
    btn: 'bg-purple-600 hover:bg-purple-700 text-white cursor-pointer',
    features: ['30 project reports', 'Free downloads', 'Up to 10 years of projections', 'Unlimited loan amount', 'Dedicated support', 'PDF export', 'Advanced analytics', 'Custom branding'],
  },
]

// Dynamically load Razorpay script
const loadRazorpay = () =>
  new Promise(resolve => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

// ── Toast Popup ───────────────────────────────────────────────────────────────
function Toast({ type, message, onClose }) {
  if (!message) return null

  const isSuccess = type === 'success'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none">
      {/* Backdrop blur */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm pointer-events-auto" onClick={onClose} />

      {/* Popup card */}
      <div
        className="relative pointer-events-auto w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
        style={{ animation: 'popIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both' }}
      >
        {/* Colored top bar */}
        <div className={`h-1.5 w-full ${isSuccess ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-red-400 to-rose-500'}`} />

        <div className="px-6 py-7 text-center">
          {/* Icon */}
          <div className={`w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center text-3xl
            ${isSuccess ? 'bg-green-50' : 'bg-red-50'}`}>
            {isSuccess ? '🎉' : '❌'}
          </div>

          {/* Title */}
          <p className={`text-lg font-bold mb-2 ${isSuccess ? 'text-green-700' : 'text-red-700'}`}>
            {isSuccess ? 'Payment Successful!' : 'Payment Failed'}
          </p>

          {/* Message */}
          <p className="text-gray-500 text-sm leading-relaxed">
            {message}
          </p>

          {/* Button */}
          <button
            onClick={onClose}
            className={`mt-6 w-full py-3 rounded-2xl text-sm font-bold transition cursor-pointer
              ${isSuccess
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:brightness-105'
                : 'bg-gradient-to-r from-red-500 to-rose-500 text-white hover:brightness-105'
              }`}
          >
            {isSuccess ? 'Go to Dashboard →' : 'Try Again'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes popIn {
          from { opacity: 0; transform: scale(0.85) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  )
}

export default function Upgrade() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  const [loading, setLoading] = useState(null)
  const [toast, setToast] = useState(null) // { type: 'success'|'error', message: string }
  const [billingType, setBillingType] = useState('annual')
  const [apiPricing, setApiPricing] = useState(null)

  useEffect(() => {
    fetch(`${API}/admin/pricing`)
      .then(r => r.json())
      .then(d => setApiPricing(d.pricing || null))
      .catch(() => {})
  }, [])

  if (!user) { navigate('/login'); return null }

  const getPlanPrice = (plan) => {
    if (plan.id === 'free') return 0
    const cfg = apiPricing?.[plan.id]
    if (billingType === 'monthly') return cfg?.monthlyPriceINR || plan.price
    return cfg?.priceINR || plan.price
  }
  const getPlanCredits = (plan) => {
    const cfg = apiPricing?.[plan.id]
    if (billingType === 'monthly' && plan.id !== 'free') return cfg?.monthlyCredits ?? plan.credits
    return cfg?.credits ?? plan.credits
  }

  const showToast = (type, message) => setToast({ type, message })

  const closeToast = () => {
    if (toast?.type === 'success') {
      const returnTo = sessionStorage.getItem('upgradeReturn')
      if (returnTo) {
        sessionStorage.removeItem('upgradeReturn')
        navigate(returnTo)
      } else {
        navigate('/dashboard')
      }
    }
    setToast(null)
  }

  const handleUpgrade = async (plan) => {
    if (plan.id === 'free' || plan.id === user.plan) return
    setLoading(plan.id)
    setToast(null)

    try {
      // 1. Load Razorpay script
      const loaded = await loadRazorpay()
      if (!loaded) throw new Error('Razorpay failed to load. Check your internet connection.')

      // 2. Create order on backend
      const orderRes = await fetch(`${API}/user/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ planId: plan.id, billingType }),
      })
      const orderData = await orderRes.json()
      if (!orderRes.ok) throw new Error(orderData.message || 'Could not create order')

      // 3. Open Razorpay checkout
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: RAZORPAY_KEY,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'Fyncly',
          description: `${plan.name} Plan — ${getPlanCredits(plan)} Reports`,
          order_id: orderData.orderId,
          prefill: { name: user.name, email: user.email },
          theme: { color: '#f5c518' },
          handler: async (response) => {
            try {
              // 4. Verify payment on backend
              const verifyRes = await fetch(`${API}/user/verify-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  planId: plan.id,
                  billingType,
                }),
              })
              const verifyData = await verifyRes.json()
              if (!verifyRes.ok) throw new Error(verifyData.message || 'Payment verification failed')

              // 5. Sync user in localStorage
              localStorage.setItem('user', JSON.stringify(verifyData.user))
              showToast('success', `You've been upgraded to the ${plan.name} plan with ${getPlanCredits(plan)} report credits. Redirecting to your dashboard…`)
              resolve()
            } catch (err) {
              reject(err)
            }
          },
          modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
        })
        rzp.open()
      })
    } catch (err) {
      if (err.message !== 'Payment cancelled') {
        showToast('error', err.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-14 px-4">

      {/* Toast Popup */}
      {toast && <Toast type={toast.type} message={toast.message} onClose={closeToast} />}

      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#3B6EE8] bg-blue-50 px-3 py-1.5 rounded-full">
            Upgrade Plan
          </span>
          <h1 className="text-4xl font-bold text-gray-900 mt-4 mb-3">Choose the right plan</h1>
          <p className="text-gray-500 max-w-xl mx-auto mb-6">
            Start free with 1 report. Upgrade anytime to unlock more reports and advanced features.
          </p>
          <div className="flex items-center justify-center">
            <div className="bg-white border border-gray-200 rounded-full p-1 flex shadow-sm">
              <button
                onClick={() => setBillingType('monthly')}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${billingType === 'monthly' ? 'bg-blue-600 text-white shadow' : 'text-gray-500 hover:text-gray-800'}`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingType('annual')}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${billingType === 'annual' ? 'bg-blue-600 text-white shadow' : 'text-gray-500 hover:text-gray-800'}`}
              >
                One-time
              </button>
            </div>
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map(plan => {
            const isCurrent = user.plan === plan.id
            const isLoading = loading === plan.id
            return (
              <div key={plan.id}
                className={`relative bg-white rounded-2xl border-2 ${plan.color} p-6 flex flex-col hover:shadow-lg transition-shadow`}>
                {plan.popular && !isCurrent && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-[#f5c518] text-black text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
                      Most Popular
                    </span>
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute -top-3 right-4">
                    <span className="bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
                      Current
                    </span>
                  </div>
                )}

                <div className="mb-5">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${plan.badge}`}>{plan.name}</span>
                </div>

                <div className="mb-5">
                  {plan.id === 'free' ? (
                    <p className="text-3xl font-bold text-gray-900">Free</p>
                  ) : (
                    <div className="flex items-end gap-1">
                      <span className="text-lg font-semibold text-gray-500">₹</span>
                      <span className="text-3xl font-bold text-gray-900">{getPlanPrice(plan).toLocaleString('en-IN')}</span>
                      <span className="text-gray-400 text-sm mb-0.5">{billingType === 'monthly' ? '/month' : '/one-time'}</span>
                    </div>
                  )}
                  <p className="text-gray-500 text-sm mt-1">
                    <span className="font-semibold text-gray-800">{getPlanCredits(plan)}</span> report{getPlanCredits(plan) > 1 ? 's' : ''}
                  </p>
                </div>

                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleUpgrade(plan)}
                  disabled={isCurrent || plan.id === 'free' || !!loading}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all ${isCurrent ? 'bg-green-100 text-green-600 cursor-default' : plan.btn
                    } disabled:opacity-60`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Processing…
                    </span>
                  ) : isCurrent ? '✓ Current Plan' : plan.id === 'free' ? 'Free' : `Pay ₹${getPlanPrice(plan).toLocaleString('en-IN')}${billingType === 'monthly' ? '/mo' : ''}`}
                </button>
              </div>
            )
          })}
        </div>

        <p className="text-center text-gray-400 text-xs mt-8">
          Secured by Razorpay · {billingType === 'monthly' ? 'Monthly subscription' : 'One-time payment'} · Credits valid forever
        </p>
      </div>
    </div>
  )
}
