// Shared formatting helpers
export const fmt  = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
export const pct  = (n) => `${Number(n || 0).toFixed(1)}%`;
export const orNA = (v) => v || "—";

// ── Calculation functions ─────────────────────────────────────────────────────

/** Calculate one-time totals from raw form data */
export function calcTotals(form) {
  const totalCost =
    (parseFloat(form.landCost) || 0) + (parseFloat(form.regFees) || 0) +
    (parseFloat(form.construction) || 0) + (parseFloat(form.machinery) || 0) +
    (parseFloat(form.auxiliary) || 0) + (parseFloat(form.installation) || 0) +
    (form.businessRequirements || []).reduce((a, r) => a + (parseFloat(r.cost) || 0), 0);

  const totalRev =
    (parseFloat(form.revenueSalesUnits) || 0) * (parseFloat(form.revenuePricePerUnit) || 0);

  // Apply the same period multiplier used in calcYearlyProjections:
  // Monthly inputs must be × 12 to get the annual figure shown in the report summary.
  const expMult = form.expensePeriod === 'Annual' ? 1 : 12;

  const periodicalExp =
    ((parseFloat(form.expenseSalary) || 0) + (parseFloat(form.expenseRent) || 0) +
     (parseFloat(form.expenseMaintenance) || 0) + (parseFloat(form.expenseFuel) || 0) +
     (parseFloat(form.expenseStationery) || 0) + (parseFloat(form.expenseInternet) || 0)) * expMult;

  // Raw material, labour & utility are always entered as annual figures
  const annualExp =
    (parseFloat(form.rawMaterial) || 0) + (parseFloat(form.labor) || 0) +
    (parseFloat(form.utility) || 0);

  const totalExp = periodicalExp + annualExp;

  return { totalCost, totalRev, totalExp, netProfit: totalRev - totalExp };
}

/** Build year-by-year projection rows with compound growth */
export function calcYearlyProjections(form) {
  const years     = Math.max(1, parseInt(form.projectionYears) || 3);
  const growth    = (parseFloat(form.growthRate) || 0) / 100;
  const baseRev   = (parseFloat(form.revenueSalesUnits) || 0) * (parseFloat(form.revenuePricePerUnit) || 0);
  const baseSalesY1 = parseFloat(form.salesY1) || baseRev;
  const expMult   = form.expensePeriod === 'Annual' ? 1 : 12;
  const baseExp   =
    ((parseFloat(form.expenseSalary) || 0) + (parseFloat(form.expenseRent) || 0) +
     (parseFloat(form.expenseMaintenance) || 0) + (parseFloat(form.expenseFuel) || 0) +
     (parseFloat(form.expenseStationery) || 0) + (parseFloat(form.expenseInternet) || 0)) * expMult +
    (parseFloat(form.rawMaterial) || 0) + (parseFloat(form.labor) || 0) + (parseFloat(form.utility) || 0);

  return Array.from({ length: years }, (_, i) => {
    const y       = i + 1;
    const factor  = Math.pow(1 + growth, y - 1);
    const revenue  = Math.round(baseSalesY1 * factor);
    const expenses = Math.round(baseExp * factor);
    const profit   = revenue - expenses;
    const margin   = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : '0.0';
    return { year: y, revenue, expenses, profit, margin };
  });
}

// ── Shared sub-components ─────────────────────────────────────────────────────

export function SectionHeader({ num, title, bg }) {
  return (
    <div style={{ background: bg, color: "#fff", padding: "7px 14px", display: "flex", alignItems: "center", gap: 10, marginBottom: 0 }}>
      <span style={{ fontSize: 10, fontWeight: 700, opacity: 0.7, letterSpacing: "0.06em" }}>{num}</span>
      <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>{title}</span>
    </div>
  );
}

export function TableRow({ label, value, shade }) {
  return (
    <tr style={{ background: shade ? "#f7f8fa" : "#fff" }}>
      <td style={{ padding: "7px 14px", fontSize: 12, color: "#444", borderBottom: "1px solid #eee", width: "40%" }}>{label}</td>
      <td style={{ padding: "7px 14px", fontSize: 12, color: "#111", fontWeight: 500, borderBottom: "1px solid #eee" }}>{value}</td>
    </tr>
  );
}

export function FullTable({ children }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 0 }}>
      <tbody>{children}</tbody>
    </table>
  );
}

export function CostTable({ rows, bg }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr style={{ background: bg + "22" }}>
          <th style={{ padding: "6px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#555" }}>Category</th>
          <th style={{ padding: "6px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#555" }}>Description</th>
          <th style={{ padding: "6px 14px", textAlign: "right", fontSize: 11, fontWeight: 700, color: "#555" }}>Cost (₹)</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} style={{ background: i % 2 ? "#fafafa" : "#fff" }}>
            <td style={{ padding: "6px 14px", fontSize: 12, borderBottom: "1px solid #eee" }}>{r.category || r.label}</td>
            <td style={{ padding: "6px 14px", fontSize: 12, borderBottom: "1px solid #eee" }}>{r.description || r.desc || "—"}</td>
            <td style={{ padding: "6px 14px", fontSize: 12, textAlign: "right", fontWeight: 600, borderBottom: "1px solid #eee" }}>{fmt(r.cost || r.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function TotalRow({ label, value, bg, color }) {
  return (
    <div style={{ background: bg, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontSize: 12, fontWeight: 800, color, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
      <span style={{ fontSize: 15, fontWeight: 800, color }}>{fmt(value)}</span>
    </div>
  );
}
