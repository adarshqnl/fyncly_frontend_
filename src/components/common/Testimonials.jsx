// Testimonials.jsx
import React from "react";

const testimonials = [
  {
    name: "Rahul Sharma",
    role: "Small Business Owner, Delhi",
    avatar: "https://i.pravatar.cc/48?img=11",
    rating: 5,
    text: "Got my PMEGP loan approved in 3 weeks! The project report Fyncly generated was accepted by the bank without any changes. Saved me ₹8,000 in consultant fees.",
  },
  {
    name: "Priya Nair",
    role: "Chartered Accountant, Kochi",
    avatar: "https://i.pravatar.cc/48?img=16",
    rating: 5,
    text: "I use Fyncly for all my clients now. The MUDRA report format is exactly what banks need. My clients get faster approvals and I deliver faster — everyone wins.",
  },
  {
    name: "Arvind Patel",
    role: "Startup Founder, Ahmedabad",
    avatar: "https://i.pravatar.cc/48?img=13",
    rating: 5,
    text: "The CGTMSE report was ready in 8 minutes. Unbelievable. My banker said it was one of the most well-structured reports he'd seen. 100% recommended.",
  },
];

function Stars({ count = 5 }) {
  return (
    <div className="flex gap-0.5">
      {[...Array(count)].map((_, i) => (
        <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="bg-white py-20 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-blue-500 text-sm font-semibold uppercase tracking-widest mb-3">
            Testimonials
          </p>
          <h2 className="text-4xl font-extrabold text-gray-900 leading-tight">
            Trusted by <span className="text-blue-500">320,000+</span> customers
          </h2>
          <p className="text-gray-500 mt-4 text-base">
            Entrepreneurs, CAs, and consultants across India rely on Fyncly every day.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="bg-gray-50 rounded-2xl p-7 border border-gray-100 hover:shadow-lg hover:border-blue-100 transition-all duration-300 flex flex-col gap-4"
            >
              <Stars count={t.rating} />
              <p className="text-gray-600 text-sm leading-relaxed flex-1">"{t.text}"</p>
              <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="text-gray-900 font-semibold text-sm">{t.name}</p>
                  <p className="text-gray-400 text-xs">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
