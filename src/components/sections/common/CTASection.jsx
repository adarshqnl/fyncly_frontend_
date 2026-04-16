// CTASection.jsx
import { Link } from "react-router-dom";

export default function CTASection() {
  return (
    <section className="w-full bg-[#f5f5f5] py-16 px-4 md:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="relative overflow-hidden rounded-[28px] px-6 py-12 md:py-14 text-center bg-gradient-to-r from-[#FEDC01] to-[#FFF200] shadow-[0_20px_50px_rgba(0,0,0,0.08)]">

          {/* subtle vertical lines */}
          <div className="absolute inset-0 opacity-30 bg-[linear-gradient(to_right,rgba(255,255,255,0.18)_1px,transparent_1px)] bg-[size:58px_100%]"></div>

          {/* soft glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.18),transparent_60%)]"></div>

          {/* content */}
          <div className="relative z-10 max-w-4xl mx-auto">
            <h2 className="text-[34px] md:text-[58px] font-bold text-black leading-[1.08] tracking-[-0.03em]">
              Generate Professional Loan
              <br />
              Project Reports Instantly
            </h2>

            <p className="mt-4 text-black/75 text-[15px] md:text-[18px] leading-6 md:leading-7 max-w-2xl mx-auto">
              Create accurate, bank-ready project reports in minutes with smart
              automation designed to simplify your loan application process
            </p>

            {/* Scroll to Top + Open Page */}
            <Link
              to="/createproject"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-block mt-7 bg-white text-black text-[14px] md:text-[15px] font-medium px-7 py-3 rounded-full shadow-[0_8px_20px_rgba(0,0,0,0.12)] hover:scale-105 transition duration-300"
            >
              Create Project Report
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}