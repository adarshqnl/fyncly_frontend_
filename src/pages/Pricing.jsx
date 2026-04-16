// PricingGridSection.jsx
import { CheckCircle, ChevronRight } from "lucide-react";

export default function Pricing() {
  const plans = [
    {
      badge: "MOST POPULAR",
      tag: "STANDARD",
      name: "Basic",
      price: "₹2,499",
      desc: "For individuals and small business owners",
      button: "Buy now",
      active: true,
    },
    {
      badge: "",
      tag: "TEAM",
      name: "Pro",
      price: "₹5,999",
      desc: "Up to 5 users",
      button: "Buy now",
      active: false,
    },
    {
      badge: "",
      tag: "TEAM",
      name: "Pro",
      price: "₹12,499",
      desc: "Up to 5 users",
      button: "Buy now",
      active: false,
    },
    {
      badge: "",
      tag: "TEAM",
      name: "Pro",
      price: "₹3,999",
      desc: "Up to 5 users",
      button: "Buy now",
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
    <section className="w-full bg-[#f5f5f5] py-20 px-6 relative overflow-hidden">
      {/* Background vertical lines */}
      <div className="absolute inset-0  opacity-60"></div>

      <div className="relative max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-14">
          <h2 className="text-5xl md:text-6xl font-bold text-[#111] leading-tight">
            Simple, <span className="text-blue-600">Scalable Pricing</span>
          </h2>

          <p className="text-gray-500 mt-5 max-w-3xl mx-auto text-lg leading-8">
            High-quality bank-ready reports for any scale. We offer Purchasing
            Power Parity (PPP) discounts for growing economies.
          </p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {plans.map((plan, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl shadow-sm p-6 relative"
            >
              {/* Badge */}
              {plan.badge && (
                <span className="absolute -top-3 left-6 bg-blue-500 text-white text-xs font-semibold px-3 py-1 rounded-md">
                  {plan.badge}
                </span>
              )}

              <div className="grid grid-cols-2 gap-6 items-start">
                {/* Left Side */}
                <div className="border-r pr-6">
                  <span className="text-[11px] px-3 py-1 rounded-md border text-gray-400 font-medium">
                    {plan.tag}
                  </span>

                  <h3 className="text-xl font-semibold mt-4 text-[#111]">
                    {plan.name}
                  </h3>

                  <h4 className="text-5xl font-bold mt-3 text-[#111]">
                    {plan.price}
                    <span className="text-sm text-gray-400 font-normal">
                      /yr
                    </span>
                  </h4>

                  <p className="text-gray-500 text-sm mt-3 leading-6">
                    {plan.desc}
                  </p>

                  <button
                    className={`mt-6 px-5 py-3 rounded-xl flex items-center gap-2 text-sm font-medium ${
                      plan.active
                        ? "bg-yellow-400 text-black"
                        : "bg-gray-200 text-gray-400"
                    }`}
                  >
                    {plan.button}
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Right Side */}
                <div className="space-y-5">
                  {features.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <CheckCircle
                        size={16}
                        className="text-blue-500 flex-shrink-0"
                      />
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View More */}
        <div className="flex justify-end mt-10">
          <button className="flex items-center gap-2 text-black font-medium hover:text-blue-600 transition">
            View More <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}