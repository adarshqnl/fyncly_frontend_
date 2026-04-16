// ReportSection.jsx
import { CheckCircle } from "lucide-react";
import heroImg from "../../../assets/images/HomeImages/HomeReport.png";

export default function ReportSection() {
  const steps = [
    {
      title: "Enter Business Details",
      desc: "Create an account using your email address or social media profile. Quick and straightforward registration process.",
    },
    {
      title: "Input Financial Data",
      desc: "Monitor the status of your transactions with instant updates and notifications.",
    },
    {
      title: "Auto Generate Report",
      desc: "Get assistance anytime with our dedicated support team ready to help with any issues or questions.",
    },
    {
      title: "Preview & Customize",
      desc: "Get assistance anytime with our dedicated support team ready to help with any issues or questions.",
    },
    {
      title: "Download & Apply",
      desc: "Get assistance anytime with our dedicated support team ready to help with any issues or questions.",
    },
  ];

  return (
    <section className="w-full bg-[#f5f5f5] py-16 px-6 relative overflow-hidden">
      {/* Vertical Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px)] bg-[size:40px_100%] opacity-60"></div>

      <div className="relative max-w-[1450px] mx-auto grid md:grid-cols-[1fr_1.2fr] gap-8 items-center min-h-[760px]">
        {/* Left Content */}
        <div className="ml-4 md:ml-10 lg:ml-16 xl:ml-24">
          <h2 className="text-4xl md:text-5xl font-bold text-[#1a1a1a] leading-tight">
            Generate Your Detailed Project Report Now
          </h2>

          <p className="text-gray-500 mt-4 max-w-xl text-sm md:text-base">
            Integrating advanced technologies, fintech reshapes the financial
            landscape, making it more user-friendly and adaptive to modern needs.
          </p>

          <div className="mt-10 space-y-8">
            {steps.map((item, index) => (
              <div key={index} className="flex gap-4">
                <CheckCircle
                  size={18}
                  className="text-blue-600 mt-1 flex-shrink-0"
                />
                <div>
                  <h4 className="text-xl font-semibold text-[#1f1f1f]">
                    {item.title}
                  </h4>
                  <p className="text-gray-500 text-sm mt-2 max-w-lg leading-6">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Bottom Image */}
        <div className="flex justify-end items-end h-full">
          <img
            src={heroImg}
            alt="Project Report"
            className="w-full max-w-[860px] lg:max-w-[980px] xl:max-w-[1080px] object-contain translate-x-6 lg:translate-x-16 translate-y-6 lg:translate-y-14"
          />
        </div>
      </div>
    </section>
  );
}