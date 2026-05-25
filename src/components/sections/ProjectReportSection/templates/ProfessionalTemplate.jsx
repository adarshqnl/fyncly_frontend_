import React from "react";

// ── Palette ───────────────────────────────────────────────────────────────────
const NAVY  = "#0d2070";
const TEAL  = "#00acc1";
const RED   = "#d32f2f";
const YELLOW = "#ffc107";
const LGRAY = "#f0f4fa";

const fL  = (n) => (Number(n || 0) / 100000).toFixed(2);
const orNA = (v) => (v !== undefined && v !== null && v !== "" ? v : "—");
const FF   = "'Arial', sans-serif";

// ── Financial engine ──────────────────────────────────────────────────────────

function buildLoanSchedule(P, annualRate, tenureYears, moratoriumMonths) {
  if (!P || P <= 0) return { schedule: [], emi: 0 };
  const rM       = annualRate / 100 / 12;
  const payMonths = Math.max(1, tenureYears * 12 - moratoriumMonths);
  const emi = rM > 0
    ? (P * rM * Math.pow(1 + rM, payMonths)) / (Math.pow(1 + rM, payMonths) - 1)
    : P / payMonths;

  const rows = [];
  let bal = P;

  for (let m = 0; m < moratoriumMonths; m++) {
    const int = bal * rM;
    rows.push({ month: m + 1, opening: bal, emi: int, interest: int, principal: 0, closing: bal });
  }
  for (let m = 0; m < payMonths; m++) {
    const int = bal * rM;
    const pri = Math.min(emi - int, bal);
    const closing = Math.max(0, bal - pri);
    rows.push({ month: moratoriumMonths + m + 1, opening: bal, emi, interest: int, principal: pri, closing });
    bal = closing;
    if (bal < 0.01) break;
  }
  return { schedule: rows, emi };
}

function buildFinancials(form) {
  const baseAnn   = (parseFloat(form.projectedMonthlySales) || 0) * 12;
  const growth    = (parseFloat(form.salesGrowthAnnual) || parseFloat(form.annualRevenueGrowth) || 0) / 100;
  const gpPct     = parseFloat(form.grossProfitPct) || 40;
  const taxPct    = parseFloat(form.incomeTaxPct) || 30;
  const deprRate  = (parseFloat(form.depreciationRatePct) || 10) / 100;

  const mRent = parseFloat(form.opRent) || 0;
  const mSal  = parseFloat(form.opSalary) || 0;
  const mElec = parseFloat(form.opElectricity) || 0;
  const mGas  = parseFloat(form.opGas) || 0;
  const mRaw  = parseFloat(form.opRawMaterials) || 0;
  const mMktg = parseFloat(form.opMarketing) || 0;

  const fixedAssets = (form.fixedAssets || []).map(a => ({
    ...a,
    totalCost: (parseFloat(a.qty) || 0) * (parseFloat(a.unitPrice) || 0),
  }));
  const totalFixed = fixedAssets.reduce((s, a) => s + a.totalCost, 0);

  const loanAmt  = parseFloat(form.loanAmount) || 0;
  const annRate  = parseFloat(form.loanInterestRate) || 10;
  const tenYrs   = Math.max(1, parseFloat(form.loanTenureYears) || 5);
  const morMo    = parseInt(form.moratoriumPeriodMonths) || 0;
  const promoter = parseFloat(form.promoterContribution) || Math.round(totalFixed * 0.25);

  const { schedule, emi } = buildLoanSchedule(loanAmt, annRate, tenYrs, morMo);

  const wdvTrack = fixedAssets.map(a => ({ totalCost: a.totalCost, wdv: a.totalCost }));

  const years = [];
  let cumPAT  = 0;

  for (let y = 0; y < 5; y++) {
    const f   = Math.pow(1 + growth, y);
    const rev = Math.round(baseAnn * f);
    const cogs      = Math.round(rev * (100 - gpPct) / 100);
    const grossPro  = rev - cogs;

    const annRent = Math.round(mRent * 12 * f);
    const annSal  = Math.round(mSal  * 12 * f);
    const annElec = Math.round(mElec * 12 * f);
    const annGas  = Math.round(mGas  * 12 * f);
    const annRaw  = Math.round(mRaw  * 12 * f);
    const annMktg = Math.round(mMktg * 12 * f);
    const opExp   = annRent + annSal + annElec + annGas + annRaw + annMktg;

    const pbidt = grossPro - opExp;

    let totalDepr = 0;
    wdvTrack.forEach(a => {
      const d = Math.round(a.wdv * deprRate);
      totalDepr += d;
      a.wdv = Math.max(0, a.wdv - d);
    });
    const wdvEnd = wdvTrack.reduce((s, a) => s + a.wdv, 0);

    let annInt = 0, annPri = 0;
    for (let m = y * 12; m < (y + 1) * 12 && m < schedule.length; m++) {
      annInt += schedule[m].interest;
      annPri += schedule[m].principal;
    }
    annInt = Math.round(annInt);
    annPri = Math.round(annPri);

    const loanBalEnd = schedule[Math.min(y * 12 + 11, schedule.length - 1)]?.closing ?? 0;

    const pbt  = pbidt - totalDepr - annInt;
    const tax  = pbt > 0 ? Math.round(pbt * taxPct / 100) : 0;
    const pat  = pbt - tax;
    cumPAT    += pat;

    const cashAccrual = pat + totalDepr + annInt;
    const dscr = (annPri + annInt) > 0
      ? ((cashAccrual) / (annPri + annInt)).toFixed(2) : "—";

    years.push({
      year: y + 1, revenue: rev, cogs, grossPro,
      annRent, annSal, annElec, annGas, annRaw, annMktg, opExp,
      pbidt, depr: totalDepr, interest: annInt, principal: annPri,
      pbt, tax, pat, cumPAT, loanBalEnd: Math.round(loanBalEnd),
      wdvEnd, cashAccrual, dscr,
      cashFlow: pat + totalDepr - annPri,
    });
  }

  let cashBal = promoter + loanAmt - totalFixed;
  years.forEach(yr => {
    yr.cashOpen  = cashBal;
    cashBal      = cashBal + yr.cashFlow;
    yr.cashClose = cashBal;
  });

  return { years, schedule, emi, totalFixed, fixedAssets, loanAmt, promoter, deprRate };
}

// ── Shared UI components ──────────────────────────────────────────────────────

function Page({ children, pageNum }) {
  return (
    <div style={{ width: 794, minHeight: 1123, background: "#fff", position: "relative",
                  fontFamily: FF, pageBreakAfter: "always", boxSizing: "border-box" }}>
      <div style={{ padding: "24px 36px 64px" }}>{children}</div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, borderTop: "2.5px solid " + NAVY,
                    padding: "4px 36px", display: "flex", justifyContent: "space-between",
                    alignItems: "center", background: "#fff" }}>
        <span style={{ fontSize: 8, color: "#888" }}>Project Report · Confidential · Generated by Fyncly</span>
        <div style={{ background: NAVY, color: "#fff", width: 22, height: 22, borderRadius: 2,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 9, fontWeight: 700 }}>{pageNum}</div>
      </div>
    </div>
  );
}

function PageTitle({ title }) {
  return (
    <div style={{ borderBottom: "3px solid " + NAVY, paddingBottom: 6, marginBottom: 12 }}>
      <h2 style={{ fontSize: 15, fontWeight: 900, color: NAVY, margin: 0,
                   textTransform: "uppercase", letterSpacing: "0.06em" }}>{title}</h2>
    </div>
  );
}

function Band({ title }) {
  return (
    <div style={{ background: NAVY, color: "#fff", padding: "5px 10px", fontSize: 10,
                  fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase",
                  marginTop: 10, marginBottom: 0 }}>
      {title}
    </div>
  );
}

function LakhNote() {
  return <p style={{ fontSize: 8.5, color: "#888", margin: "2px 0 4px", textAlign: "right" }}>Amount in ₹ Lakhs</p>;
}

const TH = ({ c, right, left, w, colSpan }) => (
  <th colSpan={colSpan}
      style={{ background: NAVY, color: "#fff", padding: "5px 7px", fontSize: 9.5,
               fontWeight: 700, textAlign: right ? "right" : left ? "left" : "center",
               whiteSpace: "nowrap", ...(w ? { width: w } : {}) }}>
    {c}
  </th>
);

const TD = ({ c, shade, bold, right, left, colSpan, w }) => (
  <td colSpan={colSpan}
      style={{ ...(w ? { width: w } : {}), background: shade ? LGRAY : "#fff",
               padding: "4px 7px", fontSize: 9.5, fontWeight: bold ? 700 : 400,
               textAlign: right ? "right" : left ? "left" : "center",
               borderBottom: "0.5px solid #d8ddf0" }}>
    {c}
  </td>
);

const TTD = ({ c, right, left, colSpan }) => (
  <td colSpan={colSpan}
      style={{ background: NAVY, color: "#fff", padding: "5px 7px", fontSize: 9.5,
               fontWeight: 700, textAlign: right ? "right" : left ? "left" : "center",
               borderBottom: "0.5px solid rgba(255,255,255,0.15)" }}>
    {c}
  </td>
);

const SubTD = ({ c, right, left, colSpan }) => (
  <td colSpan={colSpan}
      style={{ background: "#dde8f8", color: NAVY, padding: "5px 7px", fontSize: 9.5,
               fontWeight: 700, textAlign: right ? "right" : left ? "left" : "center",
               borderBottom: "0.5px solid #c0ceea" }}>
    {c}
  </td>
);

function Tbl({ children, style }) {
  return <table style={{ width: "100%", borderCollapse: "collapse", ...style }}>{children}</table>;
}

// ── Cover Page ────────────────────────────────────────────────────────────────

function CoverPage({ form }) {
  return (
    <div style={{ width: 794, height: 1123, background: "#fff", position: "relative",
                  fontFamily: FF, overflow: "hidden", pageBreakAfter: "always" }}>
      {/* Teal right swoosh */}
      <div style={{ position: "absolute", top: 0, right: 0, width: 310, height: 570,
                    background: TEAL, borderRadius: "0 0 0 65%" }} />
      {/* Navy inner swoosh */}
      <div style={{ position: "absolute", top: 0, right: 0, width: 240, height: 490,
                    background: NAVY, borderRadius: "0 0 0 65%" }} />
      {/* Bottom teal arc */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 255,
                    background: TEAL, borderRadius: "30% 30% 0 0 / 55px 55px 0 0" }} />
      {/* Bottom navy block */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 185, background: NAVY }} />
      {/* Decorative circles */}
      <div style={{ position: "absolute", top: 205, left: 38, width: 95, height: 95,
                    borderRadius: "50%", background: "rgba(0,172,193,0.12)" }} />
      <div style={{ position: "absolute", bottom: 238, right: 55, width: 68, height: 68,
                    borderRadius: "50%", background: YELLOW, opacity: 0.88 }} />
      <div style={{ position: "absolute", top: 78, left: 155, width: 38, height: 38,
                    borderRadius: "50%", background: "rgba(0,172,193,0.18)" }} />

      {/* Brand */}
      <div style={{ position: "absolute", top: 36, left: 48, fontSize: 20, fontWeight: 900,
                    color: NAVY, letterSpacing: 3 }}>FYNCLY</div>

      {/* Main title */}
      <div style={{ position: "absolute", top: 108, left: 48 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#666", letterSpacing: "0.14em",
                      textTransform: "uppercase", marginBottom: 8 }}>Financial Documentation</div>
        <div style={{ fontSize: 66, fontWeight: 900, color: RED, lineHeight: 1, letterSpacing: "-0.02em" }}>PROJECT</div>
        <div style={{ fontSize: 66, fontWeight: 900, color: RED, lineHeight: 1, letterSpacing: "-0.02em" }}>REPORT</div>
        <div style={{ width: 70, height: 4, background: TEAL, borderRadius: 2, marginTop: 14 }} />
        <div style={{ fontSize: 11, fontWeight: 600, color: "#777", marginTop: 10 }}>
          {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </div>
      </div>

      {/* Bottom entity info */}
      <div style={{ position: "absolute", bottom: 46, left: 48, right: 48 }}>
        <div style={{ fontSize: 9, color: "rgba(255,255,255,0.55)", letterSpacing: "0.12em",
                      textTransform: "uppercase", marginBottom: 4 }}>Prepared for</div>
        <div style={{ fontSize: 21, fontWeight: 900, color: "#fff", textTransform: "uppercase",
                      letterSpacing: 1 }}>{form.entityName || "Business Name"}</div>
        {form.brandName && (
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>({form.brandName})</div>
        )}
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>
          {[form.address, form.district, form.state].filter(Boolean).join(", ")}
          {form.pincode ? ` - ${form.pincode}` : ""}
        </div>
        {(form.phone || form.email) && (
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.55)", marginTop: 3 }}>
            {form.phone ? `Tel: ${form.phone}` : ""}
            {form.phone && form.email ? "  |  " : ""}
            {form.email ? `Email: ${form.email}` : ""}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Page 2: Project at a Glance ───────────────────────────────────────────────

function GlancePage({ form, fin }) {
  const { years, totalFixed, loanAmt, promoter } = fin;
  const y1 = years[0] || {};
  return (
    <Page pageNum={2}>
      <PageTitle title="Project At A Glance" />
      <Band title="Business Information" />
      <Tbl>
        <tbody>
          {[
            ["Name of Unit",         form.entityName],
            ["Brand Name",           form.brandName],
            ["Constitution",         form.constitution],
            ["Address",              [form.address, form.district, form.state, form.pincode].filter(Boolean).join(", ")],
            ["Nature of Business",   form.natureOfBusiness],
            ["Main Product / Service", form.mainProducts],
            ["Date of Establishment", form.dateOfEstablishment],
            ["GST / GSTIN",          form.gstNumber],
            ["UDYAM Reg. No.",        form.udyamNumber],
          ].map(([l, v], i) => (
            <tr key={l}>
              <TD c={l} left shade={i % 2 === 0} w="40%" />
              <TD c={orNA(v)} left shade={i % 2 === 0} />
            </tr>
          ))}
        </tbody>
      </Tbl>

      <Band title="Key Person Details" />
      <Tbl>
        <tbody>
          {[
            ["Name",         form.keyPersonName],
            ["Father Name",  form.fatherName],
            ["Gender",       form.gender],
            ["Category",     form.category],
            ["Qualification", form.qualification],
            ["Experience",   form.experience],
            ["Aadhaar No.",  form.aadhaarNumber],
            ["PAN",          form.keyPersonPan || form.pan],
          ].map(([l, v], i) => (
            <tr key={l}>
              <TD c={l} left shade={i % 2 === 0} w="40%" />
              <TD c={orNA(v)} left shade={i % 2 === 0} />
            </tr>
          ))}
        </tbody>
      </Tbl>

      <Band title="Financial Snapshot" />
      <Tbl>
        <tbody>
          {[
            ["Total Project Cost",           `₹${fL(totalFixed)} Lakhs`],
            ["Promoter's Contribution",       `₹${fL(promoter)} Lakhs`],
            ["Loan Amount",                  `₹${fL(loanAmt)} Lakhs`],
            ["Subsidy Expected",             form.subsidyExpected ? `₹${fL(form.subsidyExpected)} Lakhs` : "—"],
            ["Projected Annual Revenue (Y1)", `₹${fL(y1.revenue)} Lakhs`],
            ["Net Profit After Tax (Y1)",    `₹${fL(y1.pat)} Lakhs`],
            ["Loan Type",                    form.loanType],
            ["Interest Rate",               form.loanInterestRate ? `${form.loanInterestRate}% p.a.` : "—"],
            ["Loan Tenure",                 form.loanTenureYears ? `${form.loanTenureYears} Years` : "—"],
            ["Moratorium Period",           form.moratoriumPeriodMonths ? `${form.moratoriumPeriodMonths} Months` : "—"],
          ].map(([l, v], i) => (
            <tr key={l}>
              <TD c={l} left shade={i % 2 === 0} w="40%" />
              <TD c={orNA(v)} left shade={i % 2 === 0} />
            </tr>
          ))}
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 3: Introduction ──────────────────────────────────────────────────────

function IntroPage({ form }) {
  return (
    <Page pageNum={3}>
      <PageTitle title="Introduction And Strategy" />
      <p style={{ fontSize: 11.5, lineHeight: 1.8, color: "#333", margin: "0 0 14px" }}>
        {form.businessDescription ||
          `${form.entityName || "The business"} is engaged in ${form.natureOfBusiness || "business activities"} in the field of ${form.industry || "its industry"}. This project report has been prepared to provide a comprehensive financial analysis and business overview for loan processing and financial assessment purposes.`}
      </p>
      <Band title="Business Overview" />
      <Tbl>
        <tbody>
          {[
            ["Entity Name",       form.entityName],
            ["Business Type",     form.businessType || form.constitution],
            ["Industry",          form.industry],
            ["Nature of Business", form.natureOfBusiness],
            ["No. of Employees",  form.employees],
            ["Shop / Office Area", form.shopArea ? `${form.shopArea} sq.ft.` : null],
            ["Monthly Rent",      form.monthlyRent ? `₹${Number(form.monthlyRent).toLocaleString("en-IN")}` : null],
            ["Business Status",   form.businessStatus],
          ].filter(([, v]) => v).map(([l, v], i) => (
            <tr key={l}>
              <TD c={l} left shade={i % 2 === 0} w="40%" />
              <TD c={v} left shade={i % 2 === 0} />
            </tr>
          ))}
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 4: Products / Services ───────────────────────────────────────────────

function ProductsPage({ form }) {
  return (
    <Page pageNum={4}>
      <PageTitle title="Product / Services & Process" />
      <p style={{ fontSize: 11.5, lineHeight: 1.8, color: "#333", marginBottom: 14 }}>
        {form.mainProducts || "Details of main products and services are as described by the promoter."}
      </p>
      <Band title="Revenue Model" />
      <Tbl>
        <tbody>
          {[
            ["Average Daily Customers",  form.avgDailyCustomers],
            ["Average Bill Value",       form.avgBillValue ? `₹${Number(form.avgBillValue).toLocaleString("en-IN")}` : null],
            ["Projected Monthly Sales",  form.projectedMonthlySales ? `₹${Number(form.projectedMonthlySales).toLocaleString("en-IN")}` : null],
            ["Annual Revenue Growth",    form.salesGrowthAnnual ? `${form.salesGrowthAnnual}%` : null],
            ["Gross Profit Margin",      form.grossProfitPct ? `${form.grossProfitPct}%` : null],
            ["Peak Season Multiplier",   form.peakSeasonMultiplier ? `${form.peakSeasonMultiplier}x` : null],
          ].filter(([, v]) => v).map(([l, v], i) => (
            <tr key={l}>
              <TD c={l} left shade={i % 2 === 0} w="50%" />
              <TD c={v} left shade={i % 2 === 0} />
            </tr>
          ))}
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 5: Project Cost ──────────────────────────────────────────────────────

function ProjectCostPage({ fin }) {
  const { fixedAssets, totalFixed } = fin;
  return (
    <Page pageNum={5}>
      <PageTitle title="Project Cost (Fixed Capital Investment)" />
      <LakhNote />
      <Tbl>
        <thead>
          <tr>
            <TH c="Sr." w={28} />
            <TH c="Category / Item" left />
            <TH c="Description" left />
            <TH c="Qty" w={42} right />
            <TH c="Unit Price (₹)" w={95} right />
            <TH c="Total Cost (₹)" w={98} right />
            <TH c="Lakhs" w={70} right />
          </tr>
        </thead>
        <tbody>
          {fixedAssets.length > 0 ? fixedAssets.map((a, i) => (
            <tr key={i} style={{ background: i % 2 ? LGRAY : "#fff" }}>
              <TD c={i + 1} />
              <TD c={orNA(a.category)} left />
              <TD c={orNA(a.description)} left />
              <TD c={orNA(a.qty)} right />
              <TD c={a.unitPrice ? Number(a.unitPrice).toLocaleString("en-IN") : "—"} right />
              <TD c={a.totalCost ? Number(a.totalCost).toLocaleString("en-IN") : "—"} right />
              <TD c={fL(a.totalCost)} right />
            </tr>
          )) : (
            <tr><TD c="No fixed assets entered." colSpan={7} left /></tr>
          )}
        </tbody>
        <tfoot>
          <tr>
            <TTD c="Total Fixed Capital" colSpan={5} left />
            <TTD c={Number(totalFixed).toLocaleString("en-IN")} right />
            <TTD c={fL(totalFixed)} right />
          </tr>
        </tfoot>
      </Tbl>
    </Page>
  );
}

// ── Page 6: Annual Revenue ────────────────────────────────────────────────────

function RevenuePage({ form, fin }) {
  const { years } = fin;
  return (
    <Page pageNum={6}>
      <PageTitle title="Annual Sales / Revenue Estimation" />
      <LakhNote />
      <Tbl>
        <thead>
          <tr>
            <TH c="Particulars" left />
            {years.map(y => <TH key={y.year} c={`Year ${y.year}`} right />)}
          </tr>
        </thead>
        <tbody>
          <tr>
            <TD c="Revenue from Sales" left />
            {years.map(y => <TD key={y.year} c={fL(y.revenue)} right />)}
          </tr>
          <tr>
            <TD c="Less: Cost of Goods Sold" left shade />
            {years.map(y => <TD key={y.year} c={`(${fL(y.cogs)})`} right shade />)}
          </tr>
          <tr>
            <SubTD c="Gross Profit" left />
            {years.map(y => <SubTD key={y.year} c={fL(y.grossPro)} right />)}
          </tr>
        </tbody>
      </Tbl>
      <Band title="Revenue Assumptions" />
      <Tbl>
        <tbody>
          {[
            ["Base Monthly Sales",   form.projectedMonthlySales ? `₹${Number(form.projectedMonthlySales).toLocaleString("en-IN")}` : "—"],
            ["Annual Growth Rate",   form.salesGrowthAnnual ? `${form.salesGrowthAnnual}%` : "—"],
            ["Gross Profit Margin",  form.grossProfitPct ? `${form.grossProfitPct}%` : "—"],
            ["Avg Daily Customers",  orNA(form.avgDailyCustomers)],
            ["Avg Bill Value",       form.avgBillValue ? `₹${form.avgBillValue}` : "—"],
          ].map(([l, v], i) => (
            <tr key={l}>
              <TD c={l} left shade={i % 2 === 0} w="50%" />
              <TD c={v} left shade={i % 2 === 0} />
            </tr>
          ))}
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 7: Annual Expenses ───────────────────────────────────────────────────

function ExpensesPage({ fin }) {
  const { years } = fin;
  return (
    <Page pageNum={7}>
      <PageTitle title="Total Yearly Expense" />
      <LakhNote />
      <Tbl>
        <thead>
          <tr>
            <TH c="Expense Head" left />
            {years.map(y => <TH key={y.year} c={`Year ${y.year}`} right />)}
          </tr>
        </thead>
        <tbody>
          {[
            ["Rent",                        "annRent"],
            ["Staff Salary",                "annSal"],
            ["Electricity",                 "annElec"],
            ["Gas / Fuel",                  "annGas"],
            ["Raw Materials / Consumables", "annRaw"],
            ["Marketing & Advertising",     "annMktg"],
          ].map(([label, key], ri) => (
            <tr key={label}>
              <TD c={label} left shade={ri % 2 === 1} />
              {years.map(y => <TD key={y.year} c={fL(y[key])} right shade={ri % 2 === 1} />)}
            </tr>
          ))}
          <tr>
            <SubTD c="Total Operating Expenses" left />
            {years.map(y => <SubTD key={y.year} c={fL(y.opExp)} right />)}
          </tr>
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 8: Application of Fund ───────────────────────────────────────────────

function ApplicationPage({ form, fin }) {
  const { fixedAssets, totalFixed, promoter, loanAmt } = fin;
  const subsidy    = parseFloat(form.subsidyExpected) || 0;
  const totProject = parseFloat(form.totalProjectCost) || totalFixed;
  const wc         = Math.max(0, totProject - totalFixed);
  return (
    <Page pageNum={8}>
      <PageTitle title="Application Of Fund" />
      <LakhNote />
      <Band title="Fixed Capital (Assets)" />
      <Tbl>
        <thead>
          <tr>
            <TH c="Sr." w={30} />
            <TH c="Asset / Item" left />
            <TH c="Amount (₹ Lakhs)" right w={110} />
          </tr>
        </thead>
        <tbody>
          {fixedAssets.map((a, i) => (
            <tr key={i} style={{ background: i % 2 ? LGRAY : "#fff" }}>
              <TD c={i + 1} />
              <TD c={[a.category, a.description ? `— ${a.description}` : ""].filter(Boolean).join(" ") || "—"} left />
              <TD c={fL(a.totalCost)} right />
            </tr>
          ))}
          <tr>
            <TTD c="Total Fixed Capital" colSpan={2} left />
            <TTD c={fL(totalFixed)} right />
          </tr>
        </tbody>
      </Tbl>

      {wc > 0 && (
        <>
          <Band title="Working Capital" />
          <Tbl>
            <tbody>
              <tr>
                <TD c="Working Capital Requirement" left shade />
                <TD c={fL(wc)} right shade />
              </tr>
            </tbody>
          </Tbl>
        </>
      )}

      <Band title="Total Project Cost" />
      <Tbl>
        <tbody>
          <tr>
            <TTD c="Grand Total" left />
            <TTD c={fL(totalFixed + wc)} right />
          </tr>
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 9: Means of Finance ──────────────────────────────────────────────────

function MeansPage({ form, fin }) {
  const { totalFixed, promoter, loanAmt, emi } = fin;
  const subsidy  = parseFloat(form.subsidyExpected) || 0;
  const totalFin = promoter + loanAmt + subsidy;
  const sources  = [
    ["Promoter's Contribution", promoter],
    ...(subsidy > 0 ? [["Subsidy / Grant", subsidy]] : []),
    ["Bank / Term Loan", loanAmt],
  ];
  return (
    <Page pageNum={9}>
      <PageTitle title="Means Of Finance" />
      <LakhNote />
      <Tbl>
        <thead>
          <tr>
            <TH c="Source" left />
            <TH c="Amount (₹ Lakhs)" right />
            <TH c="%" right w={60} />
          </tr>
        </thead>
        <tbody>
          {sources.map(([l, v], i) => (
            <tr key={l} style={{ background: i % 2 ? LGRAY : "#fff" }}>
              <TD c={l} left />
              <TD c={fL(v)} right />
              <TD c={totalFin > 0 ? ((v / totalFin) * 100).toFixed(1) + "%" : "—"} right />
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <TTD c="Total" left />
            <TTD c={fL(totalFin)} right />
            <TTD c="100%" right />
          </tr>
        </tfoot>
      </Tbl>
      <Band title="Loan Details" />
      <Tbl>
        <tbody>
          {[
            ["Loan Amount",        `₹${fL(loanAmt)} Lakhs`],
            ["Interest Rate",      form.loanInterestRate ? `${form.loanInterestRate}% per annum` : "—"],
            ["Repayment Tenure",   form.loanTenureYears  ? `${form.loanTenureYears} Years`        : "—"],
            ["Moratorium Period",  form.moratoriumPeriodMonths ? `${form.moratoriumPeriodMonths} Months` : "Nil"],
            ["Monthly EMI",        `₹${Number(emi).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`],
          ].map(([l, v], i) => (
            <tr key={l}>
              <TD c={l} left shade={i % 2 === 0} w="50%" />
              <TD c={v} left shade={i % 2 === 0} />
            </tr>
          ))}
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 10: Profitability Statement ─────────────────────────────────────────

function ProfitabilityPage({ fin }) {
  const { years } = fin;
  return (
    <Page pageNum={10}>
      <PageTitle title="Profitability Statement" />
      <LakhNote />
      <Tbl>
        <thead>
          <tr>
            <TH c="Particulars" left w={185} />
            {years.map(y => <TH key={y.year} c={`Year ${y.year}`} right />)}
          </tr>
        </thead>
        <tbody>
          {/* Revenue */}
          <tr>
            <TD c="Revenue from Sales" left />
            {years.map(y => <TD key={y.year} c={fL(y.revenue)} right />)}
          </tr>
          <tr>
            <TD c="Less: Cost of Goods Sold" left shade />
            {years.map(y => <TD key={y.year} c={`(${fL(y.cogs)})`} right shade />)}
          </tr>
          <tr>
            <SubTD c="Gross Profit" left />
            {years.map(y => <SubTD key={y.year} c={fL(y.grossPro)} right />)}
          </tr>

          {/* Operating expenses header */}
          <tr>
            <TTD c="Less: Operating Expenses" colSpan={years.length + 1} left />
          </tr>
          {[
            ["  Rent",                        "annRent"],
            ["  Staff Salary",                "annSal"],
            ["  Electricity",                 "annElec"],
            ["  Gas / Fuel",                  "annGas"],
            ["  Raw Materials / Consumables", "annRaw"],
            ["  Marketing & Advertising",     "annMktg"],
          ].map(([label, key], ri) => (
            <tr key={label}>
              <TD c={label} left shade={ri % 2 === 0} />
              {years.map(y => <TD key={y.year} c={fL(y[key])} right shade={ri % 2 === 0} />)}
            </tr>
          ))}
          <tr>
            <SubTD c="Total Operating Expenses" left />
            {years.map(y => <SubTD key={y.year} c={fL(y.opExp)} right />)}
          </tr>

          {/* PBIDT */}
          <tr>
            <TTD c="Profit Before Interest, Depreciation & Tax (PBIDT)" left />
            {years.map(y => <TTD key={y.year} c={fL(y.pbidt)} right />)}
          </tr>

          <tr>
            <TD c="Less: Depreciation" left />
            {years.map(y => <TD key={y.year} c={`(${fL(y.depr)})`} right />)}
          </tr>
          <tr>
            <TD c="Less: Interest on Term Loan" left shade />
            {years.map(y => <TD key={y.year} c={`(${fL(y.interest)})`} right shade />)}
          </tr>

          {/* PBT */}
          <tr>
            <TTD c="Profit Before Tax (PBT)" left />
            {years.map(y => <TTD key={y.year} c={fL(y.pbt)} right />)}
          </tr>

          <tr>
            <TD c="Less: Income Tax" left />
            {years.map(y => <TD key={y.year} c={`(${fL(y.tax)})`} right />)}
          </tr>

          {/* PAT */}
          <tr>
            <SubTD c="Profit After Tax (PAT)" left />
            {years.map(y => <SubTD key={y.year} c={fL(y.pat)} right />)}
          </tr>
          <tr>
            <TD c="Cumulative PAT" left shade />
            {years.map(y => <TD key={y.year} c={fL(y.cumPAT)} right shade />)}
          </tr>
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 11: Cash Flow Statement ──────────────────────────────────────────────

function CashFlowPage({ fin }) {
  const { years, promoter, loanAmt, totalFixed } = fin;
  const initCash = promoter + loanAmt - totalFixed;
  return (
    <Page pageNum={11}>
      <PageTitle title="Cash Flow Statement" />
      <LakhNote />
      <Tbl>
        <thead>
          <tr>
            <TH c="Particulars" left w={200} />
            <TH c="Pre-Op" right />
            {years.map(y => <TH key={y.year} c={`Year ${y.year}`} right />)}
          </tr>
        </thead>
        <tbody>
          <tr><TTD c="A. Sources of Fund" colSpan={years.length + 2} left /></tr>
          <tr>
            <TD c="Promoter's Capital" left />
            <TD c={fL(promoter)} right />
            {years.map((_, i) => <TD key={i} c="—" right />)}
          </tr>
          <tr>
            <TD c="Term Loan" left shade />
            <TD c={fL(loanAmt)} right shade />
            {years.map((_, i) => <TD key={i} c="—" right shade />)}
          </tr>
          <tr>
            <TD c="Profit After Tax" left />
            <TD c="—" right />
            {years.map(y => <TD key={y.year} c={fL(y.pat)} right />)}
          </tr>
          <tr>
            <TD c="Add: Depreciation (non-cash)" left shade />
            <TD c="—" right shade />
            {years.map(y => <TD key={y.year} c={fL(y.depr)} right shade />)}
          </tr>
          <tr>
            <SubTD c="Total Sources" left />
            <SubTD c={fL(promoter + loanAmt)} right />
            {years.map(y => <SubTD key={y.year} c={fL(y.pat + y.depr)} right />)}
          </tr>

          <tr><TTD c="B. Application of Fund" colSpan={years.length + 2} left /></tr>
          <tr>
            <TD c="Fixed Capital Investment" left />
            <TD c={fL(totalFixed)} right />
            {years.map((_, i) => <TD key={i} c="—" right />)}
          </tr>
          <tr>
            <TD c="Loan Repayment (Principal)" left shade />
            <TD c="—" right shade />
            {years.map(y => <TD key={y.year} c={fL(y.principal)} right shade />)}
          </tr>
          <tr>
            <SubTD c="Total Application" left />
            <SubTD c={fL(totalFixed)} right />
            {years.map(y => <SubTD key={y.year} c={fL(y.principal)} right />)}
          </tr>

          <tr><TTD c="C. Net Cash Position" colSpan={years.length + 2} left /></tr>
          <tr>
            <TD c="Opening Cash Balance" left />
            <TD c="—" right />
            {years.map(y => <TD key={y.year} c={fL(y.cashOpen)} right />)}
          </tr>
          <tr>
            <TD c="Net Cash in Period" left shade />
            <TD c={fL(initCash)} right shade />
            {years.map(y => <TD key={y.year} c={fL(y.cashFlow)} right shade />)}
          </tr>
          <tr>
            <SubTD c="Closing Cash Balance" left />
            <SubTD c={fL(initCash)} right />
            {years.map(y => <SubTD key={y.year} c={fL(y.cashClose)} right />)}
          </tr>
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Page 12: Balance Sheet ────────────────────────────────────────────────────

function BalanceSheetPage({ fin }) {
  const { years, promoter, loanAmt, totalFixed } = fin;
  const initCash = promoter + loanAmt - totalFixed;
  return (
    <Page pageNum={12}>
      <PageTitle title="Projected Balance Sheet" />
      <LakhNote />
      <Tbl>
        <thead>
          <tr>
            <TH c="Particulars" left w={200} />
            <TH c="Pre-Op" right />
            {years.map(y => <TH key={y.year} c={`Year ${y.year}`} right />)}
          </tr>
        </thead>
        <tbody>
          <tr><TTD c="LIABILITIES" colSpan={years.length + 2} left /></tr>
          <tr>
            <TD c="Promoter's Capital" left />
            <TD c={fL(promoter)} right />
            {years.map(y => <TD key={y.year} c={fL(promoter)} right />)}
          </tr>
          <tr>
            <TD c="Reserves & Surplus (Cum. PAT)" left shade />
            <TD c="—" right shade />
            {years.map(y => <TD key={y.year} c={fL(y.cumPAT)} right shade />)}
          </tr>
          <tr>
            <TD c="Term Loan Outstanding" left />
            <TD c={fL(loanAmt)} right />
            {years.map(y => <TD key={y.year} c={fL(y.loanBalEnd)} right />)}
          </tr>
          <tr>
            <SubTD c="Total Liabilities" left />
            <SubTD c={fL(promoter + loanAmt)} right />
            {years.map(y => <SubTD key={y.year} c={fL(promoter + y.cumPAT + y.loanBalEnd)} right />)}
          </tr>

          <tr><TTD c="ASSETS" colSpan={years.length + 2} left /></tr>
          <tr>
            <TD c="Fixed Assets (Written Down Value)" left />
            <TD c={fL(totalFixed)} right />
            {years.map(y => <TD key={y.year} c={fL(y.wdvEnd)} right />)}
          </tr>
          <tr>
            <TD c="Cash & Bank Balance" left shade />
            <TD c={fL(initCash)} right shade />
            {years.map(y => <TD key={y.year} c={fL(y.cashClose)} right shade />)}
          </tr>
          <tr>
            <SubTD c="Total Assets" left />
            <SubTD c={fL(promoter + loanAmt)} right />
            {years.map(y => <SubTD key={y.year} c={fL(y.wdvEnd + y.cashClose)} right />)}
          </tr>
        </tbody>
      </Tbl>
    </Page>
  );
}

// ── Loan Repayment Pages ──────────────────────────────────────────────────────

function LoanRepaymentPages({ fin, startPage }) {
  const { schedule, emi, loanAmt } = fin;
  if (!schedule || schedule.length === 0) return null;
  const ROWS = 28;
  const chunks = [];
  for (let i = 0; i < schedule.length; i += ROWS) chunks.push(schedule.slice(i, i + ROWS));

  return (
    <>
      {chunks.map((rows, pi) => (
        <Page key={pi} pageNum={startPage + pi}>
          <PageTitle title={pi === 0 ? "Repayment of Term Loan" : "Repayment of Term Loan (contd.)"} />
          {pi === 0 && (
            <p style={{ fontSize: 10, color: "#555", marginBottom: 8 }}>
              Loan: ₹{fL(loanAmt)} Lakhs &nbsp;|&nbsp; Monthly EMI: ₹{Number(emi).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </p>
          )}
          <Tbl>
            <thead>
              <tr>
                <TH c="Month"            w={44} />
                <TH c="Opening Bal. (₹)" right />
                <TH c="EMI (₹)"          right />
                <TH c="Interest (₹)"     right />
                <TH c="Principal (₹)"    right />
                <TH c="Closing Bal. (₹)" right />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={r.month} style={{ background: ri % 2 ? LGRAY : "#fff" }}>
                  <TD c={r.month} />
                  <TD c={Number(r.opening).toLocaleString("en-IN",   { maximumFractionDigits: 0 })} right />
                  <TD c={Number(r.emi).toLocaleString("en-IN",        { maximumFractionDigits: 0 })} right />
                  <TD c={Number(r.interest).toLocaleString("en-IN",   { maximumFractionDigits: 0 })} right />
                  <TD c={Number(r.principal).toLocaleString("en-IN",  { maximumFractionDigits: 0 })} right />
                  <TD c={Number(r.closing).toLocaleString("en-IN",    { maximumFractionDigits: 0 })} right />
                </tr>
              ))}
            </tbody>
          </Tbl>
        </Page>
      ))}
    </>
  );
}

// ── DSCR Page ─────────────────────────────────────────────────────────────────

function DSCRPage({ fin, pageNum }) {
  const { years } = fin;
  const avgDSCR = years.reduce((s, y) => s + (parseFloat(y.dscr) || 0), 0) / years.filter(y => y.dscr !== "—").length || 0;
  return (
    <Page pageNum={pageNum}>
      <PageTitle title="Debt Service Coverage Ratio (DSCR)" />
      <p style={{ fontSize: 10.5, color: "#555", marginBottom: 10, lineHeight: 1.6 }}>
        DSCR = (PAT + Depreciation + Interest on TL) ÷ (Principal Repayment + Interest on TL)
        &nbsp;·&nbsp; A DSCR ≥ 1.25 indicates satisfactory debt servicing capacity.
      </p>
      <LakhNote />
      <Tbl>
        <thead>
          <tr>
            <TH c="Particulars" left />
            {years.map(y => <TH key={y.year} c={`Year ${y.year}`} right />)}
          </tr>
        </thead>
        <tbody>
          <tr>
            <TD c="Profit After Tax (PAT)" left />
            {years.map(y => <TD key={y.year} c={fL(y.pat)} right />)}
          </tr>
          <tr>
            <TD c="Add: Depreciation" left shade />
            {years.map(y => <TD key={y.year} c={fL(y.depr)} right shade />)}
          </tr>
          <tr>
            <TD c="Add: Interest on TL" left />
            {years.map(y => <TD key={y.year} c={fL(y.interest)} right />)}
          </tr>
          <tr>
            <SubTD c="Total Cash Accrual" left />
            {years.map(y => <SubTD key={y.year} c={fL(y.cashAccrual)} right />)}
          </tr>
          <tr><td colSpan={years.length + 1} style={{ padding: 2 }} /></tr>
          <tr>
            <TD c="Principal Repayment" left />
            {years.map(y => <TD key={y.year} c={fL(y.principal)} right />)}
          </tr>
          <tr>
            <TD c="Interest on TL" left shade />
            {years.map(y => <TD key={y.year} c={fL(y.interest)} right shade />)}
          </tr>
          <tr>
            <SubTD c="Total Debt Service" left />
            {years.map(y => <SubTD key={y.year} c={fL(y.principal + y.interest)} right />)}
          </tr>
          <tr>
            <TTD c="DSCR" left />
            {years.map(y => <TTD key={y.year} c={y.dscr} right />)}
          </tr>
        </tbody>
      </Tbl>
      <div style={{ marginTop: 12, padding: "8px 12px", background: LGRAY, borderLeft: "3px solid " + NAVY }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: NAVY }}>Average DSCR: {avgDSCR.toFixed(2)}</span>
        <span style={{ fontSize: 10, color: "#555", marginLeft: 12 }}>
          {avgDSCR >= 1.25 ? "✓ Satisfactory debt coverage capacity." : "Note: DSCR below recommended minimum of 1.25."}
        </span>
      </div>
    </Page>
  );
}

// ── Depreciation Page ─────────────────────────────────────────────────────────

function DepreciationPage({ fin, pageNum }) {
  const { fixedAssets, deprRate } = fin;
  const pct = ((deprRate || 0.1) * 100).toFixed(0);
  if (fixedAssets.length === 0) {
    return (
      <Page pageNum={pageNum}>
        <PageTitle title="Depreciation Schedule (WDV Method)" />
        <p style={{ fontSize: 11, color: "#888" }}>No fixed assets to depreciate.</p>
      </Page>
    );
  }
  return (
    <Page pageNum={pageNum}>
      <PageTitle title="Depreciation Schedule (WDV Method)" />
      <LakhNote />
      {fixedAssets.map((asset, ai) => {
        const rows = [];
        let wdv = asset.totalCost;
        for (let y = 1; y <= 5; y++) {
          const d = Math.round(wdv * (deprRate || 0.1));
          const closing = Math.max(0, wdv - d);
          rows.push({ year: y, opening: wdv, depr: d, closing });
          wdv = closing;
        }
        return (
          <div key={ai} style={{ marginBottom: 14 }}>
            <div style={{ background: "#dde8f8", color: NAVY, padding: "4px 8px", fontSize: 10, fontWeight: 700 }}>
              {asset.category || `Asset ${ai + 1}`}
              {asset.description ? ` — ${asset.description}` : ""}
              {" "}(Original Cost: ₹{fL(asset.totalCost)} Lakhs)
            </div>
            <Tbl>
              <thead>
                <tr>
                  <TH c="Year" w={60} />
                  <TH c="Opening WDV (₹ L)" right />
                  <TH c={`Depreciation @ ${pct}% (₹ L)`} right />
                  <TH c="Closing WDV (₹ L)" right />
                </tr>
              </thead>
              <tbody>
                {rows.map((r, ri) => (
                  <tr key={r.year} style={{ background: ri % 2 ? LGRAY : "#fff" }}>
                    <TD c={`Year ${r.year}`} />
                    <TD c={fL(r.opening)} right />
                    <TD c={fL(r.depr)} right />
                    <TD c={fL(r.closing)} right />
                  </tr>
                ))}
              </tbody>
            </Tbl>
          </div>
        );
      })}
    </Page>
  );
}

// ── Assumption Page ───────────────────────────────────────────────────────────

function AssumptionPage({ form, pageNum }) {
  const points = [
    `Projected monthly sales of ₹${Number(form.projectedMonthlySales || 0).toLocaleString("en-IN")} have been taken as the base for Year 1 revenue.`,
    `An annual sales growth rate of ${form.salesGrowthAnnual || 0}% has been applied for Years 2–5.`,
    `Gross profit margin is assumed at ${form.grossProfitPct || 40}% of total revenue.`,
    `Operating expenses are projected based on the monthly figures provided and grow proportionally with revenue.`,
    `Depreciation is calculated by the Written-Down Value (WDV) method at ${form.depreciationRatePct || 10}% per annum.`,
    `Interest on term loan is calculated at ${form.loanInterestRate || 10}% per annum on a monthly reducing balance.`,
    `Income tax is assumed at ${form.incomeTaxPct || 30}% of Profit Before Tax (applicable statutory rate).`,
    `A moratorium period of ${form.moratoriumPeriodMonths || 0} months is considered; only interest is serviced during this period.`,
    `Total loan repayment tenure is ${form.loanTenureYears || 5} years from the date of first disbursement.`,
    `Working capital cycle is assumed at ${form.workingCapitalCycleDays || 60} days.`,
    `All monetary figures are in Indian Rupees (₹). Multi-year tables are expressed in ₹ Lakhs.`,
    `Projections are based on information furnished by the promoter and represent estimates; actual results may vary.`,
  ];
  return (
    <Page pageNum={pageNum}>
      <PageTitle title="Assumptions" />
      <ol style={{ paddingLeft: 18, margin: 0 }}>
        {points.map((p, i) => (
          <li key={i} style={{ fontSize: 11, color: "#333", lineHeight: 1.75, marginBottom: 3 }}>{p}</li>
        ))}
      </ol>
    </Page>
  );
}

// ── Conclusion Page ───────────────────────────────────────────────────────────

function ConclusionPage({ form, fin, pageNum }) {
  const { years, loanAmt } = fin;
  const y1 = years[0] || {};
  const y5 = years[4] || {};
  const validDSCR = years.filter(y => y.dscr !== "—");
  const avgDSCR   = validDSCR.length
    ? (validDSCR.reduce((s, y) => s + parseFloat(y.dscr), 0) / validDSCR.length)
    : 0;
  return (
    <Page pageNum={pageNum}>
      <PageTitle title="Conclusion" />
      <p style={{ fontSize: 11.5, lineHeight: 1.85, color: "#333", marginBottom: 12 }}>
        This project report for <strong>{form.entityName || "the proposed business"}</strong> has been
        prepared after thorough analysis of the business model, market dynamics, operational plan, and
        financial viability of the venture.
      </p>
      <p style={{ fontSize: 11.5, lineHeight: 1.85, color: "#333", marginBottom: 12 }}>
        Based on the financial projections, the business is expected to generate an annual revenue of
        approximately <strong>₹{fL(y1.revenue)} Lakhs</strong> in Year 1, growing to{" "}
        <strong>₹{fL(y5.revenue)} Lakhs</strong> by Year 5, reflecting a compounded annual growth of{" "}
        <strong>{form.salesGrowthAnnual || 0}%</strong>. The net profit after tax in Year 1 is projected
        at <strong>₹{fL(y1.pat)} Lakhs</strong>.
      </p>
      <p style={{ fontSize: 11.5, lineHeight: 1.85, color: "#333", marginBottom: 12 }}>
        The average Debt Service Coverage Ratio (DSCR) of{" "}
        <strong>{avgDSCR.toFixed(2)}</strong> over the repayment tenure indicates{" "}
        {avgDSCR >= 1.25 ? "strong" : "adequate"} debt servicing capacity. The promoter's contribution of{" "}
        <strong>₹{fL(fin.promoter)} Lakhs</strong> demonstrates genuine commitment to the project.
      </p>
      <p style={{ fontSize: 11.5, lineHeight: 1.85, color: "#333", marginBottom: 12 }}>
        In view of the above analysis, the project appears technically feasible, financially viable, and
        commercially sustainable. The loan requirement of{" "}
        <strong>₹{fL(loanAmt)} Lakhs</strong> is considered justified for the proposed business activity
        and is recommended for sanction subject to applicable terms and conditions.
      </p>
      <div style={{ marginTop: 50, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 160, borderTop: "1px solid #333", paddingTop: 6 }}>
            <p style={{ fontSize: 10, color: "#555", margin: 0 }}>Signature of Promoter</p>
            <p style={{ fontSize: 11, fontWeight: 700, color: NAVY, margin: "2px 0 0" }}>{orNA(form.keyPersonName)}</p>
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 160, borderTop: "1px solid #333", paddingTop: 6 }}>
            <p style={{ fontSize: 10, color: "#555", margin: 0 }}>Prepared by</p>
            <p style={{ fontSize: 11, fontWeight: 700, color: NAVY, margin: "2px 0 0" }}>Fyncly Financial Platform</p>
          </div>
        </div>
      </div>
    </Page>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

function ReportBody({ form, iRef }) {
  const fin = React.useMemo(() => buildFinancials(form), [form]);

  const loanPageCount = Math.ceil((fin.schedule || []).length / 28) || 1;
  const loanStart     = 13;
  const dscrPage      = loanStart + loanPageCount;
  const deprPage      = dscrPage + 1;
  const assumPage     = deprPage + 1;
  const conclPage     = assumPage + 1;

  return (
    <div ref={iRef} style={{ width: 794, background: "#ccc", fontFamily: FF }}>
      <CoverPage form={form} />
      <GlancePage form={form} fin={fin} />
      <IntroPage form={form} />
      <ProductsPage form={form} />
      <ProjectCostPage fin={fin} />
      <RevenuePage form={form} fin={fin} />
      <ExpensesPage fin={fin} />
      <ApplicationPage form={form} fin={fin} />
      <MeansPage form={form} fin={fin} />
      <ProfitabilityPage fin={fin} />
      <CashFlowPage fin={fin} />
      <BalanceSheetPage fin={fin} />
      <LoanRepaymentPages fin={fin} startPage={loanStart} />
      <DSCRPage fin={fin} pageNum={dscrPage} />
      <DepreciationPage fin={fin} pageNum={deprPage} />
      <AssumptionPage form={form} pageNum={assumPage} />
      <ConclusionPage form={form} fin={fin} pageNum={conclPage} />
    </div>
  );
}

const ProfessionalTemplate = React.forwardRef(({ form }, ref) => (
  <ReportBody form={form} iRef={ref} />
));
ProfessionalTemplate.displayName = "ProfessionalTemplate";
export default ProfessionalTemplate;
