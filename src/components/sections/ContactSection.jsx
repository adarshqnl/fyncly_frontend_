// components/sections/ContactSection.jsx
import React, { useState } from "react";
import {
  Mail,
  Phone,
  MessageSquare,
  MapPin,
  ArrowRight,
  Globe,
  Share2,
  Link,
} from "lucide-react";

export default function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const socials = [Globe, Share2, Link];

  const supportCards = [
    {
      icon: Mail,
      title: "Email Support",
      subtitle: "Detailed inquiries and assistance",
      detail: "support@fyncly.com",
    },
    {
      icon: Phone,
      title: "Phone Support",
      subtitle: "Direct human interaction",
      detail: "994566555",
    },
    {
      icon: MessageSquare,
      title: "Live Chat",
      subtitle: "Real-time instant help",
      detail: "9am to 6pm",
    },
    {
      icon: MapPin,
      title: "Office Location",
      subtitle: "Headquarters address",
      detail: "Kerala,India",
    },
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSubmitted(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.message) {
      alert("Please fill required fields");
      return;
    }

    console.log(form);

    setSubmitted(true);
    setForm({
      name: "",
      email: "",
      phone: "",
      message: "",
    });
  };

  return (
    <section className="relative bg-[#f5f5f5] overflow-hidden py-14 md:py-20 px-4 md:px-8 lg:px-10">
      {/* Background Grid */}
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: `
          linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)
        `,
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative max-w-[1540px] mx-auto">
        {/* TOP AREA */}
        <div className="grid lg:grid-cols-[540px_1fr_70px] gap-x-8 items-start">
          {/* LEFT TITLE */}
          <div className="pt-1">
            <h2 className="text-[34px] md:text-[56px] font-bold leading-[1.02] tracking-[-0.03em] text-black">
              Get in touch with us{" "}
              <span className="inline-block ml-2">We're</span>
              <br />
              <span className="text-[#1457ff]">here to assist you</span>
            </h2>
          </div>

          {/* FORM */}
          <div className="pt-20">
            <form onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-3 gap-x-8 gap-y-8">
                <div>
                  <label className="block text-[15px] text-black mb-3">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full bg-transparent border-0 border-b border-black/10 pb-3 outline-none focus:border-black text-[15px]"
                  />
                </div>

                <div>
                  <label className="block text-[15px] text-black mb-3">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full bg-transparent border-0 border-b border-black/10 pb-3 outline-none focus:border-black text-[15px]"
                  />
                </div>

                <div>
                  <label className="block text-[15px] text-black mb-3">
                    Phone Number (optional)
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full bg-transparent border-0 border-b border-black/10 pb-3 outline-none focus:border-black text-[15px]"
                  />
                </div>

                <div className="md:col-span-3 pt-3">
                  <label className="block text-[15px] text-black mb-3">
                    Message
                  </label>
                  <textarea
                    rows="1"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    className="w-full resize-none bg-transparent border-0 border-b border-black/10 pb-3 outline-none focus:border-black text-[15px]"
                  />
                </div>

                <div className="md:col-span-3 pt-5">
                  <button
                    type="submit"
                    className="h-[58px] px-7 rounded-full bg-[#111] text-white text-[14px] font-medium inline-flex items-center gap-2 hover:bg-black transition-all"
                  >
                    Leave us a Message
                    <ArrowRight size={15} />
                  </button>

                  {submitted && (
                    <p className="mt-3 text-green-600 text-sm">
                      Message sent successfully!
                    </p>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* SOCIAL */}
          <div className="hidden lg:flex flex-col gap-4 pt-1 items-end">
            {socials.map((Icon, i) => (
              <button
                key={i}
                className="w-9 h-9 rounded-full border border-black/10 bg-white flex items-center justify-center hover:bg-black hover:text-white transition-all"
              >
                <Icon size={14} />
              </button>
            ))}
          </div>
        </div>

        {/* BOTTOM AREA */}
        <div className="mt-20">
          <h3 className="text-[26px] md:text-[44px] font-bold tracking-[-0.03em] text-[#111] leading-tight">
            Contact Our <span className="text-[#1457ff]">Support Team</span>
          </h3>

          <p className="mt-3 text-[15px] text-black/55 max-w-[920px] leading-7">
            Have questions about loan reports or need assistance? Our team is
            here to help you every step of the way.
          </p>

          {/* SUPPORT CARDS */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
            {supportCards.map(({ icon: Icon, title, subtitle, detail }, i) => (
              <div
                key={i}
                className="bg-[#ffe600] rounded-[12px] px-4 pt-4 pb-5 min-h-[150px]"
              >
                <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center mb-5">
                  <Icon size={17} />
                </div>

                <h4 className="text-[17px] font-semibold text-black leading-tight">
                  {title}
                </h4>

                <p className="text-[12px] text-black/75 mt-3 leading-5">
                  {subtitle}
                </p>

                <p className="text-[15px] text-black mt-3 font-medium break-words">
                  {detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}