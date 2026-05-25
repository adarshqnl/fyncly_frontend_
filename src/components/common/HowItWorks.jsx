// HowItWorks.jsx
import React from "react";

const steps = [
  {
    step: "01",
    title: "Enter Business Details",
    desc: "Fill in your business name, type, location, and the loan amount you need. Takes less than 2 minutes.",
  },
  {
    step: "02",
    title: "Choose Your Scheme",
    desc: "Select from PMEGP, MUDRA, CGTMSE or any other scheme. We auto-configure the report format.",
  },
  {
    step: "03",
    title: "Generate & Download",
    desc: "Click generate and download your complete, bank-ready project report as a PDF instantly.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-gray-50 py-20 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-blue-500 text-sm font-semibold uppercase tracking-widest mb-3">
            How It Works
          </p>
          <h2 className="text-4xl font-extrabold text-gray-900 leading-tight">
            Get your report in <span className="text-blue-500">3 simple steps</span>
          </h2>
          <p className="text-gray-500 mt-4 text-base max-w-xl mx-auto">
            No expertise needed. Anyone can create a professional project report in minutes.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Connecting line for desktop */}
          <div className="hidden md:block absolute top-10 left-[16.67%] right-[16.67%] h-px bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200 z-0" />

          {steps.map((s, i) => (
            <div key={i} className="relative z-10 flex flex-col items-center text-center">
              {/* Step number circle */}
              <div className="w-20 h-20 rounded-full bg-blue-500 text-white flex flex-col items-center justify-center shadow-lg shadow-blue-200 mb-6">
                <span className="text-xs font-medium opacity-75">STEP</span>
                <span className="text-2xl font-extrabold leading-none">{s.step}</span>
              </div>
              <h3 className="text-gray-900 font-bold text-lg mb-3">{s.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA below steps */}
        <div className="text-center mt-14">
          <button className="bg-[#f5c518] text-black font-bold px-8 py-3.5 rounded-full text-sm shadow-lg hover:bg-yellow-400 hover:scale-105 transition-all duration-200">
            Start Generating Now — It's Free
          </button>
        </div>
      </div>
    </section>
  );
}
