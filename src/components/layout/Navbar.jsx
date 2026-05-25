// components/layout/Navbar.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const navLinks = [
  { label: "Home", path: "/", hash: "#home" },
  { label: "Professional Assisted Services", path: "/services", hash: null },
  { label: "Pricing", path: "/pricing", hash: null },
  { label: "Blog", path: "/blog", hash: null },
  { label: "Contact Us", path: "/contact", hash: null },

];

// Generate initials avatar colour from name
const nameToColor = (name = "") => {
  const colors = [
    "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b",
    "#10b981", "#3b82f6", "#ef4444", "#14b8a6",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

const getInitials = (name = "") =>
  name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);

  // Hide navbar on pages with their own full-screen layouts
  if (location.pathname.startsWith('/admin')) return null;

  // Read user from localStorage on mount and on route change
  useEffect(() => {
    const stored = localStorage.getItem("user");
    setUser(stored ? JSON.parse(stored) : null);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMobileOpen(false);
    navigate("/");
  };

  const handleNav = (link) => {
    setMobileOpen(false);
    if (link.path !== "/") {
      navigate(link.path);
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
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
    const otherPaths = navLinks.filter((l) => l.path !== "/").map((l) => l.path);
    if (link.path === "/") {
      return location.pathname === "/" || !otherPaths.some((p) => location.pathname.startsWith(p));
    }
    return location.pathname === link.path;
  };

  // ── Avatar component (image or initials fallback) ──
  const Avatar = ({ size = 32 }) => {
    const [imgError, setImgError] = useState(false);
    if (user?.picture && !imgError) {
      return (
        <img
          src={user.picture}
          alt={user.name}
          onError={() => setImgError(true)}
          style={{ width: size, height: size }}
          className="rounded-full object-cover ring-2 ring-[#f5c518]"
        />
      );
    }
    const bg = nameToColor(user?.name);
    return (
      <div
        style={{ width: size, height: size, background: bg }}
        className="rounded-full flex items-center justify-center ring-2 ring-[#f5c518] text-white font-bold text-xs select-none"
      >
        {getInitials(user?.name)}
      </div>
    );
  };

  return (
    <div className="sticky top-0 z-50 w-full flex justify-center px-4 py-3">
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
                className={`text-sm font-medium transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                  isActive(link) ? "text-[#f5c518] font-semibold" : "text-gray-400 hover:text-white"
                }`}
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>

        {/* ── Right side: Login btn OR User profile pill ── */}
        {user ? (
          /* Clean profile pill — clicks go to /dashboard */
          <button
            onClick={() => navigate("/dashboard")}
            className="hidden md:flex items-center gap-2.5 pl-1 pr-4 py-1 rounded-full border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all duration-200 cursor-pointer"
          >
            <Avatar size={30} />
            <span className="text-white text-sm font-medium max-w-[90px] truncate">
              {user.name?.split(" ")[0]}
            </span>
          </button>
        ) : (
          /* Login button (not logged in) */
          <button
            onClick={() => navigate("/login")}
            className="hidden md:flex bg-[#f5c518] text-black text-sm font-bold px-6 py-2 rounded-full hover:bg-yellow-300 hover:scale-105 transition-all duration-200 shadow-md cursor-pointer"
          >
            Login
          </button>
        )}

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
              {/* Mobile user info */}
              {user && (
                <li className="flex items-center gap-3 pb-3 border-b border-white/10">
                  <Avatar size={36} />
                  <div>
                    <p className="text-white text-sm font-semibold">{user.name}</p>
                    <p className="text-gray-400 text-xs">{user.email}</p>
                  </div>
                </li>
              )}

              {navLinks.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleNav(link)}
                    className={`text-sm font-medium w-full text-left py-1.5 ${
                      isActive(link) ? "text-[#f5c518]" : "text-gray-400"
                    }`}
                  >
                    {link.label}
                  </button>
                </li>
              ))}

              <li className="pt-1">
                {user ? (
                  <button
                    onClick={handleLogout}
                    className="bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-bold px-5 py-2.5 rounded-full w-full cursor-pointer"
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => { setMobileOpen(false); navigate("/login"); }}
                    className="bg-[#f5c518] text-black text-sm font-bold px-5 py-2.5 rounded-full w-full cursor-pointer"
                  >
                    Login
                  </button>
                )}
              </li>
            </ul>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;