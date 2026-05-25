import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './App.css'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Home from './pages/public/Home'
import ProfessionalServices from './pages/public/ProfessionalServices'
import ContactUs from './pages/public/ContactUs'
import Pricing from './pages/public/Pricing'
import Blog from './pages/public/Blog'
import HeroReportSection from './components/sections/ProjectReportSection/HeroReportSection'
import ReportDataEntry from './components/sections/ProjectReportSection/ReportDataEntry'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import Dashboard from './pages/customer/Dashboard'
import AdminDashboard from './pages/admin/AdminDashboard'
import Profile from './pages/customer/Profile'
import Upgrade from './pages/customer/Upgrade'
import NotFound from './pages/public/NotFound'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

// Scrolls to top on every route change
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

// ── Route Guards ─────────────────────────────────────────────────────────────

const isAdminRole = (role) => role === 'admin' || role === 'super_admin'

// Admin-only pages: must be logged in AND be an admin or super_admin
function AdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (!user) return <Navigate to="/login" replace />
  if (!isAdminRole(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

// Customer-only pages: must be logged in AND NOT an admin
function ProtectedRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (!user) return <Navigate to="/login" replace />
  if (isAdminRole(user.role)) return <Navigate to="/admin" replace />
  return children
}

// Guest-only pages (login/register): redirect if already logged in
function GuestRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (isAdminRole(user?.role)) return <Navigate to="/admin" replace />
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

// ── Main layout (public + customer pages) ─────────────────────────────────────
function MainLayout() {
  // Admins should NEVER see the public website — always push to admin panel
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (isAdminRole(user?.role)) return <Navigate to="/admin" replace />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Routes>
        {/* Public pages (no auth needed) */}
        <Route path="/"         element={<Home />} />
        <Route path="/services" element={<ProfessionalServices />} />
        <Route path="/pricing"  element={<Pricing />} />
        <Route path="/contact"  element={<ContactUs />} />
        <Route path="/blog"     element={<Blog />} />

        {/* Guest-only: redirect if already logged in */}
        <Route path="/login"           element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register"        element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
        <Route path="/reset-password"  element={<GuestRoute><ResetPassword /></GuestRoute>} />

        {/* Customer-only protected pages */}
        <Route path="/dashboard"           element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/profile"             element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/upgrade"             element={<ProtectedRoute><Upgrade /></ProtectedRoute>} />
        <Route path="/createproject"       element={<ProtectedRoute><HeroReportSection /></ProtectedRoute>} />
        <Route path="/createprojectreport" element={<ProtectedRoute><ReportDataEntry /></ProtectedRoute>} />
        {/* 404 catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  )
}

function App() {
  const inner = (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Admin panel — admin role only, standalone (no Navbar/Footer) */}
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        {/* All other routes go through public MainLayout */}
        <Route path="/*" element={<MainLayout />} />
      </Routes>
    </BrowserRouter>
  )

  return googleClientId
    ? <GoogleOAuthProvider clientId={googleClientId}>{inner}</GoogleOAuthProvider>
    : inner
}

export default App
