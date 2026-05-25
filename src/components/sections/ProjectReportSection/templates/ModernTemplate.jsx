import React from "react";
import {
  fmt, orNA,
  calcTotals, calcYearlyProjections,
  SectionHeader, TableRow, FullTable, CostTable, TotalRow,
} from "./templateUtils";

// ── Modern palette: forest green ─────────────────────────────────────────────
const PALETTE = {
  headerBg:  "#0d5c4a",
  accentBg:  "#0d5c4a",
  accentText:"#0d5c4a",
  totalBg:   "#0d5c4a15",
  totalText: "#0d5c4a",
};

function ReportBody({ form, iRef }) {
  const { headerBg, accentBg, totalBg, totalText } = PALETTE;
  const { totalCost, totalRev, totalExp, netProfit } = calcTotals(form);
  const projRows = calcYearlyProjections(form);

  const fixedCosts = [
    { label: "Land Cost",         desc: "Land acquisition / lease",    value: form.landCost },
    { label: "Registration Fees", desc: "Govt. registration charges",  value: form.regFees },
    { label: "Construction",      desc: "Civil / structural works",     value: form.construction },
    { label: "Machinery",         desc: "Primary machinery",           value: form.machinery },
    { label: "Auxiliary Items",   desc: "Supporting equipment",        value: form.auxiliary },
    { label: "Installation",      desc: "Setup & commissioning",       value: form.installation },
  ].filter(r => parseFloat(r.value) > 0);

  const costRows = [
    ...(form.businessRequirements || []).map(r => ({ category: r.category, description: r.description, cost: r.cost })),
    ...fixedCosts.map(r => ({ category: r.label, description: r.desc, cost: r.value })),
  ];

  const expenseRows = [
    ["Employee Salaries", form.expenseSalary], ["Rent", form.expenseRent],
    ["Maintenance", form.expenseMaintenance], ["Fuel / Transport", form.expenseFuel],
    ["Stationery", form.expenseStationery], ["Internet", form.expenseInternet],
    ["Raw Material", form.rawMaterial], ["Labour", form.labor], ["Utility", form.utility],
  ].filter(([, v]) => parseFloat(v) > 0);

  return (
    <div ref={iRef} style={{ width: 794, background: "#fff", fontFamily: "'Arial', sans-serif", color: "#222" }}>

      {/* ── COVER: left green stripe + white content ── */}
      <div style={{ display: "flex", minHeight: 220 }}>
        <div style={{ width: 12, background: "#0d5c4a", flexShrink: 0 }} />
        <div style={{ flex: 1, padding: "44px 44px 28px 36px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
            <div>
              <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", color: "#0d5c4a", margin: "0 0 8px", textTransform: "uppercase" }}>
                Fyncly · Financial Report Platform
              </p>
              <h1 style={{ fontSize: 44, fontWeight: 900, color: "#111", margin: 0, letterSpacing: "-0.02em", lineHeight: 1.05 }}>
                PROJECT<br />
                <span style={{ color: "#0d5c4a" }}>REPORT</span>
              </h1>
            </div>
            <div style={{ background: "#f0faf6", border: "1px solid #b6e8d4", borderRadius: 8, padding: "10px 16px", textAlign: "right" }}>
              <p style={{ fontSize: 9, color: "#0d5c4a", margin: "0 0 3px", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>Date</p>
              <p style={{ fontSize: 11, fontWeight: 600, color: "#0d5c4a", margin: 0 }}>
                {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>
          <div style={{ borderTop: "1px solid #d1ebe3", paddingTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}>
            <div>
              <p style={{ fontSize: 9, color: "#6b9e8c", margin: "0 0 3px", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>Business Entity</p>
              <p style={{ fontSize: 14, fontWeight: 800, color: "#111", margin: 0, textTransform: "uppercase" }}>{form.entityName || "—"}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: 9, color: "#6b9e8c", margin: "0 0 3px", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>Prepared For</p>
              <p style={{ fontSize: 12, fontWeight: 600, color: "#333", margin: 0 }}>{form.keyPersonName || "—"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── BODY ── */}
      <div style={{ padding: "0 0 40px" }}>
        <div style={{ background: "#f0faf6", borderTop: "1px solid #b6e8d4", borderBottom: "1px solid #b6e8d4", padding: "12px 48px", textAlign: "center" }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: "#0d5c4a", margin: 0, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Project Analysis &amp; Financial Report
          </p>
          <p style={{ fontSize: 10, color: "#6b9e8c", margin: "3px 0 0" }}>Prepared for financial assessment and loan processing</p>
        </div>

        <div style={{ marginTop: 2 }}><SectionHeader num="01" title="Business Details" bg={headerBg} />
          <FullTable>
            <TableRow label="Firm Name"           value={orNA(form.entityName)}   shade={false} />
            <TableRow label="Registered Address"  value={orNA(form.address)}      shade={true}  />
            <TableRow label="PAN / GSTIN"         value={orNA(form.pan)}          shade={false} />
            <TableRow label="Constitution"        value={orNA(form.constitution)} shade={true}  />
            <TableRow label="Industry"            value={orNA(form.industry)}     shade={false} />
            <TableRow label="Loan Type"           value={orNA(form.loanType)}     shade={true}  />
          </FullTable>
        </div>

        <div style={{ marginTop: 2 }}><SectionHeader num="02" title="Key Personnel" bg={headerBg} />
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr style={{ background: headerBg + "18" }}>
              {["Name", "Designation / Role", "Address"].map(h => (
                <th key={h} style={{ padding: "6px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#555" }}>{h}</th>
              ))}
            </tr></thead>
            <tbody><tr>
              <td style={{ padding: "8px 14px", fontSize: 12, borderBottom: "1px solid #eee" }}>{orNA(form.keyPersonName)}</td>
              <td style={{ padding: "8px 14px", fontSize: 12, borderBottom: "1px solid #eee" }}>Managing Director</td>
              <td style={{ padding: "8px 14px", fontSize: 12, borderBottom: "1px solid #eee" }}>{orNA(form.keyPersonAddress)}</td>
            </tr></tbody>
          </table>
        </div>

        <div style={{ marginTop: 2 }}><SectionHeader num="03" title="Classification" bg={headerBg} />
          <div style={{ padding: "10px 14px", display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[form.businessType, form.industry, form.constitution].filter(Boolean).map((tag, i) => (
              <span key={i} style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", border: `1px solid ${headerBg}`, borderRadius: 3, color: headerBg }}>{tag}</span>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 2 }}><SectionHeader num="04" title="Project Cost Analysis" bg={headerBg} />
          {costRows.length > 0 ? <CostTable rows={costRows} bg={headerBg} /> : <p style={{ padding: "10px 14px", fontSize: 12, color: "#aaa" }}>No cost data entered.</p>}
          <TotalRow label="Total Project Outlay" value={totalCost} bg={totalBg} color={totalText} />
        </div>

        <div style={{ marginTop: 2 }}><SectionHeader num="05" title={`Financial Projections (${parseInt(form.projectionYears) || 3}-Year)`} bg={headerBg} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderBottom: "1px solid #eee" }}>
            {[["Base Year Sales", fmt(form.salesY1 || 0)], ["Annual Growth Rate", `${form.growthRate || 0}%`], ["Capacity Utilization", `${form.utilization || 0}%`]].map(([l, v], i) => (
              <div key={l} style={{ padding: "10px 14px", borderRight: i < 2 ? "1px solid #eee" : "none" }}>
                <p style={{ fontSize: 9, color: "#999", margin: "0 0 3px", textTransform: "uppercase", fontWeight: 700 }}>{l}</p>
                <p style={{ fontSize: 15, fontWeight: 800, color: accentBg, margin: 0 }}>{v}</p>
              </div>
            ))}
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr style={{ background: headerBg + "18" }}>
              <th style={{ padding: "6px 10px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#555" }}>Particulars</th>
              {projRows.map(r => <th key={r.year} style={{ padding: "6px 10px", textAlign: "right", fontSize: 10, fontWeight: 700, color: "#555" }}>Year {r.year}</th>)}
            </tr></thead>
            <tbody>
              {[
                { label: "Total Revenue (₹)", key: "revenue", bold: false },
                { label: "Total Expenses (₹)", key: "expenses", bold: false },
                { label: "Net Profit (₹)", key: "profit", bold: true },
                { label: "Profit Margin", key: "margin", bold: false, isMarg: true },
              ].map((row, ri) => (
                <tr key={row.label} style={{ background: ri % 2 ? "#fafafa" : "#fff" }}>
                  <td style={{ padding: "6px 10px", fontSize: 11, fontWeight: row.bold ? 700 : 400, borderBottom: "1px solid #eee", color: row.bold ? accentBg : "#444" }}>{row.label}</td>
                  {projRows.map(r => (
                    <td key={r.year} style={{ padding: "6px 10px", fontSize: 11, textAlign: "right", fontWeight: row.bold ? 700 : 500, borderBottom: "1px solid #eee", color: row.bold ? (r.profit >= 0 ? "#166534" : "#991b1b") : "#222" }}>
                      {row.isMarg ? `${r.margin}%` : fmt(r[row.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 2 }}><SectionHeader num="06" title={`Operational Expenses (${form.expensePeriod || "Monthly"})`} bg={headerBg} />
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr style={{ background: headerBg + "18" }}>
              <th style={{ padding: "6px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#555" }}>Expense Type</th>
              <th style={{ padding: "6px 14px", textAlign: "right", fontSize: 11, fontWeight: 700, color: "#555" }}>Amount (₹)</th>
            </tr></thead>
            <tbody>
              {expenseRows.length > 0 ? expenseRows.map(([l, v], i) => (
                <tr key={l} style={{ background: i % 2 ? "#fafafa" : "#fff" }}>
                  <td style={{ padding: "7px 14px", fontSize: 12, borderBottom: "1px solid #eee" }}>{l}</td>
                  <td style={{ padding: "7px 14px", fontSize: 12, textAlign: "right", fontWeight: 600, borderBottom: "1px solid #eee" }}>{fmt(v)}</td>
                </tr>
              )) : <tr><td colSpan={2} style={{ padding: "10px 14px", fontSize: 12, color: "#aaa" }}>No expense data entered.</td></tr>}
            </tbody>
          </table>
          <TotalRow label={`Total Annual Expenses`} value={totalExp} bg={totalBg} color={totalText} />
        </div>

        <div style={{ marginTop: 2 }}><SectionHeader num="07" title="Revenue Summary" bg={headerBg} />
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr style={{ background: headerBg + "18" }}>
              <th style={{ padding: "6px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#555" }}>Revenue Type</th>
              <th style={{ padding: "6px 14px", textAlign: "right", fontSize: 11, fontWeight: 700, color: "#555" }}>Amount (₹)</th>
            </tr></thead>
            <tbody>
              {[["Sales Units", form.revenueSalesUnits], ["Per Unit Price", form.revenuePricePerUnit], ["Gross Revenue", totalRev], ["Total Expenses", totalExp], ["Net Profit (Est.)", netProfit]].map(([l, v], i) => (
                <tr key={l} style={{ background: i % 2 ? "#fafafa" : "#fff" }}>
                  <td style={{ padding: "7px 14px", fontSize: 12, borderBottom: "1px solid #eee" }}>{l}</td>
                  <td style={{ padding: "7px 14px", fontSize: 12, textAlign: "right", fontWeight: 600, borderBottom: "1px solid #eee" }}>{fmt(v)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 2 }}><SectionHeader num="08" title="Loan Requirements &amp; Capital Structure" bg={headerBg} />
          <FullTable>
            <TableRow label="Loan Type"             value={orNA(form.loanType)}   shade={false} />
            <TableRow label="Loan Amount Requested"  value={form.loanAmount ? fmt(form.loanAmount) : fmt(totalCost)} shade={true} />
            <TableRow label="Total Project Cost"     value={fmt(totalCost)}        shade={false} />
            <TableRow label="Promoter Contribution"  value={fmt(Math.round(totalCost * 0.25))} shade={true} />
            <TableRow label="Loan / Finance Needed"  value={form.loanAmount ? fmt(form.loanAmount) : fmt(Math.round(totalCost * 0.75))} shade={false} />
          </FullTable>
          <TotalRow label="Total Loan Requested" value={form.loanAmount ? Number(form.loanAmount) : totalCost} bg={headerBg} color="#fff" />
        </div>

        <div style={{ padding: "14px 48px 0", borderTop: "1px solid #eee", marginTop: 16, display: "flex", justifyContent: "space-between", fontSize: 10, color: "#bbb" }}>
          <span>Generated by Fyncly · Confidential</span>
          <span>{new Date().toLocaleDateString("en-IN")}</span>
        </div>
      </div>
    </div>
  );
}

const ModernTemplate = React.forwardRef(({ form }, ref) => <ReportBody form={form} iRef={ref} />);
export default ModernTemplate;
