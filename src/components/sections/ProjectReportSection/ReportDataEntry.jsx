// ReportDataEntry.jsx
import { useState } from "react";
import {
  Building2,
  FolderKanban,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Wrench,
  TrendingUp,
  Palette,
  CheckCircle2,
  FileText,
} from "lucide-react";

const steps = [
  "Business Details",
  "Project Cost",
  "Financial Projections",
  "Customize report",
];

export default function ReportDataEntry() {
  const [activeStep, setActiveStep] = useState(0);

  const next = () => { setActiveStep((p) => Math.min(p + 1, 3)); window.scrollTo({ top: 0, behavior: "instant" }); };
  const prev = () => { setActiveStep((p) => Math.max(p - 1, 0)); window.scrollTo({ top: 0, behavior: "instant" }); };

  return (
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
              ${
                activeStep === i
                  ? "bg-white border-transparent shadow-sm text-black font-semibold"
                  : "border-[#ececec] text-[#8d8d8d] bg-white/60"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold
                ${
                  activeStep === i
                    ? "bg-[#1763ff] text-white"
                    : i < activeStep
                    ? "bg-[#16a34a] text-white"
                    : "bg-[#efefef] text-[#777]"
                }`}
              >
                {i < activeStep ? "✓" : i + 1}
              </span>
              <span className="truncate">{item}</span>
            </button>
          ))}
        </div>

        {/* panels */}
        {activeStep === 0 && <BusinessStep />}
        {activeStep === 1 && <ProjectCostStep />}
        {activeStep === 2 && <FinanceStep />}
        {activeStep === 3 && <CustomizeStep />}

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
            disabled={activeStep === 3}
            className="h-[48px] px-6 rounded-full bg-[#ffe100] hover:brightness-95 text-black font-semibold text-[14px] flex items-center gap-2 disabled:opacity-40"
          >
            {activeStep === 3 ? "Download Report" : "Save & Continue"}
            {activeStep !== 3 && <ArrowRight size={16} />}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- reusable ---------------- */

function Card({ icon, title, desc, children }) {
  return (
    <div className="bg-white rounded-2xl p-5 md:p-7 mb-6 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
      <div className="flex gap-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#f0ebff] text-[#6d4cff] flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="text-[26px] font-semibold text-[#1f1f1f] leading-none">
            {title}
          </h2>
          <p className="text-[13px] text-[#7d7d7d] mt-2">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Field({ label, placeholder, select }) {
  return (
    <div>
      <label className="block text-[10px] font-bold tracking-[0.08em] text-[#666] mb-2 uppercase">
        {label}
      </label>
      <div className="h-[46px] rounded-[8px] bg-[#f2f3f5] px-4 text-[14px] text-[#8a8a8a] flex items-center justify-between">
        <span>{placeholder}</span>
        {select && <span>⌄</span>}
      </div>
    </div>
  );
}

/* ---------------- step 1 ---------------- */

function BusinessStep() {
  return (
    <>
      <Card
        icon={<Building2 size={18} />}
        title="Business Information"
        desc="Basic legal and operational details of the entity."
      >
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="Entity Legal Name" placeholder="e.g. Lumina Technologies Ltd" />
          <Field label="Business Constitution" placeholder="Private Limited Company" select />
          <div className="md:col-span-2">
            <Field label="Registered Office Address" placeholder="Enter full mailing address" />
          </div>
          <Field label="Industry Sector" placeholder="e.g. Manufacturing" />
          <Field label="GSTIN (Optional)" placeholder="22AAAAA0000A1Z5" />
        </div>
      </Card>

      <Card
        icon={<FolderKanban size={18} />}
        title="Project Details"
        desc="Specifics about the proposed investment or unit."
      >
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="Project Location" placeholder="City, State" />
          <Field label="Type of Unit" placeholder="New Setup (Greenfield)" select />
          <div className="md:col-span-2">
            <Field label="Operational Capacity (Annual)" placeholder="500,000 Units" />
          </div>
        </div>
      </Card>
    </>
  );
}

/* ---------------- step 2 ---------------- */

function ProjectCostStep() {
  return (
    <>
      <Card
        icon={<Briefcase size={18} />}
        title="Land & Building"
        desc="Investment for land and civil works."
      >
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="Land Cost" placeholder="₹ 0.00" />
          <Field label="Registration Fees" placeholder="₹ 0.00" />
          <div className="md:col-span-2">
            <Field label="Construction / Civil Works" placeholder="₹ Estimated total for factory/office setup" />
          </div>
        </div>
      </Card>

      <Card
        icon={<Wrench size={18} />}
        title="Machinery & Equipment"
        desc="Production machinery and setup expenses."
      >
        <div className="grid md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <Field label="Main Machinery" placeholder="₹ Core production equipment cost" />
          </div>
          <Field label="Auxiliary Items" placeholder="₹ Spare parts & tooling" />
          <Field label="Installation & Electrification" placeholder="₹ 0.00" />
        </div>
      </Card>
    </>
  );
}

/* ---------------- step 3 ---------------- */

function FinanceStep() {
  return (
    <>
      <Card
        icon={<TrendingUp size={18} />}
        title="Revenue Projections"
        desc="Expected yearly sales performance."
      >
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="First Year Sales Projection" placeholder="₹ 0.00" />
          <Field label="Projected Annual Growth Rate" placeholder="5.0 %" />
          <div className="md:col-span-2">
            <Field label="Capacity Utilization" placeholder="0 %" />
          </div>
        </div>
      </Card>

      <Card
        icon={<FileText size={18} />}
        title="Operating Expenses"
        desc="Recurring business costs."
      >
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="Raw Material Costs" placeholder="₹ 0.00" />
          <Field label="Labor & Wages" placeholder="₹ 0.00" />
          <div className="md:col-span-2">
            <Field label="Utility & Maintenance" placeholder="₹ 0.00" />
          </div>
        </div>

        <div className="mt-8 bg-[#fafafa] rounded-2xl p-5">
          <h4 className="font-semibold text-[18px] mb-4">
            Key Ratios (Auto-calculated)
          </h4>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-4 flex justify-between">
              <span>Debt Service Coverage Ratio(DSCR)</span>
              <span className="text-[#4f46ff] font-bold">2.4x</span>
            </div>
            <div className="bg-white rounded-xl p-4 flex justify-between">
              <span>Break-Even Point</span>
              <span className="text-[#4f46ff] font-bold">₹420k</span>
            </div>
          </div>
        </div>
      </Card>
    </>
  );
}

/* ---------------- step 4 ---------------- */

function CustomizeStep() {
  const colors = ["#1763ff", "#082b57", "#111111", "#10a86b"];

  return (
    <Card
      icon={<Palette size={18} />}
      title="Customize Your Report"
      desc="Choose style, letterhead and theme."
    >
      <p className="font-medium mb-4">Template Style Selection</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
        {["Classic", "Modern", "Professional", "Minimal"].map((t, i) => (
          <div key={t} className="text-center">
            <div
              className={`h-[120px] rounded-xl border-2 ${
                i === 2 ? "border-[#1763ff]" : "border-[#ececec]"
              } bg-[#f4f4f4] mb-2`}
            />
            <p className={`text-sm ${i === 2 ? "text-[#1763ff] font-semibold" : ""}`}>
              {t}
            </p>
          </div>
        ))}
      </div>

      <p className="font-medium mb-4">Color Theme</p>
      <div className="flex gap-5">
        {colors.map((c, i) => (
          <div key={i} className="text-center">
            <div
              className="w-10 h-10 rounded-full border-2 border-white shadow"
              style={{ background: c }}
            />
          </div>
        ))}
      </div>

      <div className="mt-8 bg-[#f7fff8] rounded-2xl p-5 flex gap-3 items-start">
        <CheckCircle2 className="text-green-600 mt-0.5" size={18} />
        <div>
          <h4 className="font-semibold">Excellent !!</h4>
          <p className="text-sm text-[#666]">Your Project Is Ready</p>
        </div>
      </div>
    </Card>
  );
}