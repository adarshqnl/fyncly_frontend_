// FinancialIntelligenceSection.jsx
import blogHero from "../../../assets/images/Blogimages/BlogImages.png";

export default function FinancialIntelligenceSection() {
  return (
    <section className="w-full bg-[#f5f5f5] py-20 px-6 relative overflow-hidden">
      {/* background lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px)] bg-[size:40px_100%] opacity-60"></div>

      <div className="relative max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center max-w-4xl mx-auto mb-14">
          <h2 className="text-5xl md:text-6xl font-bold text-[#111] leading-tight">
            Financial Intelligence
            <br />
            for <span className="text-blue-600">Professionals</span>
          </h2>

          <p className="text-gray-500 mt-5 text-lg leading-8">
            Master the complexities of project reporting and achieve effortless
            bank compliance with Fyncly's curated industry analysis.
          </p>
        </div>

        {/* Content */}
        <div className="grid md:grid-cols-2 gap-10 items-center">
          {/* Left Image */}
          <div className="flex justify-start items-end h-full">
            <img
              src={blogHero}
              alt="Financial professional working on a project report"
              className="w-full max-w-[680px] md:-ml-8 md:mt-8 object-contain"
            />
          </div>

          {/* Right Content */}
          <div className="max-w-md md:ml-auto">
            <h3 className="text-4xl font-semibold text-[#111] leading-snug">
              How to Create a Bank-
              <br />
              Ready Project Report in 2024
            </h3>

            <p className="text-gray-500 mt-5 leading-7">
              Navigating the evolving regulatory landscape requires more than
              just numbers. Learn the strategies that help businesses secure
              loan approvals faster with well-structured project reports.
            </p>

            <button className="mt-8 bg-black text-white px-7 py-3 rounded-full font-medium hover:scale-105 transition">
              Read More
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}