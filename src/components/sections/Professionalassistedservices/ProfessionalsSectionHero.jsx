// ProfessionalsSectionHero.jsx
export default function ProfessionalsSectionHero() {
  const stats = [
    {
      icon: (
        <svg
          className="w-5 h-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
      value: "3700+",
      label: "Reports created in past 24 hours",
    },
    {
      icon: (
        <svg
          className="w-5 h-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
      value: "10000+",
      label: "Professionals using platform",
    },
    {
      icon: (
        <svg
          className="w-5 h-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      value: "40x return",
      label: "400% ROI possible",
    },
  ];

  return (
    <section
      className="w-full px-6 py-20 overflow-hidden"
      style={{
        background: "#f1f1f1",
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 42px)",
      }}
    >
      <div className="max-w-[1500px] mx-auto flex flex-col items-center">
        {/* Heading */}
        <div className="text-center max-w-[980px]">
          <h1 className="text-[42px] md:text-[62px] font-extrabold leading-[1.05] tracking-[-0.03em] text-[#0f172a]">
            Complete Solution for Creating Multiple
            <br />
            <span className="text-blue-600">Project Reports</span>
          </h1>

          <p className="mt-8 text-[18px] md:text-[24px] leading-[1.5] text-[#5b5b66] max-w-[900px] mx-auto">
            Streamline your financial workflow with intelligent automation. Save
            hundreds of hours every month and scale your advisory practice with
            precision.
          </p>

          {/* Button */}
          <button className="mt-10 bg-[#f5d400] hover:bg-yellow-400 transition-all duration-200 text-black font-bold text-[18px] px-10 py-4 rounded-full shadow-sm">
            Get A FreeDemo
          </button>

          {/* Note */}
          <p className="mt-10 text-[18px] md:text-[22px] leading-[1.5] text-[#222] max-w-[1200px] mx-auto">
            Send us a WhatsApp message, and our team will get back to you with a
            complete demo of Finline’s project report creation
          </p>
        </div>

        {/* Stats Bar */}
        <div className="mt-14 w-full max-w-[1200px] bg-[#121212] rounded-[28px] px-6 md:px-10 py-4 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-3">
            {stats.map((stat, i) => (
              <div
                key={i}
                className={`flex flex-col items-center justify-center text-center py-6 px-6 ${
                  i !== 2 ? "md:border-r md:border-white/20" : ""
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-[#3d3d47] flex items-center justify-center mb-4">
                  {stat.icon}
                </div>

                <h3 className="text-white text-[38px] md:text-[42px] font-bold leading-none">
                  {stat.value}
                </h3>

                <p className="mt-2 text-white/80 text-[14px] md:text-[16px] leading-snug">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}