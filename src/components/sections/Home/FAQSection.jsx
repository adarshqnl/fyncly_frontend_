// FAQSection.jsx
import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: "What is a project report for a bank loan?",
      answer:
        "A project report is a detailed document outlining your business plan, financial projections, and feasibility, required by banks to evaluate your loan application.",
    },
    {
      question: "How does your platform generate project reports?",
      answer:
        "Our platform uses smart automation to generate structured loan-ready reports instantly based on your inputs.",
    },
    {
      question: "Are the reports accepted by banks?",
      answer:
        "Yes, reports are prepared in a professional format commonly used for loan applications.",
    },
    {
      question: "Can I edit the generated report?",
      answer:
        "Yes, you can update details and regenerate the report anytime.",
    },
    {
      question: "How does your pricing work?\nWe",
      answer:
        "We offer affordable plans based on your usage and report requirements.",
    },
  ];

  return (
    <section className="w-full bg-[#f5f5f5] py-16 md:py-20 px-4 md:px-6 relative overflow-hidden">
      {/* vertical background lines */}
      <div className="absolute inset-0 opacity-40 bg-[linear-gradient(to_right,#e8e8e8_1px,transparent_1px)] bg-[size:40px_100%]" />

      <div className="relative max-w-7xl mx-auto grid lg:grid-cols-[340px_1fr] gap-10 lg:gap-16">
        {/* LEFT SIDE */}
        <div>
          <h2 className="text-[52px] md:text-[64px] font-semibold leading-[0.95] tracking-[-0.04em] text-[#111]">
            Frequently
            <br />
            Asked
            <br />
            Questions
          </h2>

          <p className="mt-10 text-[16px] text-[#666]">Ask any questions</p>

          <a
            href="mailto:fyncly@gmail.com"
            className="mt-3 block text-[30px] md:text-[44px] font-medium tracking-[-0.03em] text-[#2563ff] hover:opacity-80 transition"
          >
            fyncly@gmail.com
          </a>
        </div>

        {/* RIGHT SIDE */}
        <div className="pt-2">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                className="border-b border-[#dcdcdc]"
              >
                <button
                  onClick={() =>
                    setOpenIndex(isOpen ? -1 : index)
                  }
                  className="w-full flex items-center justify-between gap-4 py-6 text-left"
                >
                  <span className="text-[22px] md:text-[34px] leading-[1.15] tracking-[-0.03em] font-medium text-[#111]">
                    {item.question}
                  </span>

                  <span className="shrink-0 text-[#111]">
                    {isOpen ? (
                      <Minus size={22} strokeWidth={1.8} />
                    ) : (
                      <Plus size={22} strokeWidth={1.8} />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="pb-5 pr-12 max-w-3xl">
                    <p className="text-[14px] md:text-[16px] leading-6 text-[#666] whitespace-pre-line">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}