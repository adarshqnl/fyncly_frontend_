// Features.jsx
import React from "react";
import { Zap, Shield, Clock, FileText, CheckCircle, Users } from "lucide-react";

const features = [
  {
    icon: <Zap size={22} className="text-blue-500" />,
    title: "Instant Generation",
    desc: "Generate a complete bank-ready project report in under 10 minutes with our smart automation.",
  },
  {
    icon: <Shield size={22} className="text-blue-500" />,
    title: "Bank & CA Trusted",
    desc: "Reports follow exact formats accepted by all major banks, NBFCs, and Chartered Accountants.",
  },
  {
    icon: <Clock size={22} className="text-blue-500" />,
    title: "Save 70% Time",
    desc: "What takes days with a consultant takes minutes with Fyncly. No back-and-forth required.",
  },
  {
    icon: <FileText size={22} className="text-blue-500" />,
    title: "PMEGP, MUDRA & CGTMSE",
    desc: "Pre-configured templates for all major government schemes. Just fill in your business details.",
  },
  {
    icon: <CheckCircle size={22} className="text-blue-500" />,
    title: "100% Accurate",
    desc: "Auto-calculated financials — P&L, balance sheet, cash flow — zero manual errors guaranteed.",
  },
  {
    icon: <Users size={22} className="text-blue-500" />,
    title: "320K+ Happy Users",
    desc: "Trusted by entrepreneurs, CAs, and consultants across India to get loans approved faster.",
  },
];

export default function Features() {
  return (
    <section className="bg-white py-20 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-blue-500 text-sm font-semibold uppercase tracking-widest mb-3">
            Why Fyncly
          </p>
          <h2 className="text-4xl font-extrabold text-gray-900 leading-tight">
            Everything you need to get your <br />
            <span className="text-blue-500">loan approved fast</span>
          </h2>
          <p className="text-gray-500 mt-4 text-base max-w-xl mx-auto">
            No consultant, no delays, no errors. Just enter your business details and get a professional project report instantly.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div
              key={i}
              className="group bg-gray-50 rounded-2xl p-7 border border-gray-100 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-50 transition-all duration-300"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-5 group-hover:bg-blue-100 transition-colors">
                {f.icon}
              </div>
              <h3 className="text-gray-900 font-bold text-base mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
