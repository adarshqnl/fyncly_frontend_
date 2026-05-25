// PricingSection.jsx
import { CheckCircle2, ChevronRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function PricingSection() {
  const plans = [
    {
      badge: "MOST POPULAR",
      tag: "STANDARD",
      name: "Basic",
      price: "₹2,499",
      desc: "For individuals and small business owners",
      btn: "Buy now",
      active: true,
    },
    {
      tag: "TEAM",
      name: "Pro",
      price: "₹5,999",
      desc: "Up to 5 users",
      btn: "Buy now",
      active: false,
    },
  ];

  const features = [
    "5 Reports Per Year",
    "Standard Templates",
    "PDF Downloads",
    "Standard Templates",
    "PDF Downloads",
  ];

  return (
    <section className="w-full bg-[#f4f4f6] px-4 md:px-8 py-16 md:py-20 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* TOP CONTENT */}
        <div className="grid md:grid-cols-2 gap-10 md:gap-20 items-start mb-14">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#e6e6e8] bg-white text-[12px] text-[#555] shadow-sm">
              <Sparkles size={13} className="text-[#8c8c8c]" />
              How it works?
            </div>

            <h2 className="mt-5 text-[34px] md:text-[50px] leading-[1.05] font-semibold tracking-[-0.03em] text-[#1d1d1f]">
              Budget-friendly pricing
              <br />
              alternatives
            </h2>

            <p className="mt-4 text-[15px] leading-6 text-[#666] max-w-md">
              Affordability is at the core of our platform, making professional
              project reports accessible to everyone.
            </p>
          </div>

          <div className="md:pl-12 pt-2">
            <p className="text-[12px] italic text-[#a0a0a0]">
              Top-tier Project quality
            </p>

            <p className="mt-5 text-[18px] leading-7 text-[#555] max-w-sm">
              Stop paying every time the bank asks for a change.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/contact" className="h-10 px-5 rounded-lg bg-white border border-[#ececec] shadow-sm text-[14px] text-[#222] flex items-center gap-2 hover:shadow-md transition">
                Contact Us
                <ChevronRight size={15} />
              </Link>

              <span className="text-[13px] text-[#8a8a8a]">
                • For enterprise-level purchases
              </span>
            </div>
          </div>
        </div>

        {/* CARDS */}
        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((plan, index) => (
            <div
              key={index}
              className="relative rounded-3xl bg-white border border-[#ececec] p-6 md:p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_25px_60px_rgba(0,0,0,0.18)] shadow-[0_18px_45px_rgba(0,0,0,0.12)]"
            >
              {/* BADGE */}
              {plan.badge && (
                <div className="absolute -top-3 left-6 bg-blue-600 text-white text-[11px] font-medium px-3 py-1 rounded-md tracking-wide shadow-lg">
                  {plan.badge}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-[0.95fr_1.05fr] gap-6">
                {/* LEFT */}
                <div className="sm:border-r border-[#ececec] sm:pr-6">
                  <span className="inline-block text-[10px] tracking-wide text-[#9b9b9b] border border-[#ececec] rounded-md px-3 py-1 bg-[#fafafa]">
                    {plan.tag}
                  </span>

                  <h3
                    className={`mt-4 text-[22px] font-semibold ${
                      index === 1 ? "text-[#2563eb]" : "text-[#222]"
                    }`}
                  >
                    {plan.name}
                  </h3>

                  <div className="mt-2 flex items-end gap-1">
                    <span className="text-[42px] leading-none font-semibold tracking-[-0.03em] text-[#1f1f1f]">
                      {plan.price}
                    </span>
                    <span className="text-[14px] text-[#8d8d8d] mb-1">/yr</span>
                  </div>

                  <p className="mt-2 text-[14px] leading-5 text-[#777] max-w-[220px]">
                    {plan.desc}
                  </p>

                  <Link
                    to="/pricing"
                    className={`mt-6 h-11 px-5 rounded-xl text-[14px] font-medium flex items-center gap-2 transition ${
                      plan.active
                        ? "bg-[#ffd600] text-black hover:brightness-95"
                        : "bg-[#e7e7e7] text-[#9a9a9a] hover:bg-[#d5d5d5]"
                    }`}
                  >
                    {plan.btn}
                    <ChevronRight size={16} />
                  </Link>
                </div>

                {/* RIGHT */}
                <div className="space-y-4 pt-1">
                  {features.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 text-[14px] text-[#444]"
                    >
                      <CheckCircle2
                        size={16}
                        className="text-[#3b82f6] shrink-0"
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <p className="mt-10 text-center text-[13px] leading-6 text-[#8b8b8b] max-w-4xl mx-auto">
          To support businesses and individuals globally, we provide PPP-based
          pricing for our project report services. You may apply by submitting
          valid identification (business proof, student ID, or government ID)
          via our <Link to="/contact" className="underline hover:text-[#555] transition">Contact page</Link> for verification
        </p>
      </div>
    </section>
  );
}