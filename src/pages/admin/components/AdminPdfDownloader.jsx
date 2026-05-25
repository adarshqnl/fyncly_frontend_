import { useState, useRef } from 'react'
import html2pdf from 'html2pdf.js'
import ReportTemplates from '../../../components/sections/ProjectReportSection/ReportTemplates'

// Safely parse businessRequirements whether it arrives as a string or array
function normalizeReport(report) {
  if (!report) return report
  let br = report.businessRequirements
  if (typeof br === 'string') {
    try { br = JSON.parse(br) } catch { br = [] }
  }
  return { ...report, businessRequirements: Array.isArray(br) ? br : [] }
}

// ── AdminPdfDownloader ────────────────────────────────────────────────────────
export default function AdminPdfDownloader({ report }) {
  const wrapperRef = useRef(null)
  const [downloading, setDownloading] = useState(false)

  // Normalize once so the template always receives a proper array
  const normalizedReport = normalizeReport(report)

  const handleDownload = async () => {
    const wrapper = wrapperRef.current
    if (!wrapper || downloading) return
    setDownloading(true)

    // Make the element visible but off-screen so html2canvas can paint it
    wrapper.style.position = 'fixed'
    wrapper.style.top = '0px'
    wrapper.style.left = '-9999px'
    wrapper.style.visibility = 'visible'   // visible so html2canvas paints it
    wrapper.style.opacity = '1'
    wrapper.style.zIndex = '9999'
    wrapper.style.pointerEvents = 'none'

    // Wait for React to fully paint the template before capture
    await new Promise(r => setTimeout(r, 500))

    // Bring on-screen just for the capture moment
    wrapper.style.left = '0px'
    await new Promise(r => setTimeout(r, 100))

    const opt = {
      margin: 0,
      filename: `${report.entityName || 'Report'}_ProjectReport.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, allowTaint: true, logging: false, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'pt', format: 'a4', orientation: 'portrait' },
    }
    try {
      await html2pdf().from(wrapper).set(opt).save()
    } catch (err) {
      console.error('PDF error:', err)
    } finally {
      // Hide again
      wrapper.style.left = '-9999px'
      wrapper.style.visibility = 'hidden'
      wrapper.style.opacity = '0'
      wrapper.style.zIndex = '-1'
      setDownloading(false)
    }
  }

  return (
    <>
      <button
        onClick={handleDownload}
        disabled={downloading}
        className="text-xs px-2.5 py-1.5 rounded-lg font-medium bg-green-50 text-green-700 hover:bg-green-100 border border-green-100 transition cursor-pointer disabled:opacity-60 flex items-center gap-1"
      >
        {downloading ? '⏳ Generating…' : '⬇ Download PDF'}
      </button>

      {/* Off-screen PDF render target — visibility:hidden so html2canvas can paint it */}
      <div
        ref={wrapperRef}
        style={{
          position: 'fixed',
          top: 0,
          left: '-9999px',
          width: '794px',
          zIndex: -1,
          pointerEvents: 'none',
          visibility: 'hidden',
          opacity: 0,
          background: '#ffffff',
        }}
      >
        <ReportTemplates form={normalizedReport} />
      </div>
    </>
  )
}
