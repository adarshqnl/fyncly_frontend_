// HeroReportSection.jsx
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Clock3,
  TrendingUp,
  FileText,
  Target,
  ShieldCheck,
} from "lucide-react";

export default function HeroReportSection() {
  const reportItems = [
    {
      icon: TrendingUp,
      title: "Financial projections",
      desc: "Automated 5-year revenue and expense forecasting.",
    },
    {
      icon: FileText,
      title: "Business summary",
      desc: "Sleek executive summary tailored for loan officers.",
    },
    {
      icon: Target,
      title: "Loan eligibility",
      desc: "Pre-verification against standard bank requirements.",
    },
    {
      icon: ShieldCheck,
      title: "Viability score",
      desc: "Measure your business health with our proprietary index.",
    },
    {
      icon: FileText,
      title: "Full Financial Statements",
      desc: "Balance sheet, cash flow & repayment capacity charts.",
    },
  ];

  return (
    <section className="w-full bg-[#f4f4f4] pb-14 pt-4 px-5 md:px-8">
      <div className="max-w-[1180px] mx-auto grid lg:grid-cols-2 gap-6">
        {/* Left Card */}
        <div className="bg-white rounded-[18px] p-6 md:p-8 min-h-[520px]">
          <span className="inline-block text-[9px] font-bold uppercase tracking-wide px-3 py-1 rounded-full bg-[#f5e7a7] text-[#8a6d00] mb-6">
            Bank-ready in minutes
          </span>

          <h2 className="text-[34px] md:text-[48px] leading-[1.02] font-bold tracking-[-0.04em] text-[#171717] max-w-[520px]">
            Let’s create your bank-ready{" "}
            <span className="text-[#0d5bff]">Project Report</span>
          </h2>

          <p className="text-[15px] text-[#666] mt-2">
            (No finance knowledge needed)
          </p>

          <p className="text-[15px] leading-[1.75] text-[#6d6d6d] mt-6 max-w-[470px]">
            Transform your business vision into a professional financial
            document that lenders love. Our intuitive engine handles all the
            complex formulas while you focus on your dream.
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-3 mt-6">
            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#f5f5f5] text-[12px] text-[#555]">
              <BadgeCheck size={14} className="text-[#6c63ff]" />
              No finance background required
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#f5f5f5] text-[12px] text-[#555]">
              <Calculator size={14} className="text-[#6c63ff]" />
              No calculations needed
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#f5f5f5] text-[12px] text-[#555]">
              <Clock3 size={14} className="text-[#6c63ff]" />
              Takes just 10 minutes
            </div>
          </div>

          {/* Button with Link */}
          <div className="mt-10">
            <Link
              to="/createprojectreport"
              className="inline-flex h-[52px] px-7 rounded-full bg-[#ffe600] text-black text-[14px] font-bold items-center gap-2 hover:opacity-90 transition"
            >
              Start creating my report
              <ArrowRight size={16} />
            </Link>

            <p className="text-[11px] text-[#9a9a9a] italic mt-4">
              You only pay when you decide to download the final report.
            </p>
          </div>
        </div>

        {/* Right Card */}
        <div className="bg-white rounded-[18px] p-6 md:p-8 min-h-[520px]">
          <div className="w-full rounded-[8px] bg-[#e4f3e8] text-[#2d6b42] text-[11px] font-medium px-4 py-3 mb-8">
            Your answers ➜ complete report
          </div>

          <div className="space-y-7">
            {reportItems.map(({ icon: Icon, title, desc }, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-[#dfe6ff] text-[#0d5bff] flex items-center justify-center shrink-0">
                  <Icon size={15} strokeWidth={2.2} />
                </div>

                <div>
                  <h4 className="text-[16px] font-semibold text-[#1a1a1a] leading-tight">
                    {title}
                  </h4>
                  <p className="text-[12px] text-[#8a8a8a] mt-1 leading-[1.5]">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}