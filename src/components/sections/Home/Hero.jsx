// Hero.jsx
import { useState, useEffect } from "react";
import heroIllustration from "../../../assets/images/HomeImages/HeroImage.png";
import chatButtonImg from "../../../assets/images/chaticon.png"

// ── WhatsApp config ──────────────────────────────────────────────
const WHATSAPP_NUMBER = "9846333075" // format: country code + number, no +

function openWhatsApp() {
  const user = JSON.parse(localStorage.getItem("user") || "null")
  let msg
  if (user) {
    msg =
      `Hi Fyncly Team! I have an enquiry.%0A%0A` +
      `Name: ${user.name || ""}%0A` +
      `Email: ${user.email || ""}%0A` +
      (user.phone ? `Phone: ${user.phone}%0A` : "") +
      `%0APlease assist me.`
  } else {
    msg = "Hi Fyncly Team! I have an enquiry. Please assist me."
  }
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank")
}

// ICONS
import shieldIcon from "../../../assets/images/icons/ContainerIcon.jpg";
import targetIcon from "../../../assets/images/icons/divicon.jpg";
import fileIcon from "../../../assets/images/icons/fileicon.jpg";
import bankIcon from "../../../assets/images/icons/networkicon.jpg";

const avatars = [
  "https://i.pravatar.cc/32?img=1",
  "https://i.pravatar.cc/32?img=2",
  "https://i.pravatar.cc/32?img=3",
  "https://i.pravatar.cc/32?img=4",
  "https://i.pravatar.cc/32?img=5",
];

const featureCards = [
  {
    icon: shieldIcon,
    title: "Trusted & Accurate",
    desc: "Delivering reliable and precise financial reports",
  },
  {
    icon: targetIcon,
    title: "Built for Precision",
    desc: "Engineered for high-precision financial reporting",
  },
  {
    icon: fileIcon,
    title: "Reliable Reports",
    desc: "Consistent and dependable financial reporting",
  },
  {
    icon: bankIcon,
    title: "Bank-Ready Output",
    desc: "Structured to meet standard banking requirements",
  },
];

function CheckBadge({ label }) {
  return (
    <div className="flex items-center gap-2 text-[13px] font-medium text-black">
      <span className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
        <svg
          className="w-3 h-3 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          viewBox="0 0 24 24"
        >
          <path d="M5 13l4 4L19 7" />
        </svg>
      </span>
      {label}
    </div>
  );
}

function StarRating() {
  return (
    <div className="flex items-center gap-0.5">
      {[...Array(5)].map((_, i) => (
        <svg
          key={i}
          className="w-3.5 h-3.5 text-yellow-400"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Hero() {
  const [count, setCount] = useState(0);
  const [chatOpen, setChatOpen] = useState(true);

  useEffect(() => {
    let start = 0;
    const end = 320;
    const timer = setInterval(() => {
      start += 8;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 25);

    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* HERO */}
      <section
        className="relative overflow-hidden"
        style={{
          backgroundColor: "#f2f2f2",
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, transparent 1px, transparent 65px)",
        }}
      >
        {/* TOP SECTION */}
        <div className="max-w-[1450px] mx-auto min-h-[620px] grid lg:grid-cols-2 items-center px-4 lg:px-8">

          {/* LEFT IMAGE EXACT POSITION */}
          <div className="relative flex items-end justify-start h-full">
            <img
              src={heroIllustration}
              alt="Hero"
              className="w-full max-w-[720px] xl:max-w-[780px] object-contain -ml-10 lg:-ml-16 xl:-ml-24 mt-8"
            />
          </div>

          {/* RIGHT CONTENT */}
          <div className="max-w-[580px] lg:ml-[-30px] xl:ml-[-10px] pt-8 lg:pt-0">
            <h1 className="text-[32px] sm:text-[42px] leading-[1.05] font-extrabold text-[#111827] tracking-tight">
              Get Your Loan Approved with our <br />
              Project{" "}
              <span className="text-blue-600">
                Reports in 10 Minutes
              </span>
            </h1>

            <p className="text-gray-600 text-[14px] mt-3">
              Generate Your Loan Project Report in Under 10 Minutes
            </p>

            <div className="flex flex-wrap gap-6 mt-6">
              <CheckBadge label="Quick" />
              <CheckBadge label="Easy" />
              <CheckBadge label="Hassle Free" />
            </div>

            <div className="mt-6">
              <h2 className="text-[34px] font-semibold text-black leading-none">
                Generate Project report
              </h2>
              <p className="text-gray-600 text-[15px] mt-2">
                PMEGP, MUDRA, and CGTMSE schemes. Trusted by Banks and CA's
              </p>
            </div>

            <div className="flex items-center gap-5 mt-6 flex-wrap">
              <a
                href="/createproject"
                className="bg-[#ffe100] hover:bg-yellow-300 transition px-7 py-3 rounded-full font-bold text-[14px] shadow inline-block"
              >
                Get Started For Free
              </a>

              <a
                href="/blog"
                className="text-[14px] text-gray-700 underline"
              >
                How it works
              </a>
            </div>

            {/* TRUSTED */}
            {/* <div className="flex items-end gap-8 mt-7 flex-wrap">
              <div>
                <p className="text-[10px] text-gray-500">Trusted by...</p>

                <div className="flex items-end leading-none">
                  <span className="text-[42px] font-bold">{count}</span>
                  <span className="text-[22px] font-bold mb-[4px]">K+</span>
                </div>

                <p className="text-[10px] text-gray-500">Happy customers</p>
              </div>

              <div className="bg-white rounded-xl px-4 py-2 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {avatars.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt=""
                        className="w-7 h-7 rounded-full border-2 border-white"
                      />
                    ))}
                  </div>

                  <span className="text-sm font-semibold">5.0</span>
                </div>

                <div className="mt-1">
                  <StarRating />
                </div>
              </div>
            </div> */}
          </div>
        </div>

        {/* WHITE FADE BOTTOM */}
        <div className="absolute bottom-0 left-0 w-full h-18 bg-gradient-to-b from-transparent via-white/60 to-white"></div>
      </section>

      {/* FEATURE CARDS */}
      <section className="bg-white pb-14 pt-10 px-4">
        <div className="max-w-[1400px] mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featureCards.map((card, i) => (
            <div
              key={i}
              className="bg-[#ffe100] rounded-2xl px-6 pt-6 pb-7 min-h-[210px] shadow-sm"
            >
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow mb-8">
                <img
                  src={card.icon}
                  alt={card.title}
                  className="w-6 h-6 object-contain"
                />
              </div>

              <h3 className="text-[24px] font-semibold leading-tight text-black">
                {card.title}
              </h3>

              <p className="text-[15px] text-black/80 mt-3 leading-[1.4]">
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
      {/* CHAT BUTTON */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        {chatOpen && (
          <div
            onClick={openWhatsApp}
            className="bg-[#ffe100] text-black rounded-2xl rounded-br-none shadow-xl px-4 py-3 w-[190px] cursor-pointer hover:brightness-95 transition"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold">
                Chat with a live agent!
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); setChatOpen(false); }}
                className="text-black/60 hover:text-black"
              >
                ×
              </button>
            </div>
            <p className="text-[10px] text-black/60 mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse" />
              ACTIVE NOW · Tap to chat on WhatsApp
            </p>
          </div>
        )}

        <button
          onClick={() => { setChatOpen(!chatOpen); openWhatsApp(); }}
          className="w-[74px] h-[74px] flex items-center justify-center"
        >
          <img
            src={chatButtonImg}
            alt="Chat"
            className="w-full h-full object-contain drop-shadow-2xl"
          />
        </button>
      </div>
    </>
  );
}