// FeaturesSection.jsx
export default function FeaturesSection() {
  const features = [
    {
      title: "Automated Calculations",
      desc: "Complex financial ratios and projections calculated instantly with 100% accuracy.",
      bg: "bg-[#0157FE]",
      text: "text-white",
    },
    {
      title: "Instant Generation",
      desc: "Download professional PDF reports in seconds, ready for bank submission.",
      bg: "bg-[#FFE100]",
      text: "text-black",
    },
    {
      title: "Real Time Data Processing",
      desc: "Instantly processes data for accurate financial outputs",
      bg: "bg-[#0157FE]",
      text: "text-white",
    },
    {
      title: "Smart Input Assistance",
      desc: "Provides smart suggestions to ensure accurate financial inputs.",
      bg: "bg-[#FFE100]",
      text: "text-black",
    },
  ];

  return (
    <section className="w-full bg-[#f5f5f5] py-16 px-6 relative overflow-hidden">
      {/* vertical lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px)] bg-[size:40px_100%] opacity-50"></div>

      <div className="relative max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-[#111]">
            Precision Engineered Features
          </h2>
          <p className="text-gray-400 mt-2 text-sm">
            Everything you need to transform raw data into professional financial
            documentation.
          </p>
        </div>

        {/* Cards */}
        <div className="space-y-6">
          {features.map((item, index) => (
            <div
              key={index}
              className={`${item.bg} ${item.text} rounded-[22px] px-10 py-8 grid md:grid-cols-2 gap-6 items-center`}
            >
              <h3 className="text-2xl font-semibold leading-snug">
                {item.title}
              </h3>
              <p className="text-base leading-7 max-w-md">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}