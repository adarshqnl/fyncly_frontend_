import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import ProfessionalServices from './pages/ProfessionalServices'
import ContactUs from './pages/ContactUs'
import Pricing from './pages/Pricing'
import Blog from './pages/Blog'
import HeroReportSection from './components/sections/ProjectReportSection/HeroReportSection'
import ReportDataEntry from './components/sections/ProjectReportSection/ReportDataEntry'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<ProfessionalServices />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/createproject" element={<HeroReportSection />} />
          <Route path="/createprojectreport" element={<ReportDataEntry />} />


        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
