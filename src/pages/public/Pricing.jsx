// Pricing.jsx — public page with direct Razorpay checkout on "Buy now"
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, ChevronRight, Loader2, X } from "lucide-react";

const API = "http://localhost:5000/api";
const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID;

// Dynamically load Razorpay script
const loadRazorpay = () =>
  new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

export default function Pricing() {
  const navigate = useNavigate();
  const [pricing, setPricing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(1);
  const [billingType, setBillingType] = useState('annual')
  const [payLoading, setPayLoading] = useState(null); // planId being processed
  const [popup, setPopup] = useState(null); // { type: 'error'|'success', message: string }

  const showPopup = (type, message) => setPopup({ type, message });
  const closePopup = () => setPopup(null);

  useEffect(() => {
    fetch(`${API}/admin/pricing`)
      .then(r => r.json())
      .then(d => setPricing(d.pricing || null))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  // Build plan list — prices/limits from admin API with fallback defaults
  const fmtLoanLimit = (planId) => {
    const cfg = pricing?.[planId];
    if (!cfg) return planId === 'enterprise' ? 'Unlimited loans' : null;
    if (cfg.loanLimit == null) return 'Unlimited loans';
    return `Loans up to ₹${Number(cfg.loanLimit).toLocaleString('en-IN')}`;
  };
  const fmtMaxYears = (planId, fallback) => {
    const cfg = pricing?.[planId];
    const yrs = cfg?.maxYears ?? fallback;
    return `Up to ${yrs} projection year${yrs !== 1 ? 's' : ''}`;
  };

  const plans = [
    {
      id: "free",
      tag: "FREE",
      name: "Free",
      price: pricing?.free?.priceINR ?? 0,
      credits: pricing?.free?.credits ?? 1,
      desc: "Try Fyncly at no cost",
      badge: "",
      features: [
        `${pricing?.free?.credits ?? 1} Project Report`,
        fmtMaxYears('free', 3),
        fmtLoanLimit('free'),
        "1 PDF Download",
        "Basic Support",
      ].filter(Boolean),
      btn: "Free Plan",
      isFree: true,
    },
    {
      id: "starter",
      tag: "STANDARD",
      name: "Starter",
      price: billingType === 'monthly' ? (pricing?.starter?.monthlyPriceINR ?? 299) : (pricing?.starter?.priceINR ?? 1999),
      credits: pricing?.starter?.credits ?? 5,
      desc: "For individuals and small business owners",
      badge: "MOST POPULAR",
      features: [
        `${pricing?.starter?.credits ?? 5} Project Reports`,
        fmtMaxYears('starter', 5),
        fmtLoanLimit('starter'),
        "Unlimited PDF Downloads",
        "Email Support",
        "Standard Templates",
      ].filter(Boolean),
      btn: "Buy now",
      isFree: false,
    },
    {
      id: "pro",
      tag: "TEAM",
      name: "Pro",
      price: billingType === 'monthly' ? (pricing?.pro?.monthlyPriceINR ?? 499) : (pricing?.pro?.priceINR ?? 3999),
      credits: pricing?.pro?.credits ?? 10,
      desc: "Up to 10 reports for growing businesses",
      badge: "",
      features: [
        `${pricing?.pro?.credits ?? 10} Project Reports`,
        fmtMaxYears('pro', 7),
        fmtLoanLimit('pro'),
        "Unlimited PDF Downloads",
        "Priority Support",
        "All Templates",
      ].filter(Boolean),
      btn: "Buy now",
      isFree: false,
    },
    {
      id: "enterprise",
      tag: "ENTERPRISE",
      name: "Enterprise",
      price: billingType === 'monthly' ? (pricing?.enterprise?.monthlyPriceINR ?? 999) : (pricing?.enterprise?.priceINR ?? 5999),
      credits: pricing?.enterprise?.credits ?? 30,
      desc: "For large organisations with high volume",
      badge: "",
      features: [
        `${pricing?.enterprise?.credits ?? 30} Project Reports`,
        fmtMaxYears('enterprise', 10),
        fmtLoanLimit('enterprise'),
        "Unlimited PDF Downloads",
        "Dedicated Support",
        "All Templates",
        "Custom Branding",
      ].filter(Boolean),
      btn: "Buy now",
      isFree: false,
    },
  ];

  const handleBuy = async (plan) => {
    if (plan.isFree) return;
    setPopup(null);

    // Must be logged in
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!token || !user) {
      // Save intended plan so Upgrade page can pre-select it after login
      sessionStorage.setItem("pendingPlan", plan.id);
      navigate("/login");
      return;
    }

    setPayLoading(plan.id);
    try {
      // 1. Load Razorpay script
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Razorpay failed to load. Check your internet connection.");

      // 2. Create order on backend
      const orderRes = await fetch(`${API}/user/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ planId: plan.id, billingType }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.message || "Could not create order");

      // 3. Open Razorpay checkout
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: RAZORPAY_KEY,
          amount: orderData.amount,
          currency: orderData.currency,
          name: "Fyncly",
          description: `${plan.name} Plan — ${plan.credits} Reports`,
          order_id: orderData.orderId,
          prefill: { name: user.name, email: user.email, contact: user.phone || "" },
          theme: { color: "#0aaa4aff" },
          method: { upi: 1, card: 1, netbanking: 1, wallet: 1 },
          config: {
            display: {
              blocks: {
                upi_block: {
                  name: "Pay via UPI",
                  instruments: [{ method: "upi" }],
                },
                other: {
                  name: "Other Payment Methods",
                  instruments: [
                    { method: "card" },
                    { method: "netbanking" },
                    { method: "wallet" },
                    { method: "paylater" },
                  ],
                },
              },
              sequence: ["block.upi_block", "block.other"],
              preferences: { show_default_blocks: false },
            },
          },
          handler: async (response) => {
            try {
              // 4. Verify payment on backend
              const verifyRes = await fetch(`${API}/user/verify-payment`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  planId: plan.id,
                  billingType,
                }),
              });
              const verifyData = await verifyRes.json();
              if (!verifyRes.ok) throw new Error(verifyData.message || "Payment verification failed");

              // 5. Update local user cache & show success
              localStorage.setItem("user", JSON.stringify(verifyData.user));
              const returnTo = sessionStorage.getItem('upgradeReturn')
              if (returnTo) sessionStorage.removeItem('upgradeReturn')
              showPopup("success", `🎉 Successfully upgraded to ${plan.name}! Redirecting…`);
              setTimeout(() => navigate(returnTo || "/dashboard"), 2000);
              resolve();
            } catch (err) { reject(err); }
          },
          modal: { ondismiss: () => reject(new Error("Payment cancelled")) },
        });
        rzp.open();
      });
    } catch (err) {
      if (err.message !== "Payment cancelled") showPopup("error", err.message);
    } finally {
      setPayLoading(null);
    }
  };

  return (
    <section className="w-full bg-[#f5f5f5] py-20 px-6 relative overflow-hidden">
      <div className="max-w-6xl mx-auto">

        {/* Error / Success Popup */}
        {popup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.45)' }}>
            <div className={`relative w-full max-w-sm bg-white rounded-2xl shadow-2xl p-7 text-center animate-[fadeIn_0.2s_ease]`}>
              <button
                onClick={closePopup}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition"
              >
                <X size={18} />
              </button>

              <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl ${popup.type === 'success' ? 'bg-green-50' : 'bg-red-50'
                }`}>
                {popup.type === 'success' ? '🎉' : '⚠️'}
              </div>

              <h3 className={`text-lg font-bold mb-2 ${popup.type === 'success' ? 'text-green-700' : 'text-red-700'
                }`}>
                {popup.type === 'success' ? 'Payment Successful!' : 'Payment Failed'}
              </h3>

              <p className="text-gray-600 text-sm leading-6">{popup.message}</p>

              {popup.type === 'error' && (
                <button
                  onClick={closePopup}
                  className="mt-5 px-6 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-700 transition cursor-pointer"
                >
                  Try Again
                </button>
              )}
            </div>
          </div>
        )}

        {/* Heading */}
        <div className="text-center mb-14">
          <h1 className="text-5xl md:text-6xl font-bold text-[#111] leading-tight">
            Simple, <span className="text-blue-600">Scalable Pricing</span>
          </h1>
          <p className="text-gray-500 mt-5 max-w-3xl mx-auto text-lg leading-8">
            High-quality bank-ready reports for any scale. Start free — upgrade anytime.
          </p>
        </div>

        {/* Billing toggle */}
        <div className="flex items-center justify-center mb-10">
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

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-24 gap-3 text-gray-400">
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Loading plans…
          </div>
        )}

        {/* Cards — 2-column grid (old style) */}
        {!loading && (
          <div className="grid md:grid-cols-2 gap-8">
            {plans.map((plan, index) => {
              const isSelected = selectedPlan === index;
              const isProcessing = payLoading === plan.id;

              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(index)}
                  className={`bg-white rounded-3xl shadow-sm p-6 relative transition-all duration-300 cursor-pointer ${isSelected
                      ? "ring-2 ring-yellow-400 shadow-lg scale-[1.01]"
                      : "hover:shadow-md hover:scale-[1.005]"
                    }`}
                >
                  {/* Most Popular badge */}
                  {plan.badge && (
                    <span className="absolute -top-3 left-6 bg-blue-500 text-white text-xs font-semibold px-3 py-1 rounded-md shadow">
                      {plan.badge}
                    </span>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">

                    {/* Left Side */}
                    <div className="md:border-r md:pr-6">
                      <span className="text-[11px] px-3 py-1 rounded-md border text-gray-400 font-medium">
                        {plan.tag}
                      </span>

                      <h3 className="text-xl font-semibold mt-4 text-[#111]">{plan.name}</h3>

                      {plan.isFree ? (
                        <p className="text-5xl font-bold mt-3 text-[#111]">Free</p>
                      ) : (
                        <h4 className="text-5xl font-bold mt-3 text-[#111]">
                          ₹{plan.price.toLocaleString("en-IN")}
                          <span className="text-sm text-gray-400 font-normal">{billingType === 'monthly' ? '/month' : '/one-time'}</span>
                        </h4>
                      )}

                      <p className="text-gray-500 text-sm mt-1">
                        <span className="font-semibold text-gray-700">{plan.credits}</span>{" "}
                        report{plan.credits > 1 ? "s" : ""}
                      </p>

                      <p className="text-gray-400 text-sm mt-3 leading-6">{plan.desc}</p>

                      <button
                        onClick={(e) => { e.stopPropagation(); handleBuy(plan); }}
                        disabled={plan.isFree || isProcessing}
                        className={`mt-6 px-5 py-3 rounded-xl flex items-center gap-2 text-sm font-medium transition-all duration-300 ${plan.isFree
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : isProcessing
                              ? "bg-gray-200 text-gray-500 cursor-wait"
                              : isSelected
                                ? "bg-black text-white hover:bg-gray-800"
                                : "bg-yellow-400 text-black hover:bg-yellow-500"
                          }`}
                      >
                        {isProcessing ? (
                          <><Loader2 size={15} className="animate-spin" /> Processing…</>
                        ) : (
                          <>{plan.btn}{!plan.isFree && <ChevronRight size={16} />}</>
                        )}
                      </button>
                    </div>

                    {/* Right Side — Features */}
                    <div className="space-y-4 pt-1">
                      {plan.features.map((item, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          <CheckCircle size={16} className="text-blue-500 flex-shrink-0" />
                          <span className="text-gray-700">{item}</span>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer note */}
        {!loading && (
          <p className="text-center text-gray-400 text-xs mt-10">
            Secured by Razorpay · {billingType === 'monthly' ? 'Monthly subscription' : 'All paid plans are one-time payments'} · Credits never expire
          </p>
        )}

      </div>
    </section>
  );
}