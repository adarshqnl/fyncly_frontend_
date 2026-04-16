// ProfessionalsSection.jsx
import {
  Briefcase,
  Calculator,
  Landmark,
  TrendingUp,
  CircleCheck,
} from "lucide-react";

export default function ProfessionalsSection() {
  const topCards = [
    {
      icon: <Briefcase size={16} strokeWidth={2.2} />,
      title: "Bulk Project Report Creation",
      desc: "Generate hundreds of compliance-ready reports in minutes with automated data syncing.",
      badge: "",
    },
    {
      icon: <Calculator size={16} strokeWidth={2.2} />,
      title: "Automated Financial Calculations",
      desc: "Eliminate manual errors with real-time math engines built for complex asset management.",
      badge: "POPULAR",
    },
    {
      icon: <Landmark size={16} strokeWidth={2.2} />,
      title: "Bank-Ready Report Formats",
      desc: "Export dossiers that meet the strictest institutional standards and international protocols.",
      badge: "",
    },
  ];

  const bottomCards = [
    {
      title: "Project Report Analysis\nfor Bankers",
      items: [
        "Quick appraisal of client project reports.",
        "Automated ratio analysis & stress testing.",
        "Standardized credit assessment formats.",
      ],
      link: "VIEW BANKING ANALYSIS",
    },
    {
      title: "Bespoke Project Reports\nfor Consultants",
      items: [
        "White-labeled professional project reports.",
        "Multi-scenario financial projections.",
        "Investor-grade feasibility studies.",
      ],
      link: "VIEW CONSULTANT SUITE",
    },
  ];

  return (
    <section className="w-full bg-[#f4f4f4] py-14 md:py-20 px-5 md:px-8">
      <div className="max-w-[1180px] mx-auto">
        {/* Heading */}
        <h2 className="text-[28px] md:text-[40px] font-bold tracking-[-0.03em] text-[#171717] mb-10 md:mb-12">
          Built for{" "}
          <span className="text-[#0d5bff]">Professionals</span>
        </h2>

        {/* Top Cards */}
        <div className="grid md:grid-cols-3 gap-5 md:gap-6 mb-16">
          {topCards.map((card, index) => (
            <div
              key={index}
              className="bg-white rounded-[18px] px-6 py-6 md:px-7 md:py-7 min-h-[205px] relative border border-[#efefef]"
            >
              {card.badge && (
                <span className="absolute top-4 right-4 text-[9px] font-bold tracking-wide px-2 py-[3px] rounded-full bg-[#f2f0ff] text-[#6b63ff]">
                  {card.badge}
                </span>
              )}

              <div className="w-11 h-11 rounded-full bg-[#0d5bff] text-white flex items-center justify-center mb-7">
                {card.icon}
              </div>

              <h3 className="text-[21px] leading-[1.25] font-semibold text-[#1b1b1b] max-w-[240px]">
                {card.title}
              </h3>

              <p className="text-[14px] leading-[1.65] text-[#7a7a7a] mt-4 max-w-[250px]">
                {card.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Middle Section */}
        <div className="grid md:grid-cols-2 gap-10 items-start mb-10 md:mb-12">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-[#0d5bff] mb-3">
              Core Professional Solutions
            </p>

            <h3 className="text-[32px] md:text-[54px] leading-[1.08] font-bold tracking-[-0.04em] text-[#181818] max-w-[680px]">
              High-Performance{" "}
              <span className="text-[#0d5bff]">
                Report
                <br className="hidden md:block" /> Intelligence
              </span>{" "}
              for Experts
            </h3>
          </div>

          <p className="text-[16px] leading-[1.8] text-[#666] max-w-[390px] md:ml-auto pt-2">
            Lumina Ledger provides specialized reporting ecosystems designed
            exclusively for investment bankers and elite financial consultants.
          </p>
        </div>

        {/* Bottom Cards */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          {bottomCards.map((card, index) => (
            <div
              key={index}
              className="bg-white rounded-[18px] px-7 py-7 md:px-8 md:py-8 border border-[#efefef]"
            >
              <div className="w-11 h-11 rounded-[10px] bg-[#f3f4f6] text-[#0d5bff] flex items-center justify-center mb-7">
                <TrendingUp size={18} strokeWidth={2.2} />
              </div>

              <h4 className="text-[28px] md:text-[34px] leading-[1.12] font-semibold tracking-[-0.03em] text-[#1b1b1b] whitespace-pre-line">
                {card.title}
              </h4>

              <div className="mt-6 space-y-4">
                {card.items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 text-[#6e6e6e] text-[15px] leading-[1.6]"
                  >
                    <CircleCheck
                      size={15}
                      className="text-[#0d5bff] mt-[4px] shrink-0"
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#ececec] mt-8 pt-5">
                <button className="text-[#0d5bff] text-[13px] font-bold tracking-tight hover:opacity-80 transition">
                  {card.link}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}