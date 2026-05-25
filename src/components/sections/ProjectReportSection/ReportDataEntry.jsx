// ReportDataEntry.jsx
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  ArrowLeft,
  ArrowRight,
  Wrench,
  TrendingUp,
  Palette,
  CheckCircle2,
  FileText,
  Loader2,
  User,
  Share2,
  CreditCard,
  Plus,
  Trash2,
  Download,
  Lock
} from "lucide-react";
import html2pdf from "html2pdf.js";
import ReportTemplates, { TemplateMiniPreview } from "./ReportTemplates";
import { PLAN_YEAR_LIMITS, PLAN_LOAN_LIMITS, PLAN_LOAN_LABEL, getYearOptions } from "../../../lib/planConfig";

const API = "http://localhost:5000/api";

const steps = [
  "Business Details",
  "Project Cost & Investment Details",
  "Financial Projection & Report Generation",
  "Customize Report",
];

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir",
  "Ladakh","Lakshadweep","Puducherry",
];

const EMPTY_FORM = {
  // Step 1 — Business Information
  reportName: "", entityName: "", brandName: "",
  address: "", district: "", state: "", pincode: "",
  email: "", phone: "", pan: "",
  gstNumber: "", udyamNumber: "", dateOfEstablishment: "",
  constitution: "",
  // Step 1 — Business Activity
  natureOfBusiness: "", industry: "",
  mainProducts: "", businessDescription: "",
  businessStatus: "", employees: "", shopArea: "", monthlyRent: "",
  businessType: "",
  // Step 1 — Key Person Details
  keyPersonName: "", fatherName: "", gender: "", category: "General",
  aadhaarNumber: "", keyPersonPan: "", qualification: "", experience: "",
  keyPersonAddress: "",
  // Step 1 — Loan Requirement
  loanType: "", totalProjectCost: "", loanAmount: "",
  promoterContribution: "", subsidyExpected: "",
  moratoriumPeriod: "", loanTenure: "",
  // Step 2 — Fixed Capital Investment
  fixedAssets: [],
  // Step 2 — Monthly Operational Expense
  opRent: "", opSalary: "", opElectricity: "", opGas: "", opRawMaterials: "", opMarketing: "",
  // Step 2 — Revenue Estimation
  avgDailyCustomers: "", avgBillValue: "", annualRevenueGrowth: "",
  // legacy (kept for backward compat with existing reports)
  businessRequirements: [],
  landCost: "", regFees: "", construction: "",
  machinery: "", auxiliary: "", installation: "",
  // Step 3 — Revenue & Growth
  projectedMonthlySales: "", salesGrowthAnnual: "", otherIncomeMonthly: "", peakSeasonMultiplier: "",
  // Step 3 — Profitability & Expenses
  grossProfitPct: "", operatingExpensePct: "", netProfitPct: "", incomeTaxPct: "",
  staffCostMonthly: "", rentUtilitiesMonthly: "", marketingBudgetPct: "", contingencyFundPct: "",
  // Step 3 — Debt & Asset Management
  loanInterestRate: "", loanTenureYears: "", moratoriumPeriodMonths: "", depreciationRatePct: "",
  workingCapitalCycleDays: 60,
  // legacy (kept for report template compat)
  salesY1: "", growthRate: "", utilization: "",
  rawMaterial: "", labor: "", utility: "",
  expensePeriod: "Monthly",
  expenseSalary: "", expenseRent: "", expenseMaintenance: "", expenseFuel: "", expenseStationery: "", expenseInternet: "",
  revenueSalesUnits: "", revenuePricePerUnit: "",
  projectionYears: 3,
  // Step 4
  template: "Professional", colorTheme: "#1763ff",
};

export default function ReportDataEntry() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [hasDownloaded, setHasDownloaded] = useState(false);
  const [isReEdit, setIsReEdit] = useState(false); // true = editing existing report, no credit cost
  const [userInfo, setUserInfo] = useState(null);
  const [checkingCredits, setCheckingCredits] = useState(true);
  const [pricingConfig, setPricingConfig] = useState(null);
  const reportRef = useRef(null);
  const pdfWrapperRef = useRef(null);
  const editReportIdRef = useRef(null); // stores DB id when editing an existing report
  const submittedReportIdRef = useRef(null); // stores DB id of the just-submitted report

  // ── Fetch live credits from server ──
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    fetch(`${API}/user/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        // /api/user/me returns { user: {...} }
        const userData = d.user || d;
        setUserInfo(userData);
        // Keep localStorage in sync
        if (d.user) localStorage.setItem("user", JSON.stringify(d.user));
      })
      .catch(() => {
        // Network failure only — fall back to localStorage
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        setUserInfo(u);
      })
      .finally(() => setCheckingCredits(false));
    // Fetch live pricing config so admin-edited year limits are respected
    fetch(`${API}/pricing`)
      .then(r => r.json())
      .then(d => setPricingConfig(d.pricing || null))
      .catch(() => { });
  }, []);

  // ── Pre-fill form if user clicked Edit from Dashboard, or restore after payment ──
  useEffect(() => {
    // Restore after returning from payment (user clicked "View Full Report" → paid → came back)
    const previewStored = sessionStorage.getItem("previewReport");
    if (previewStored) {
      try {
        const saved = JSON.parse(previewStored);
        const { id, ...formFields } = saved;
        setForm(prev => ({ ...prev, ...formFields }));
        setIsReEdit(true);
        editReportIdRef.current = id || null;
        submittedReportIdRef.current = id || null;
        setSubmitted(true);
        sessionStorage.removeItem("previewReport");
        return;
      } catch (_) { }
    }

    // Pre-fill form if user clicked Edit from Dashboard
    const stored = sessionStorage.getItem("editReport");
    if (stored) {
      try {
        const report = JSON.parse(stored);
        // Save the report ID in a ref (not in form) so handleSubmit can use PUT
        editReportIdRef.current = report.id || null;
        // Strip DB-only fields before putting into form state
        const { id, userId, user, createdAt, updatedAt, status, ...formFields } = report;
        setForm(prev => ({ ...prev, ...formFields }));
        setIsReEdit(true);
        sessionStorage.removeItem("editReport");
      } catch (_) { }
    }
  }, []);

  const handleDownload = async () => {
    const element = reportRef.current;
    const wrapper = pdfWrapperRef.current;
    if (!element || !wrapper || downloading) return;

    setDownloading(true);

    // Bring wrapper fully on-screen so html2canvas can paint it
    wrapper.style.position = 'fixed';
    wrapper.style.top = '0px';
    wrapper.style.left = '0px';
    wrapper.style.opacity = '1';
    wrapper.style.zIndex = '9999';
    wrapper.style.pointerEvents = 'none';

    // Double rAF guarantees the browser has committed the new styles to pixels before
    // html2canvas runs — a single setTimeout(150) is not reliable for complex templates
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );
    // Extra buffer for financial tables / many-page renders
    await new Promise(r => setTimeout(r, 350));

    const opt = {
      margin: 0,
      filename: `${form.entityName || 'Project'}_Report.pdf`,
      image: { type: 'jpeg', quality: 0.95 },
      html2canvas: {
        scale: 1.5,          // scale:2 can exceed browser canvas size limits on long reports
        useCORS: true,
        allowTaint: false,
        logging: false,
        scrollX: 0,
        scrollY: 0,
      },
      jsPDF: { unit: 'pt', format: 'a4', orientation: 'portrait' },
    };

    try {
      await html2pdf().from(element).set(opt).save();
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      wrapper.style.left = '-9999px';
      wrapper.style.opacity = '0';
      wrapper.style.zIndex = '-1';
      setDownloading(false);
      setHasDownloaded(true);
    }
  };

  const upd = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Per-step validation — returns error string or null
  const validateStep = (step) => {
    if (step === 0) {
      if (!form.entityName.trim()) return "Please enter the Firm / Company Name.";
      if (!form.constitution) return "Please select a Business Constitution.";
      if (!form.loanType) return "Please select a Loan Type.";
      // Loan amount plan check
      const plan = userInfo?.plan || 'free';
      const loanLimit = PLAN_LOAN_LIMITS[plan];
      const loanVal = parseFloat(form.loanAmount) || 0;
      if (loanLimit !== Infinity && loanVal > loanLimit) {
        return `Your ${plan} plan only supports loans up to ${PLAN_LOAN_LABEL[plan]}. Please upgrade or enter a smaller loan amount.`;
      }
    }
    if (step === 1) {
      if (form.fixedAssets.length === 0)
        return "Please add at least one fixed asset in Section 1: Fixed Capital Investment.";
    }
    if (step === 2) {
      if (!form.projectedMonthlySales) return "Please enter the Projected Monthly Sales.";
    }
    return null;
  };

  const next = () => {
    const err = validateStep(activeStep);
    if (err) { setSubmitError(err); return; }
    setSubmitError("");
    if (activeStep === 3) return handleSubmit();
    setActiveStep((p) => Math.min(p + 1, 3));
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const prev = () => {
    setSubmitError("");
    setActiveStep((p) => Math.max(p - 1, 0));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleSubmit = async () => {
    if (!form.entityName.trim()) {
      setSubmitError("Entity Legal Name is required.");
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const token = localStorage.getItem("token");
      // Always strip DB-only fields before sending — prevents duplicate key / validation errors
      const { id, userId, user, createdAt, updatedAt, status, ...payload } = form;

      let res;
      if (isReEdit && editReportIdRef.current) {
        // Editing existing report — use PUT, no credit deducted
        res = await fetch(`${API}/reports/${editReportIdRef.current}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        });
      } else {
        // New report — use POST, credit will be deducted
        res = await fetch(`${API}/reports`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit report");
      // Only deduct a credit on the FIRST submission — re-edits are free; 0-credit users don't go negative
      if (!isReEdit) {
        const cached = JSON.parse(localStorage.getItem("user") || "{}");
        if (cached) {
          if ((cached.reportCredits ?? 0) > 0) {
            cached.reportCredits = cached.reportCredits - 1;
          }
          cached.reportsCreated = (cached.reportsCreated ?? 0) + 1;
          localStorage.setItem("user", JSON.stringify(cached));
        }
        // Keep userInfo in sync so liveCredits is correct on the success screen
        setUserInfo(prev => {
          if (!prev) return prev;
          const had = (prev.reportCredits ?? 0) > 0;
          return {
            ...prev,
            reportCredits:  had ? Math.max(0, (prev.reportCredits ?? 0) - 1) : (prev.reportCredits ?? 0),
            reportsCreated: (prev.reportsCreated ?? 0) + 1,
          };
        });
      }
      submittedReportIdRef.current = data.report?.id || null;
      editReportIdRef.current = null;
      setIsReEdit(false);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading while fetching credits ───────────────────────────────────────
  if (checkingCredits) {
    return (
      <section className="min-h-screen bg-[#f6f6f8] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 size={36} className="animate-spin text-[#1763ff] mx-auto" />
          <p className="text-gray-500 text-sm font-medium">Checking your credits…</p>
        </div>
      </section>
    );
  }

  // ── Credits state ─────────────────────────────────────────────────────────
  const liveCredits = userInfo?.reportCredits ?? 0;
  const livePlan    = userInfo?.plan || "free";
  const isFreeUser  = livePlan === "free" || (userInfo?.totalCreditsGranted ?? liveCredits) <= 1;

  // ── Unified render ─────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Success screen ───────────────────────────────────────────────── */}
      {submitted && (
        <section className="min-h-screen bg-[#f6f6f8] py-12 px-4 flex justify-center">
          <div className="max-w-[800px] w-full">
            {/* Banner */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#ebf8f0] flex items-center justify-center shrink-0">
                <CheckCircle2 className="text-[#0e8a43]" size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#0e8a43]">Great work! Your report is ready.</h2>
                <p className="text-gray-600 text-[15px] mt-0.5">Your Project Is Ready</p>
              </div>
            </div>

            {/* Download / Upgrade banner */}
            {liveCredits <= 0 ? (
              /* ── 0-credit user: prompt upgrade ── */
              <div className="bg-gradient-to-r from-[#1763ff] to-[#6d4cff] rounded-[20px] p-8 mb-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <p className="text-blue-200 text-[11px] font-bold tracking-[0.1em] mb-1.5 uppercase">Report Saved</p>
                  <h2 className="text-[26px] font-bold text-white leading-tight">Upgrade to Download Full Report</h2>
                  <p className="text-blue-100 text-sm mt-1">Your data is saved. Upgrade to unlock and download the complete PDF.</p>
                </div>
                <button
                  onClick={() => navigate("/upgrade")}
                  className="flex items-center gap-2 bg-[#ffe100] hover:brightness-95 text-black px-6 py-3 rounded-xl text-sm font-bold transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  ⚡ Upgrade Plan
                </button>
              </div>
            ) : !(isFreeUser && hasDownloaded) ? (
              /* ── Show download button: always for paid users, first-time only for free ── */
              <div className="bg-[#1a1a1a] rounded-[20px] p-8 mb-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <p className="text-gray-400 text-[11px] font-bold tracking-[0.1em] mb-1.5 uppercase">Your Report</p>
                  <h2 className="text-[26px] font-bold text-white leading-tight">Download Your Project Report</h2>
                  <p className="text-gray-400 text-sm mt-1">
                    {isFreeUser
                      ? "Your free report is ready — download it as a PDF."
                      : `Credits remaining: ${liveCredits} — download anytime.`}
                  </p>
                </div>
                <button onClick={handleDownload} disabled={downloading} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-3 rounded-xl text-sm font-medium transition-colors border border-white/10 cursor-pointer disabled:opacity-60">
                  {downloading ? <><Loader2 size={18} className="animate-spin" /> Generating PDF…</> : <><Download size={18} /> Download Report</>}
                </button>
              </div>
            ) : (
              /* ── Free user already downloaded: show upgrade CTA ── */
              <div className="bg-gradient-to-r from-[#1763ff] to-[#6d4cff] rounded-[20px] p-8 mb-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <p className="text-blue-200 text-[11px] font-bold tracking-[0.1em] mb-1.5 uppercase">Free Download Used</p>
                  <h2 className="text-[26px] font-bold text-white leading-tight">Want to download again?</h2>
                  <p className="text-blue-100 text-sm mt-1">Upgrade your plan to unlock more downloads.</p>
                </div>
                <button
                  onClick={() => navigate("/upgrade")}
                  className="flex items-center gap-2 bg-[#ffe100] hover:brightness-95 text-black px-6 py-3 rounded-xl text-sm font-bold transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  ⚡ Upgrade Plan
                </button>
              </div>
            )}

            {/* Extra upgrade nudge: only for free users who've downloaded and have 0 credits */}
            {isFreeUser && hasDownloaded && liveCredits <= 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-6 flex items-center gap-3">
                <span className="text-amber-500 text-xl">⚠️</span>
                <p className="text-amber-800 text-sm">
                  You've used your <span className="font-semibold">free trial credit</span>. Upgrade to create and download more reports.
                </p>
              </div>
            )}

            {/* ── Blurred PDF preview — 0-credit users only ── */}
            {liveCredits <= 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-6 shadow-sm">
                {/* Preview header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-[#1763ff]">
                      <FileText size={16} />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">Report Preview</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">Pages 1–4 visible · Remaining pages locked</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                    <Lock size={10} />
                    Locked
                  </span>
                </div>

                {/*
                  Two-layer preview.
                  overflow:hidden clips VISUAL output, not layout.
                  At scale 0.68, page-N visual bottom = N × 1123 × 0.68.
                  Page-4 visual bottom = 4 × 1123 × 0.68 ≈ 3054px.

                  Layer A (bottom, blurred): full report, filter:blur(10px), always visible.
                  Layer B (top, clear):      full report, no blur, height=3054px → clips exactly at page-4 end.
                  Outer container 3600px:   3054px clear + 546px blurred lock zone.
                */}
                <div className="relative bg-slate-100" style={{ height: '3600px', overflow: 'hidden' }}>

                  {/* LAYER A — full report, blurred */}
                  <div
                    className="pointer-events-none select-none absolute inset-x-0 top-0"
                    style={{
                      transform: 'scale(0.68)',
                      transformOrigin: 'top center',
                      width: '794px',
                      marginLeft: 'auto',
                      marginRight: 'auto',
                      filter: 'blur(10px)',
                    }}
                  >
                    <ReportTemplates form={form} />
                  </div>

                  {/*
                    LAYER B — clear, height = 4 pages × 1123px × 0.68 = 3054px.
                    overflow:hidden clips visual output at exactly page-4 end.
                    Below this the blurred Layer A is exposed.
                  */}
                  <div
                    className="pointer-events-none select-none absolute inset-x-0 top-0"
                    style={{ height: `${Math.round(4 * 1123 * 0.68)}px`, overflow: 'hidden' }}
                  >
                    <div
                      style={{
                        transform: 'scale(0.68)',
                        transformOrigin: 'top center',
                        width: '794px',
                        marginLeft: 'auto',
                        marginRight: 'auto',
                      }}
                    >
                      <ReportTemplates form={form} />
                    </div>
                    {/* Gradient at bottom of clear zone — fades into blurred layer below */}
                    <div
                      className="absolute inset-x-0 bottom-0 pointer-events-none"
                      style={{
                        height: '480px',
                        background: 'linear-gradient(to bottom, transparent 0%, rgba(248,250,252,0.6) 50%, rgba(248,250,252,0.92) 85%, #f8fafc)',
                      }}
                    />
                  </div>

                  {/* Lock icon + "View Full Report" CTA — sits in the blurred zone below page 4 */}
                  <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center pb-16 gap-5">
                    <div className="w-16 h-16 rounded-2xl bg-white shadow-lg border border-slate-200 flex items-center justify-center">
                      <Lock size={28} className="text-[#1763ff]" />
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-slate-900 text-[20px]">Full Report is Locked</p>
                      <p className="text-slate-500 text-[14px] mt-1.5">Upgrade your plan to view &amp; download the complete PDF</p>
                    </div>
                    <button
                      onClick={() => {
                        sessionStorage.setItem('previewReport', JSON.stringify({ ...form, id: submittedReportIdRef.current }))
                        sessionStorage.setItem('upgradeReturn', '/createprojectreport')
                        navigate('/upgrade')
                      }}
                      className="flex items-center gap-2.5 px-8 py-4 bg-[#1763ff] hover:bg-blue-700 text-white font-bold text-[15px] rounded-xl transition shadow-xl shadow-blue-200/50 cursor-pointer"
                    >
                      <CreditCard size={18} />
                      View Full Report
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Edit section — visible for paid users always, hidden for free users after download */}
            {liveCredits > 0 && !(isFreeUser && hasDownloaded) && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-5">Edit Your Report Details</h3>
                <div className="space-y-3">
                  {[
                    { num: "01", title: "Business Details", desc: "Enter your business's legal, operational, and registration details." },
                    { num: "02", title: "Project Cost", desc: "Enter the estimated costs required to set up and operate your project." },
                    { num: "03", title: "Financial Projections", desc: "Estimate your business's future revenue, expenses, and profitability." },
                    { num: "04", title: "Customize Report", desc: "Customize your report by selecting the sections, format, and details to include." },
                  ].map((step, i) => (
                    <div key={i} className="bg-white rounded-2xl p-5 flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-xl bg-[#f0f4ff] text-[#1763ff] font-semibold text-[15px] flex items-center justify-center shrink-0">
                          {step.num}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 text-[15px]">{step.title}</h4>
                          <p className="text-gray-500 text-[14px] mt-0.5">{step.desc}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => { setSubmitted(false); setActiveStep(i); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                        className="text-[#1763ff] font-semibold text-[14px] hover:underline px-4 py-2"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* ── Form ─────────────────────────────────────────────────────────── */}
      {!submitted && (
        <section className="min-h-screen bg-[#f6f6f8] relative overflow-hidden px-4 md:px-8 pb-8 pt-4">
          {/* striped bg */}
          <div className="absolute inset-0 opacity-40 pointer-events-none bg-[linear-gradient(to_right,#eaeaea_1px,transparent_1px)] bg-[size:40px_40px]" />

          <div className="relative max-w-[1280px] mx-auto">
            <h1 className="text-[34px] md:text-[44px] font-bold tracking-[-0.03em] text-[#1a1a1a] mb-7">
              {steps[activeStep]}
            </h1>

            {/* stepper */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              {steps.map((item, i) => (
                <button
                  key={i}
                  onClick={() => { setActiveStep(i); window.scrollTo({ top: 0, behavior: "instant" }); }}
                  className={`h-[52px] rounded-full px-4 flex items-center gap-3 text-[13px] md:text-[14px] border transition-all
                  ${activeStep === i
                      ? "bg-white border-transparent shadow-sm text-black font-semibold"
                      : "border-[#ececec] text-[#8d8d8d] bg-white/60"
                    }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold
                  ${activeStep === i
                      ? "bg-[#1763ff] text-white"
                      : i < activeStep
                        ? "bg-[#16a34a] text-white"
                        : "bg-[#efefef] text-[#777]"
                    }`}>
                    {i < activeStep ? "✓" : i + 1}
                  </span>
                  <span className="truncate">{item}</span>
                </button>
              ))}
            </div>

            {/* panels */}
            {activeStep === 0 && <BusinessStep form={form} upd={upd} userInfo={userInfo} pricingConfig={pricingConfig} />}
            {activeStep === 1 && <ProjectCostStep form={form} upd={upd} />}
            {activeStep === 2 && <FinanceStep form={form} upd={upd} userInfo={userInfo} pricingConfig={pricingConfig} />}
            {activeStep === 3 && <CustomizeStep form={form} upd={upd} setShowPreview={setShowPreview} />}

            {/* error */}
            {submitError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                {submitError}
              </div>
            )}

            {/* footer buttons */}
            <div className="flex items-center justify-between mt-10">
              <button
                onClick={prev}
                disabled={activeStep === 0}
                className="flex items-center gap-2 text-[14px] text-[#333] disabled:opacity-30"
              >
                <ArrowLeft size={16} />
                Back to Previous Step
              </button>

              <button
                onClick={next}
                disabled={submitting}
                className="h-[48px] px-6 rounded-full bg-[#ffe100] hover:brightness-95 text-black font-semibold text-[14px] flex items-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <><Loader2 size={16} className="animate-spin" /> Submitting…</>
                ) : activeStep === 3 ? (
                  "Submit Report"
                ) : (
                  <>Save & Continue <ArrowRight size={16} /></>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* PDF render target — ALWAYS in DOM so refs are never null */}
      <div ref={pdfWrapperRef} style={{ position: 'fixed', top: 0, left: '-9999px', width: '794px', zIndex: -1, pointerEvents: 'none', opacity: 0 }}>
        <ReportTemplates form={form} ref={reportRef} />
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-bold text-lg">Report Preview — <span className="text-[#1763ff] font-semibold">{form.template}</span></h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-sm font-semibold px-4 py-2 rounded-xl bg-green-800 text-white hover:bg-[#1251dd] transition cursor-pointer"
                >
                  ✓ Choose This Template
                </button>
                <button onClick={() => setShowPreview(false)} className="w-8 h-8 rounded-full bg-red-100 hover:bg-red-200 text-red-500 flex items-center justify-center transition cursor-pointer" title="Close">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto bg-gray-100 flex justify-center">
              <div className="scale-[0.85] origin-top shadow-xl">
                <ReportTemplates form={form} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ─────────────── reusable ─────────────── */

function Card({ icon, title, desc, children }) {
  return (
    <div className="bg-white rounded-2xl p-5 md:p-7 mb-6 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
      <div className="flex gap-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#f0ebff] text-[#6d4cff] flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="text-[26px] font-semibold text-[#1f1f1f] leading-none">{title}</h2>
          <p className="text-[13px] text-[#7d7d7d] mt-2">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Field({ label, placeholder, select, options = [], value, onChange, required, numeric, textarea, date }) {
  const baseClass =
    "w-full rounded-[8px] bg-[#f2f3f5] px-4 text-[14px] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#1763ff]/40 border border-transparent focus:border-[#1763ff]/30 transition placeholder-[#aaa]";
  return (
    <div>
      <label className="block text-[10px] font-bold tracking-[0.08em] text-[#666] mb-2 uppercase">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {select ? (
        <select value={value} onChange={onChange}
          className={baseClass + " h-[46px] cursor-pointer appearance-none"}>
          <option value="" disabled>{placeholder}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : textarea ? (
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={3}
          className={baseClass + " py-3 resize-none"}
        />
      ) : (
        <input
          type={date ? "date" : numeric ? "number" : "text"}
          min={numeric ? "0" : undefined}
          step={numeric ? "any" : undefined}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={baseClass + " h-[46px]"}
        />
      )}
    </div>
  );
}

/* ─────────────── step 1 ─────────────── */
function BusinessStep({ form, upd, userInfo, pricingConfig }) {
  const plan = userInfo?.plan || 'free';
  const planCfg = pricingConfig?.[plan];
  const loanLimit = planCfg?.loanLimit ?? PLAN_LOAN_LIMITS[plan];
  const loanLimitLabel = loanLimit ? `Up to ₹${Number(loanLimit).toLocaleString('en-IN')}` : (PLAN_LOAN_LABEL[plan] ?? 'Unlimited');
  const loanVal = parseFloat(form.loanAmount) || 0;
  const isOverLimit = loanLimit != null && loanVal > loanLimit;

  return (
    <>
      {/* 1. Business Information */}
      <Card icon={<Building2 size={18} />} title="Business Information" desc="">
        <div className="grid md:grid-cols-3 gap-5">
          <Field label="Project Report Name" placeholder="e.g. Expansion Phase 1"
            value={form.reportName} onChange={upd("reportName")} />
          <Field label="Firm/Trade/Company Name" placeholder="Legal name"
            value={form.entityName} onChange={upd("entityName")} required />
          <Field label="Brand Name" placeholder="Marketing name"
            value={form.brandName} onChange={upd("brandName")} />

          <div className="md:col-span-3">
            <Field label="Business Address" placeholder="Full operational address"
              value={form.address} onChange={upd("address")} textarea />
          </div>

          <Field label="District" placeholder=""
            value={form.district} onChange={upd("district")} />
          <Field label="State" placeholder="Select State" select
            options={INDIAN_STATES}
            value={form.state} onChange={upd("state")} />
          <Field label="Pincode" placeholder=""
            value={form.pincode} onChange={upd("pincode")} numeric />

          <Field label="Email Address" placeholder="contact@business.com"
            value={form.email} onChange={upd("email")} />
          <Field label="Phone Number" placeholder=""
            value={form.phone} onChange={upd("phone")} />
          <div>
            <label className="block text-[10px] font-bold tracking-[0.08em] text-[#666] mb-2 uppercase">PAN Number</label>
            <input
              type="text"
              maxLength={10}
              placeholder="ABCDE1234F"
              value={form.pan}
              onChange={e => {
                const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
                upd('pan')({ target: { value: val } });
              }}
              className="w-full h-[46px] rounded-[8px] bg-[#f2f3f5] px-4 text-[14px] text-[#1a1a1a] font-mono tracking-[0.12em] focus:outline-none focus:ring-2 focus:ring-[#1763ff]/40 border border-transparent focus:border-[#1763ff]/30 transition placeholder-[#aaa]"
            />
          </div>

          <Field label="GST Number" placeholder=""
            value={form.gstNumber} onChange={upd("gstNumber")} />
          <Field label="UDYAM Registration Number" placeholder=""
            value={form.udyamNumber} onChange={upd("udyamNumber")} />
          <Field label="Date of Establishment" placeholder="mm/dd/yyyy"
            value={form.dateOfEstablishment} onChange={upd("dateOfEstablishment")} date />

          <div className="md:col-span-3">
            <label className="block text-[10px] font-bold tracking-[0.08em] text-[#666] mb-3 uppercase">Constitution</label>
            <div className="flex flex-wrap gap-6">
              {["Proprietorship", "Partnership", "LLP", "Pvt Ltd"].map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="constitution"
                    value={opt}
                    checked={form.constitution === opt}
                    onChange={() => upd("constitution")({ target: { value: opt } })}
                    className="w-4 h-4 accent-[#1763ff] cursor-pointer"
                  />
                  <span className="text-[14px] text-[#1a1a1a]">{opt}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* 2. Business Activity */}
      <Card icon={<Share2 size={18} />} title="Business Activity" desc="">
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="Nature of Business" placeholder="e.g. Manufacturing, Retail"
            value={form.natureOfBusiness} onChange={upd("natureOfBusiness")} />
          <Field label="Industry Type" placeholder="Select Industry" select
            options={["Technology","Healthcare","Retail","Manufacturing","Finance","Education","Real Estate","Others"]}
            value={form.industry} onChange={upd("industry")} />

          <div className="md:col-span-2">
            <Field label="Main Products/Services" placeholder="List your core offerings"
              value={form.mainProducts} onChange={upd("mainProducts")} textarea />
          </div>

          <div className="md:col-span-2">
            <Field label="Business Description" placeholder="Describe your business model and history"
              value={form.businessDescription} onChange={upd("businessDescription")} textarea />
          </div>

          <div className="md:col-span-2">
            <div className="flex flex-wrap items-end gap-6">
              <div>
                <label className="block text-[10px] font-bold tracking-[0.08em] text-[#666] mb-2 uppercase">Business Status</label>
                <div className="flex rounded-[8px] overflow-hidden border border-[#e5e7eb]">
                  {["Existing", "New Business"].map(status => (
                    <button key={status} type="button"
                      onClick={() => upd("businessStatus")({ target: { value: status } })}
                      className={`px-5 h-[42px] text-[14px] font-medium transition ${form.businessStatus === status ? "bg-[#1a1a1a] text-white" : "bg-white text-[#666] hover:bg-gray-50"}`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 grid md:grid-cols-3 gap-5 min-w-0">
                <Field label="Employees" placeholder=""
                  value={form.employees} onChange={upd("employees")} numeric />
                <Field label="Shop Area (Sq.ft)" placeholder=""
                  value={form.shopArea} onChange={upd("shopArea")} numeric />
                <Field label="Monthly Rent" placeholder="₹ e.g. 50,000"
                  value={form.monthlyRent} onChange={upd("monthlyRent")} numeric />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 3. Key Person Details */}
      <Card icon={<User size={18} />} title="Key Person Details" desc="">
        <div className="grid md:grid-cols-4 gap-5">
          <Field label="Full Name" placeholder=""
            value={form.keyPersonName} onChange={upd("keyPersonName")} />
          <Field label="Father Name" placeholder=""
            value={form.fatherName} onChange={upd("fatherName")} />
          <Field label="Gender" placeholder="Select" select
            options={["Male","Female","Other"]}
            value={form.gender} onChange={upd("gender")} />
          <Field label="Category" placeholder="General" select
            options={["General","SC","ST","OBC","EWS"]}
            value={form.category} onChange={upd("category")} />

          <Field label="Aadhaar Number" placeholder=""
            value={form.aadhaarNumber} onChange={upd("aadhaarNumber")} />
          <Field label="PAN Number" placeholder=""
            value={form.keyPersonPan} onChange={upd("keyPersonPan")} />
          <Field label="Qualification" placeholder=""
            value={form.qualification} onChange={upd("qualification")} />
          <Field label="Exp (Years)" placeholder=""
            value={form.experience} onChange={upd("experience")} numeric />

          <div className="md:col-span-4">
            <Field label="Residential Address" placeholder="Permanent residence address"
              value={form.keyPersonAddress} onChange={upd("keyPersonAddress")} textarea />
          </div>
        </div>
      </Card>

      {/* 4. Loan Requirement */}
      <Card icon={<CreditCard size={18} />} title="Loan Requirement" desc="">
        <div className="space-y-5">
          <div>
            <label className="block text-[10px] font-bold tracking-[0.08em] text-[#666] mb-3 uppercase">Loan Type Selection</label>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { type: "Term Loan", desc: "For capital expenditure & assets" },
                { type: "Working Capital", desc: "For day-to-day operations" },
                { type: "TL + WC", desc: "Combined financial assistance" },
              ].map(({ type, desc }) => (
                <button key={type} type="button"
                  onClick={() => upd("loanType")({ target: { value: type } })}
                  className={`p-4 rounded-[10px] border text-left transition-all ${form.loanType === type
                    ? "border-[#f5b800] bg-[#fffbeb]"
                    : "border-[#ececec] bg-white hover:border-[#ccc]"}`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 mb-3 ${form.loanType === type ? "border-[#f5b800] bg-[#f5b800]" : "border-[#ccc] bg-white"}`} />
                  <p className={`text-[14px] font-medium leading-snug ${form.loanType === type ? "text-[#1a1a1a]" : "text-[#666]"}`}>{type}</p>
                  <p className="text-[12px] text-[#999] mt-0.5">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <Field label="Total Project Cost" placeholder="₹ e.g. 7,50,000"
              value={form.totalProjectCost} onChange={upd("totalProjectCost")} numeric />
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[10px] font-bold tracking-[0.08em] text-[#666] uppercase">Loan Amount Required</label>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                  plan === 'enterprise' ? 'bg-purple-100 text-purple-700' :
                  plan === 'pro' ? 'bg-amber-100 text-amber-700' :
                  plan === 'starter' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-600'}`}>
                  <Lock size={9} /> {loanLimitLabel}
                </span>
              </div>
              <input
                type="number" min="0" step="any"
                value={form.loanAmount}
                onChange={upd("loanAmount")}
                placeholder="₹ e.g. 7,50,000"
                className={`w-full h-[46px] rounded-[8px] px-4 text-[14px] text-[#1a1a1a] focus:outline-none focus:ring-2 border transition placeholder-[#aaa] ${
                  isOverLimit
                    ? 'bg-red-50 border-red-300 focus:ring-red-200 focus:border-red-400'
                    : 'bg-[#f2f3f5] border-transparent focus:ring-[#1763ff]/40 focus:border-[#1763ff]/30'}`}
              />
              {isOverLimit && (
                <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                  <Lock size={11} /> Your <span className="capitalize font-bold">{plan}</span> plan allows loans up to {loanLimitLabel}. <button type="button" onClick={() => window.open('/upgrade', '_self')} className="underline cursor-pointer">Upgrade</button>
                </p>
              )}
            </div>
            <Field label="Promoter Contribution" placeholder="₹ e.g. 2,50,000"
              value={form.promoterContribution} onChange={upd("promoterContribution")} numeric />
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <Field label="Subsidy Expected" placeholder="₹ 0.00"
              value={form.subsidyExpected} onChange={upd("subsidyExpected")} numeric />
            <Field label="Moratorium Period (Months)" placeholder="e.g. 6"
              value={form.moratoriumPeriod} onChange={upd("moratoriumPeriod")} numeric />
            <Field label="Loan Tenure (Months)" placeholder="e.g. 60"
              value={form.loanTenure} onChange={upd("loanTenure")} numeric />
          </div>
        </div>
      </Card>
    </>
  );
}

/* ─────────────── step 2 ─────────────── */
function ProjectCostStep({ form, upd }) {
  const updateAsset = (idx, key, val) => {
    const next = form.fixedAssets.map((a, i) => i === idx ? { ...a, [key]: val } : a);
    upd("fixedAssets")({ target: { value: next } });
  };
  const addAsset = () => upd("fixedAssets")({ target: { value: [...form.fixedAssets, { category: '', description: '', qty: '', unitPrice: '' }] } });
  const removeAsset = (idx) => upd("fixedAssets")({ target: { value: form.fixedAssets.filter((_, i) => i !== idx) } });

  const opFields = [
    { key: "opRent", label: "Rent" },
    { key: "opSalary", label: "Salary" },
    { key: "opElectricity", label: "Electricity Charges" },
    { key: "opGas", label: "Gas Charges" },
    { key: "opRawMaterials", label: "Raw Materials" },
    { key: "opMarketing", label: "Marketing" },
  ];

  return (
    <div className="space-y-6">
      {/* Section 1: Fixed Capital Investment */}
      <div className="bg-white rounded-2xl p-5 md:p-7 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-[18px] font-semibold text-[#1f1f1f]">Section 1: Fixed Capital Investment</h2>
          <button type="button" onClick={addAsset}
            className="flex items-center gap-1.5 text-[14px] text-[#1a1a1a] font-medium hover:text-[#1763ff] transition">
            <span className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center leading-none text-[16px]">+</span>
            Add Asset
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#f0f0f0]">
                <th className="pb-3 text-[11px] font-bold tracking-[0.06em] text-[#999] uppercase pr-4">Asset Category</th>
                <th className="pb-3 text-[11px] font-bold tracking-[0.06em] text-[#999] uppercase pr-4">Description</th>
                <th className="pb-3 text-[11px] font-bold tracking-[0.06em] text-[#999] uppercase pr-4 w-20">Qty</th>
                <th className="pb-3 text-[11px] font-bold tracking-[0.06em] text-[#999] uppercase pr-4">Unit Price</th>
                <th className="pb-3 text-[11px] font-bold tracking-[0.06em] text-[#999] uppercase text-right">Total Amount</th>
                <th className="pb-3 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {form.fixedAssets.map((asset, idx) => {
                const total = (parseFloat(asset.qty) || 0) * (parseFloat(asset.unitPrice) || 0);
                return (
                  <tr key={idx} className="border-b border-[#f5f5f5] group">
                    <td className="py-3 pr-3">
                      <input type="text" value={asset.category}
                        onChange={e => updateAsset(idx, 'category', e.target.value)}
                        className="w-full bg-transparent outline-none focus:bg-[#f8f9fb] rounded px-2 py-1 text-[14px] text-[#1a1a1a]"
                        placeholder="e.g. Building" />
                    </td>
                    <td className="py-3 pr-3">
                      <input type="text" value={asset.description}
                        onChange={e => updateAsset(idx, 'description', e.target.value)}
                        className="w-full bg-transparent outline-none focus:bg-[#f8f9fb] rounded px-2 py-1 text-[14px] text-[#666]"
                        placeholder="Description" />
                    </td>
                    <td className="py-3 pr-3">
                      <input type="number" min="0" value={asset.qty}
                        onChange={e => updateAsset(idx, 'qty', e.target.value)}
                        className="w-16 bg-transparent outline-none focus:bg-[#f8f9fb] rounded px-2 py-1 text-[14px] text-[#1a1a1a]"
                        placeholder="1" />
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1">
                        <span className="text-[#999] text-[13px]">₹</span>
                        <input type="number" min="0" value={asset.unitPrice}
                          onChange={e => updateAsset(idx, 'unitPrice', e.target.value)}
                          className="w-full bg-transparent outline-none focus:bg-[#f8f9fb] rounded px-2 py-1 text-[14px] text-[#1a1a1a]"
                          placeholder="0" />
                      </div>
                    </td>
                    <td className="py-3 text-right font-semibold text-[14px] text-[#1a1a1a] whitespace-nowrap">
                      {total > 0 ? `₹${total.toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="py-3 pl-3">
                      <button type="button" onClick={() => removeAsset(idx)}
                        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {form.fixedAssets.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#bbb] text-[13px]">
                    No assets added yet. Click "+ Add Asset" to begin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Monthly Operational Expense */}
      <div className="bg-white rounded-2xl p-5 md:p-7 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
        <h2 className="text-[18px] font-semibold text-[#1f1f1f] mb-6">Section 2: Monthly Operational Expense</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {opFields.map(({ key, label }) => (
            <div key={key}>
              <label className="block text-[12px] text-[#666] mb-2">{label}</label>
              <div className="flex items-center h-[46px] rounded-[8px] bg-[#f2f3f5] px-4 gap-2 focus-within:ring-2 focus-within:ring-[#1763ff]/40 focus-within:border-[#1763ff]/30 border border-transparent transition">
                <span className="text-[#999] text-[14px] shrink-0">₹</span>
                <input type="number" min="0" step="0.01"
                  value={form[key]}
                  onChange={upd(key)}
                  placeholder="0.00"
                  className="flex-1 bg-transparent outline-none text-[14px] text-[#1a1a1a] placeholder-[#bbb]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Revenue Estimation */}
      <div className="bg-white rounded-2xl p-5 md:p-7 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
        <h2 className="text-[18px] font-semibold text-[#1f1f1f] mb-6">Section 3: Revenue Estimation</h2>
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <label className="block text-[12px] text-[#666] mb-2">Average Daily Customers</label>
            <input type="number" min="0"
              value={form.avgDailyCustomers}
              onChange={upd("avgDailyCustomers")}
              placeholder=""
              className="w-full h-[46px] rounded-[8px] bg-[#f2f3f5] px-4 text-[14px] text-[#1a1a1a] outline-none focus:ring-2 focus:ring-[#1763ff]/40 border border-transparent focus:border-[#1763ff]/30 transition"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[#666] mb-2">Average Bill Value</label>
            <div className="flex items-center h-[46px] rounded-[8px] bg-[#f2f3f5] px-4 gap-2 focus-within:ring-2 focus-within:ring-[#1763ff]/40 focus-within:border-[#1763ff]/30 border border-transparent transition">
              <span className="text-[#999] text-[14px] shrink-0">₹</span>
              <input type="number" min="0" step="0.01"
                value={form.avgBillValue}
                onChange={upd("avgBillValue")}
                placeholder="0.00"
                className="flex-1 bg-transparent outline-none text-[14px] text-[#1a1a1a] placeholder-[#bbb]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] text-[#666] mb-2">Annual Revenue Growth %</label>
            <input type="number" min="0"
              value={form.annualRevenueGrowth}
              onChange={upd("annualRevenueGrowth")}
              placeholder=""
              className="w-full h-[46px] rounded-[8px] bg-[#f2f3f5] px-4 text-[14px] text-[#1a1a1a] outline-none focus:ring-2 focus:ring-[#1763ff]/40 border border-transparent focus:border-[#1763ff]/30 transition"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── step 3 ─────────────── */
function FinanceStep({ form, upd }) {
  const cycleVal = Number(form.workingCapitalCycleDays) || 60;

  const SectionLabel = ({ children }) => (
    <p className="text-[10px] font-bold tracking-[0.1em] text-[#999] uppercase mb-5">{children}</p>
  );

  const FField = ({ label, value, onChange, prefix, suffix }) => (
    <div>
      <label className="block text-[12px] text-[#555] mb-2">{label}</label>
      <div className="flex items-center h-[46px] rounded-[8px] bg-[#f2f3f5] px-4 gap-1.5 focus-within:ring-2 focus-within:ring-[#1763ff]/30 border border-transparent focus-within:border-[#1763ff]/20 transition">
        {prefix && <span className="text-[#999] text-[13px] shrink-0">{prefix}</span>}
        <input
          type="number" min="0" step="any"
          value={value}
          onChange={onChange}
          className="flex-1 bg-transparent outline-none text-[14px] text-[#1a1a1a] placeholder-[#bbb] min-w-0"
        />
        {suffix && <span className="text-[#999] text-[13px] shrink-0">{suffix}</span>}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">

      {/* Revenue & Growth */}
      <div className="bg-white rounded-2xl p-5 md:p-7 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
        <SectionLabel>Revenue &amp; Growth</SectionLabel>
        <div className="grid md:grid-cols-4 gap-5">
          <FField label="Projected Monthly Sales (₹)" prefix="₹"
            value={form.projectedMonthlySales} onChange={upd("projectedMonthlySales")} />
          <FField label="Sales Growth % (Annual)" suffix="%"
            value={form.salesGrowthAnnual} onChange={upd("salesGrowthAnnual")} />
          <FField label="Other Income (Monthly ₹)" prefix="₹"
            value={form.otherIncomeMonthly} onChange={upd("otherIncomeMonthly")} />
          <FField label="Peak Season Multiplier" suffix="x"
            value={form.peakSeasonMultiplier} onChange={upd("peakSeasonMultiplier")} />
        </div>
      </div>

      {/* Profitability & Expenses */}
      <div className="bg-white rounded-2xl p-5 md:p-7 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
        <SectionLabel>Profitability &amp; Expenses</SectionLabel>
        <div className="grid md:grid-cols-4 gap-5">
          <FField label="Gross Profit %" suffix="%"
            value={form.grossProfitPct} onChange={upd("grossProfitPct")} />
          <FField label="Operating Expense %" suffix="%"
            value={form.operatingExpensePct} onChange={upd("operatingExpensePct")} />
          <FField label="Net Profit %" suffix="%"
            value={form.netProfitPct} onChange={upd("netProfitPct")} />
          <FField label="Income Tax %" suffix="%"
            value={form.incomeTaxPct} onChange={upd("incomeTaxPct")} />
          <FField label="Staff Cost (Monthly ₹)" prefix="₹"
            value={form.staffCostMonthly} onChange={upd("staffCostMonthly")} />
          <FField label="Rent & Utilities (Monthly ₹)" prefix="₹"
            value={form.rentUtilitiesMonthly} onChange={upd("rentUtilitiesMonthly")} />
          <FField label="Marketing Budget %" suffix="%"
            value={form.marketingBudgetPct} onChange={upd("marketingBudgetPct")} />
          <FField label="Contingency Fund %" suffix="%"
            value={form.contingencyFundPct} onChange={upd("contingencyFundPct")} />
        </div>
      </div>

      {/* Debt & Asset Management */}
      <div className="bg-white rounded-2xl p-5 md:p-7 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
        <SectionLabel>Debt &amp; Asset Management</SectionLabel>
        <div className="grid md:grid-cols-4 gap-5 mb-7">
          <FField label="Loan Interest Rate" suffix="%"
            value={form.loanInterestRate} onChange={upd("loanInterestRate")} />
          <FField label="Loan Tenure (Years)"
            value={form.loanTenureYears} onChange={upd("loanTenureYears")} />
          <FField label="Moratorium Period (Months)"
            value={form.moratoriumPeriodMonths} onChange={upd("moratoriumPeriodMonths")} />
          <FField label="Depreciation Rates (Avg %)" suffix="%"
            value={form.depreciationRatePct} onChange={upd("depreciationRatePct")} />
        </div>

        {/* Working Capital Cycle Slider */}
        <div>
          <label className="block text-[12px] text-[#555] mb-3">Working Capital Cycle (Days)</label>
          <input
            type="range" min="30" max="90" step="1"
            value={cycleVal}
            onChange={upd("workingCapitalCycleDays")}
            className="w-full accent-[#1a1a1a] h-1.5 cursor-pointer"
          />
          <div className="flex justify-between items-center mt-2 text-[12px] text-[#999]">
            <span>30 Days</span>
            <span className="font-semibold text-[#1a1a1a]">Selected: {cycleVal} Days</span>
            <span>90 Days</span>
          </div>
        </div>
      </div>

    </div>
  );
}


/* ─────────────── step 4 ─────────────── */
function CustomizeStep({ form, upd, setShowPreview }) {
  const TEMPLATES = ["Classic", "Modern", "Professional"];
  const COLORS = { Classic: "#1a2744", Modern: "#0d5c4a", Professional: "#1f1f1f" };

  return (
    <Card icon={<Palette size={18} />} title="Customize Your Report" desc="Select a template below — your data is shown live in each preview.">
      <p className="font-medium mb-4 text-gray-700">
        Template Style —{" "}
        <span className="text-sm font-normal text-gray-400">click to select, use Preview to see full size</span>
      </p>
      <div className="grid grid-cols-3 gap-5 mb-8">
        {TEMPLATES.map((t) => {
          const isSelected = form.template === t;
          const borderColor = COLORS[t];
          return (
            <div key={t} className="flex flex-col gap-0">
              {/* Live preview card */}
              <button
                type="button"
                onClick={() => upd("template")({ target: { value: t } })}
                className="w-full focus:outline-none"
              >
                <div
                  style={{
                    height: 290,
                    borderRadius: isSelected ? "12px 12px 0 0" : 12,
                    overflow: "hidden",
                    border: isSelected ? `2.5px solid #1823e7ff` : "2px solid #ececec",
                    borderBottom: isSelected ? "none" : undefined,
                    boxShadow: isSelected ? `0 4px 20px #ec489940` : undefined,
                    transition: "all 0.2s",
                  }}
                >
                  <TemplateMiniPreview form={form} templateName={t} />
                </div>
              </button>

              {/* Name bar */}
              {isSelected ? (
                <div
                  className="flex items-center justify-between px-3 py-2.5 rounded-b-xl"
                  style={{
                    background: "#162adeff",
                    boxShadow: `0 4px 14px #1737ea60`,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-white opacity-80" />
                    <span className="text-white text-sm font-bold tracking-wide">{t}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { upd("template")({ target: { value: t } }); setShowPreview(true); }}
                    className="text-white/80 hover:text-white text-xs font-medium transition cursor-pointer"
                  >
                    Preview ↗
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between px-2 py-2 mt-1">
                  <p className="text-sm text-gray-400 font-medium">{t}</p>
                  <button
                    type="button"
                    onClick={() => { upd("template")({ target: { value: t } }); setShowPreview(true); }}
                    className="text-xs text-blue-400 hover:underline cursor-pointer"
                  >
                    Preview ↗
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>


    </Card>
  );
}