import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import DailyQuotePopupModal from "../components/DailyQuotePopupModal";
import SchoolTenantBanner from "../components/SchoolTenantBanner";
import "./ReportsNav.css";

const REPORT_TABS = [
  { label: "📊 Enrollment", path: "/enrollment-reports" },
  { label: "📅 Attendance", path: "/attendance-analytics-reports" },
  { label: "🎓 Academic Marks", path: "/academic-reports" },
  { label: "💰 Fee Collections", path: "/fee-collection-reports" },
  { label: "⚠️ Outstanding Fees", path: "/outstanding-fees-reports" },
  { label: "👨‍🏫 Staff Reports", path: "/staff-reports" },
  { label: "🏛️ Admissions", path: "/admissions-analytics-reports" },
  { label: "🛠️ Custom Builder", path: "/custom-report-builder" },
  { label: "📥 Export Centre", path: "/export-centre" },
];

export default function ReportsNav({ title, subtitle, onPrint }) {
  const location = useLocation();
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  return (
    <header className="reports-nav-header no-print">
      {/* Universal Multi-Tenant School Banner */}
      <SchoolTenantBanner />

      <div className="reports-nav-top">
        <div className="reports-nav-branding">
          <Link to="/" className="reports-back-link" title="Return to School Hub">
            ← School Hub
          </Link>
          <div className="reports-title-group">
            <h1 className="reports-main-title">{title || "Reports & Executive Analytics"}</h1>
            {subtitle && <p className="reports-subtitle">{subtitle}</p>}
          </div>
        </div>

        <div className="reports-nav-actions">
          <button
            type="button"
            className="reports-quote-btn"
            onClick={() => setShowQuoteModal(true)}
            title="Read Daily Educational Quote"
          >
            ✨ Daily Quote
          </button>

          {onPrint ? (
            <button
              type="button"
              className="reports-print-btn"
              onClick={onPrint}
              title="Print Current Official Report"
            >
              🖨️ Print Report
            </button>
          ) : (
            <button
              type="button"
              className="reports-print-btn"
              onClick={() => window.print()}
              title="Print Current Official Report"
            >
              🖨️ Print Report
            </button>
          )}

          <div className="reports-academic-term-badge">
            <span className="term-indicator-dot"></span>
            <span>2026/2027 • Term 1 Live</span>
          </div>
        </div>
      </div>

      <nav className="reports-tab-bar" aria-label="Reports Navigation">
        {REPORT_TABS.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`reports-tab-item ${isActive ? "active" : ""}`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {showQuoteModal && (
        <DailyQuotePopupModal
          isOpen={showQuoteModal}
          onClose={() => setShowQuoteModal(false)}
        />
      )}
    </header>
  );
}
