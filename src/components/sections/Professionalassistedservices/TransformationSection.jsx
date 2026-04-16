// TransformationSection.jsx
import { X, Check } from "lucide-react";

export default function TransformationSection() {
  const beforeItems = [
    "Doing all complex calculations manually",
    "Writing report content manually",
    "Using Excel and spending 4+ hours per report",
  ];

  const afterItems = [
    "Create a complete report in just 10 minutes",
    "Automated calculations and content generation",
    "Unlimited edits and instant downloads",
  ];

  return (
    <section className="w-full bg-[#f5f5f5] py-20 px-6 relative overflow-hidden">
      {/* Background vertical lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px)] bg-[size:40px_100%] opacity-50"></div>

      <div className="relative max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-14">
          <p className="text-xs font-semibold tracking-widest text-blue-600 uppercase">
            Transformation
          </p>

          <h2 className="text-4xl md:text-5xl font-bold text-[#111] mt-3">
            Redefine your financial workflow
          </h2>

          <p className="text-gray-500 mt-4 max-w-2xl mx-auto leading-7">
            Finline automates the heavy lifting of financial reporting, turning
            hours of manual labor into minutes of high-value analysis.
          </p>
        </div>

        {/* Compare Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Before */}
          <div className="bg-white rounded-2xl border p-8">
            <span className="inline-block text-[10px] font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-500 uppercase">
              Before Using Finline
            </span>

            <h3 className="text-3xl font-semibold text-[#111] mt-5">
              The Manual Grind
            </h3>

            <div className="mt-8 space-y-4">
              {beforeItems.map((item, index) => (
                <div
                  key={index}
                  className={`rounded-xl px-5 py-4 flex items-center gap-4 ${
                    index === 1 ? "bg-purple-50" : "bg-red-50"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      index === 1
                        ? "bg-purple-100 text-purple-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    <X size={15} />
                  </div>

                  <p className="text-sm text-gray-700">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* After */}
          <div className="bg-white rounded-2xl p-8">
            <span className="inline-block text-[10px] font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-600 uppercase">
              After Using Fyncly
            </span>

            <h3 className="text-3xl font-semibold text-[#111] mt-5">
              The Fyncly Advantage
            </h3>

            <div className="mt-8 space-y-4">
              {afterItems.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl px-5 py-4 flex items-center gap-4 bg-blue-50"
                >
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center">
                    <Check size={15} />
                  </div>

                  <p className="text-sm font-medium text-gray-800">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}