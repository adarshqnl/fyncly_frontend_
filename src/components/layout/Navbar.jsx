// components/layout/Navbar.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const navLinks = [
  { label: "Home", path: "/", hash: "#home" },
  { label: "Professional Assisted Services", path: "/services", hash: null },
  { label: "Contact Us", path: "/contact", hash: null },
  { label: "Pricing", path: "/pricing", hash: null },
  { label: "Blog", path: "/blog", hash: null },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (link) => {
    setMobileOpen(false);
    if (link.path !== "/") {
      navigate(link.path);
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    // For home-page hash links
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        if (link.hash) {
          const el = document.querySelector(link.hash);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    } else {
      if (link.hash) {
        const el = document.querySelector(link.hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const isActive = (link) => {
    // Collect all non-home paths
    const otherPaths = navLinks
      .filter((l) => l.path !== "/")
      .map((l) => l.path);

    if (link.path === "/") {
      // Home is active if the current path is "/" OR not matched by any other nav link
      return (
        location.pathname === "/" ||
        !otherPaths.some((p) => location.pathname.startsWith(p))
      );
    }
    return location.pathname === link.path;
  };

  return (
    <div className="sticky top-0 z-50 w-full flex justify-center px-4 py-3 ">
      <nav className="w-full max-w-4xl bg-[#111111] rounded-full px-6 py-3 flex items-center justify-between shadow-xl relative">

        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="text-white text-base font-semibold tracking-wide pl-1"
        >
          Fyncly
        </button>

        {/* Desktop Nav Links */}
        <ul className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <li key={link.label}>
              <button
                onClick={() => handleNav(link)}
                className={`text-sm font-medium transition-colors duration-200 whitespace-nowrap cursor-pointer ${isActive(link)
                  ? "text-[#f5c518] font-semibold"
                  : "text-gray-400 hover:text-white"
                  }`}
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Login Button */}
        <button className="hidden md:flex bg-[#f5c518] text-black text-sm font-bold px-6 py-2 rounded-full hover:bg-yellow-300 hover:scale-105 transition-all duration-200 shadow-md">
          Login
        </button>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <div className="absolute top-full mt-2 left-0 w-full bg-[#111111] rounded-2xl shadow-2xl md:hidden overflow-hidden">
            <ul className="flex flex-col px-6 py-4 gap-3">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleNav(link)}
                    className={`text-sm font-medium w-full text-left py-1.5 ${isActive(link) ? "text-[#f5c518]" : "text-gray-400"
                      }`}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li className="pt-1">
                <button className="bg-[#f5c518] text-black text-sm font-bold px-5 py-2.5 rounded-full w-full">
                  Login
                </button>
              </li>
            </ul>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;