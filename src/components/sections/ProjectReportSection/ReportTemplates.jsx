import React from "react";
import { calcTotals } from "./templates/templateUtils";
import ClassicTemplate      from "./templates/ClassicTemplate";
import ModernTemplate       from "./templates/ModernTemplate";
import ProfessionalTemplate from "./templates/ProfessionalTemplate";

// Template registry — add new templates here
const TEMPLATES = {
  Classic:      ClassicTemplate,
  Modern:       ModernTemplate,
  Professional: ProfessionalTemplate,
};

// ── Mini scaled preview (used in Customize step) ─────────────────────────────
export function TemplateMiniPreview({ form, templateName }) {
  const Template = TEMPLATES[templateName] || ProfessionalTemplate;
  const SCALE = 0.34;
  return (
    <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative", background: "#f9f9f9" }}>
      <div style={{
        transform: `scale(${SCALE})`,
        transformOrigin: "top center",
        width: 794,
        position: "absolute",
        top: 0,
        left: "50%",
        marginLeft: -397,
        pointerEvents: "none",
      }}>
        <Template form={form} />
      </div>
    </div>
  );
}

// ── Main export — used by ReportDataEntry & AdminPdfDownloader ────────────────
const ReportTemplates = React.forwardRef(({ form }, ref) => {
  const { template = "Professional" } = form;
  const Template = TEMPLATES[template] || ProfessionalTemplate;
  return <Template form={form} ref={ref} />;
});

ReportTemplates.displayName = "ReportTemplates";
export default ReportTemplates;
