// components/sections/ContactSection.jsx
import React, { useState, useEffect } from "react";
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
    service: "",
    message: "",
  });

  const [services, setServices] = useState([]);

  // Pre-fill name/email for logged-in users
  const loggedInUser = JSON.parse(localStorage.getItem('user') || 'null');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (loggedInUser) {
      setForm(f => ({ ...f, name: loggedInUser.name || '', email: loggedInUser.email || '' }));
    }
    // Fetch active services for the dropdown
    fetch("http://localhost:5000/api/services")
      .then(r => r.json())
      .then(d => setServices(d.services || []))
      .catch(() => { });
  }, []);

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const socials = [Globe, Share2, Link];

  // ── Contact actions ──
  const WHATSAPP_NUMBER = "919846333075"
  const SUPPORT_EMAIL = "support@fyncly.com"
  const MAP_URL = "https://www.google.com/maps/search/LuLu+Hypermarket+Edappally+Kochi+Kerala+682024"

  const supportCards = [
    {
      icon: Mail,
      title: "Email Support",
      subtitle: "Detailed inquiries and assistance",
      detail: SUPPORT_EMAIL,
      href: `https://mail.google.com/mail/?view=cm&to=${SUPPORT_EMAIL}&su=Enquiry`,
    },
    {
      icon: Phone,
      title: "Phone Support",
      subtitle: "Direct human interaction",
      detail: "+91 9846333075",
      href: `tel:+919846333075`,
    },
    {
      icon: MessageSquare,
      title: "Live Chat",
      subtitle: "Real-time instant help · 9am–6pm",
      detail: "Chat on WhatsApp",
      href: `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Fyncly%20Team!%20I%20have%20an%20enquiry.%20Please%20assist%20me.`,
    },
    {
      icon: MapPin,
      title: "Office Location",
      subtitle: "Headquarters address",
      detail: "LuLu Mall, Edappally, Kochi",
      href: MAP_URL,
    },
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSubmitted(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setError("Please fill in Name, Email and Message.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const headers = { "Content-Type": "application/json" };
      // Send token if logged in so backend links message to user account
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers,
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send message");
      setSubmitted(true);
      // Only clear message + phone — keep name/email for logged-in users
      setForm(f => ({ ...f, phone: "", service: "", message: "" }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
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
              {/* Row 1 — Name + Email */}
              <div className="grid md:grid-cols-2 gap-x-8 gap-y-8">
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
              </div>

              {/* Row 2 — Phone + Service (service shown only when available) */}
              <div className={`grid gap-x-8 gap-y-8 mt-8 ${services.length > 0 ? 'md:grid-cols-2' : 'md:grid-cols-1 max-w-xs'}`}>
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

                {services.length > 0 && (
                  <div>
                    <label className="block text-[15px] text-black mb-3">
                      Service
                    </label>
                    <div className="relative">
                      <select
                        name="service"
                        value={form.service}
                        onChange={handleChange}
                        className={`w-full bg-transparent border-0 border-b border-black/10 pb-3 outline-none focus:border-black text-[15px] cursor-pointer appearance-none pr-6 ${form.service ? 'text-black' : 'text-black/30'}`}
                      >
                        <option value="" className="text-black/40">Select a service…</option>
                        {services.map(s => (
                          <option key={s.id} value={s.name} className="text-black">{s.name}</option>
                        ))}
                      </select>
                      {/* Custom arrow */}
                      <svg className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>

              {/* Row 3 — Message */}
              <div className="mt-8">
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

              {/* Row 4 — Submit */}
              <div className="mt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className="h-[58px] px-7 rounded-full bg-[#111] text-white text-[14px] font-medium inline-flex items-center gap-2 hover:bg-black transition-all disabled:opacity-60"
                >
                  {loading ? "Sending…" : "Leave us a Message"}
                  {!loading && <ArrowRight size={15} />}
                </button>

                {error && (
                  <p className="mt-3 text-red-500 text-sm">{error}</p>
                )}
                {submitted && (
                  <p className="mt-3 text-green-600 text-sm font-medium">
                    ✅ Message sent! We'll get back to you shortly.
                  </p>
                )}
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
            {supportCards.map(({ icon: Icon, title, subtitle, detail, href }, i) => (
              <a
                key={i}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#ffe600] rounded-[12px] px-4 pt-4 pb-5 min-h-[150px] block cursor-pointer hover:brightness-95 hover:shadow-md transition-all"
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

                <p className="text-[15px] text-black mt-3 font-medium break-words underline-offset-2 hover:underline">
                  {detail}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}