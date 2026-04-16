// TestimonialsSection.jsx
import { MessageSquare, ChevronRight } from "lucide-react";

import user1 from "../../../assets/images/users/user1.jpg";
import user2 from "../../../assets/images/users/user2.jpg";
import user3 from "../../../assets/images/users/user3.jpg";
import user4 from "../../../assets/images/users/user4.jpg";
import user5 from "../../../assets/images/users/user5.jpg";
import user6 from "../../../assets/images/users/user6.jpg";

export default function TestimonialsSection() {
  const reviews = [
    {
      name: "Marvin McKinney",
      role: "Business Owner",
      username: "@oguzyagizkara",
      date: "OCT 15, 2026",
      image: user1,
      text: "Fyncly made creating my project report for a bank loan completely hassle-free. The process was quick, the pricing was fair",
      height: "h-[280px]",
    },
    {
      name: "Darlene Robertson",
      role: "Founder",
      username: "@yigitkonur",
      date: "OCT 15, 2026",
      image: user2,
      text: "The platform simplified our loan documentation process. The project report was well-structured, accurate, and met all banking requirements. Excellent service overall.\n\nI generated my loan project report in minutes!",
      height: "h-[350px]",
    },
    {
      name: "Brooklyn Simmons",
      role: "Co-founder",
      username: "@ensaktas",
      date: "OCT 15, 2026",
      image: user3,
      text: "Fyncly made creating my project report for a bank loan completely hassle-free. The process was quick, the pricing was fair",
      height: "h-[280px]",
    },
    {
      name: "Arlene McCoy",
      role: "Founder",
      username: "@nusualabuga",
      date: "OCT 15, 2026",
      image: user4,
      text: "The platform simplified our loan documentation process. The project report was well-structured, accurate, and met all banking requirements. Excellent service overall.",
      height: "h-[290px]",
    },
    {
      name: "Robert Fox",
      role: "Founder",
      username: "@rgdiler",
      date: "OCT 15, 2026",
      image: user5,
      text: "I am one of the lucky ones who tested the AlignUI Design System and if you think it's overdue, you are wrong. Erşad and his team will be the best in the market and when you see the design system you will regret if you didn’t pre-order 👍",
      height: "h-[290px]",
    },
    {
      name: "Jacob Jones",
      role: "Founder",
      username: "@erkantem",
      date: "OCT 15, 2026",
      image: user6,
      text: "The platform simplified our loan documentation process. The project report was well-structured, accurate, and met all banking requirements. Excellent service overall.",
      height: "h-[280px]",
    },
  ];

  return (
    <section className="w-full bg-[#f4f4f4] py-16 md:py-24 px-4 overflow-hidden">
      <div className="max-w-[1320px] mx-auto">
        {/* Heading */}
        <h2 className="text-center text-[34px] md:text-[52px] font-semibold tracking-[-0.03em] text-[#111]">
          More than 1.5 lakh happy customers are using Finline
        </h2>

        {/* Top Content */}
        <div className="grid lg:grid-cols-2 gap-12 mt-14 mb-14">
          <div>
            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#e7e7e7] bg-white text-sm shadow-sm">
              <MessageSquare size={15} />
              User Feedback
            </button>

            <h3 className="mt-7 text-[38px] md:text-[58px] font-semibold leading-[1.05] tracking-[-0.03em] text-[#111]">
              Explore User Feedback
            </h3>

            <p className="mt-4 text-[17px] text-[#666] leading-8 max-w-[560px]">
              Explore feedback from users who streamlined their project report
              creation process
            </p>
          </div>

          <div className="lg:pl-28">
            <p className="text-[12px] text-[#999] italic mb-4">
              Gathering feedback all the time ✓
            </p>

            <p className="text-[26px] font-light text-[#555] leading-[1.65] max-w-[500px]">
              Hear from business owners and professionals who tested our beta
              platform for generating loan-ready project reports."
            </p>
          </div>
        </div>

        {/* DESKTOP EXACT CARD LAYOUT */}
        <div className="hidden lg:grid grid-cols-3 gap-6 items-start">
          {/* Column 1 */}
          <div className="flex flex-col gap-6">
            <Card data={reviews[0]} />
            <Card data={reviews[3]} />
          </div>

          {/* Column 2 */}
          <div className="flex flex-col gap-6 mt-4">
            <Card data={reviews[1]} />
            <Card data={reviews[4]} />
          </div>

          {/* Column 3 */}
          <div className="flex flex-col gap-6">
            <Card data={reviews[2]} />
            <Card data={reviews[5]} />
          </div>
        </div>

        {/* Mobile */}
        <div className="grid lg:hidden md:grid-cols-2 gap-6">
          {reviews.map((item, i) => (
            <Card key={i} data={item} />
          ))}
        </div>

        {/* Bottom Button */}
        <div className="flex justify-end mt-10">
          <button className="inline-flex items-center gap-2 text-[17px] font-medium text-[#111] hover:gap-3 duration-300">
            View More
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

function Card({ data }) {
  return (
    <div
      className={`${data.height} bg-white border border-[#e7e7e7] rounded-[22px] px-5 pt-4 pb-5 shadow-[0_10px_24px_rgba(0,0,0,0.04)] relative overflow-hidden`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={data.image}
            alt={data.name}
            className="w-11 h-11 rounded-full object-cover shrink-0"
          />

          <div className="min-w-0">
            <h4 className="text-[14px] font-semibold text-[#111] truncate">
              {data.name}
            </h4>
            <p className="text-[11px] text-[#8f8f8f] truncate">
              {data.username}
            </p>
          </div>
        </div>

        <span className="px-3 py-[4px] text-[11px] text-[#9a9a9a] border border-[#ececec] rounded-full whitespace-nowrap">
          {data.role}
        </span>
      </div>

      {/* Text */}
      <p className="mt-6 text-[15px] text-[#555] leading-9 whitespace-pre-line">
        {data.text}
      </p>

      {/* Footer */}
      <p className="absolute bottom-4 left-5 text-[11px] tracking-[0.08em] text-[#a0a0a0]">
        {data.date}
      </p>
    </div>
  );
}