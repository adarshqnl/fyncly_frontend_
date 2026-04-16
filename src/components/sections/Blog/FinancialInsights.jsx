// FinancialInsights.jsx
import { ArrowUpRight } from "lucide-react";

import img1 from "../../../assets/Blogpost.jpg"; // building blue
import img2 from "../../../assets/Container.jpg"; // city night
import img3 from "../../../assets/Blogpost.jpg"; // tech blue
import img4 from "../../../assets/Container.jpg"; // dark abstract

export default function FinancialInsights() {
  const cards = [
    {
      tag: "COMPLIANCE",
      date: "MARCH 12, 2026",
      title: "Digital KYC: The Future of Instant Onboarding",
      desc: "Discover how biometric verification and blockchain are reshaping customer due diligence for SaaS platforms.",
      author: "James Sterling",
      image: img1,
    },
    {
      tag: "FINANCE TIPS",
      date: "MARCH 12, 2026",
      title: "Optimizing Cash Flow in Subscription Models",
      desc: "Strategies for managing revenue recognition and deferred income to maintain a healthy balance sheet.",
      author: "Elena Vance",
      image: img2,
    },
    {
      tag: "SAAS",
      date: "MARCH 12, 2026",
      title: "Lumina Ledger’s Q1 Tech Update",
      desc: "Introducing our new AI-powered anomaly detection for transaction monitoring and reporting.",
      author: "Marcus Chen",
      image: img3,
    },
    {
      tag: "COMPLIANCE",
      date: "MARCH 12, 2026",
      title: "The Future of Loan Approvals",
      desc: "Faster, smarter loan approvals powered by automation. Generate accurate financial reports that meet real banking standards.",
      author: "James Sterling",
      image: img2,
    },
    {
      tag: "FINANCE TIPS",
      date: "MARCH 12, 2026",
      title: "The Future of Financial Accuracy",
      desc: "Achieve unmatched financial accuracy with intelligent automation.Generate precise, error-free reports in seconds.",
      author: "Elena Vance",
      image: img1,
    },
    {
      tag: "SAAS",
      date: "MARCH 12, 2026",
      title: "AI-Powered Finance",
      desc: "Accelerate loan approvals with AI-driven financial insights.Generate accurate, bank-ready reports inseconds.",
      author: "Marcus Chen",
      image: img4,
    },
  ];

  return (
    <section className="w-full bg-[#ececec] py-14 px-5 md:px-10">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h2 className="text-[34px] md:text-[42px] font-bold text-[#1e1e1e] mb-10">
          Financial Insights
        </h2>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-5">
          {cards.map((card, index) => (
            <div
              key={index}
              className="bg-[#f8f8f8] rounded-[18px] overflow-hidden shadow-sm hover:shadow-md transition duration-300 flex flex-col"
            >
              {/* Image */}
              <div className="relative h-[210px] overflow-hidden">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover"
                />

                {/* Tag */}
                <span className="absolute top-3 left-3 bg-white text-[#1557ff] text-[10px] font-semibold px-3 py-1 rounded-full tracking-wide">
                  {card.tag}
                </span>
              </div>

              {/* Content */}
              <div className="p-5 flex flex-col flex-1">
                <p className="text-[10px] uppercase text-gray-400 font-semibold mb-3 tracking-wide">
                  {card.date}
                </p>

                <h3 className="text-[28px] md:text-[30px] font-semibold text-[#222] leading-tight mb-3">
                  {card.title}
                </h3>

                <p className="text-[14px] text-gray-500 leading-[1.5] mb-6">
                  {card.desc}
                </p>

                <div className="mt-auto pt-4 border-t border-gray-200 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#111]">
                    By {card.author}
                  </span>

                  <ArrowUpRight
                    size={16}
                    className="text-gray-300 group-hover:text-black"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}