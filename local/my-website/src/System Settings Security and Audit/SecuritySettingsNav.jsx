import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import DailyQuotePopupModal from "../components/DailyQuotePopupModal";
import SchoolTenantBanner from "../components/SchoolTenantBanner";
import "./SecuritySettingsNav.css";

const SETTINGS_TABS = [
  { label: "⚙️ School Settings", path: "/system-school-settings" },
  { label: "👥 Roles & Permissions", path: "/role-permission-settings" },
  { label: "🔒 Security Policies", path: "/security-settings" },
  { label: "📜 Login History", path: "/login-history" },
  { label: "🔍 Audit Logs", path: "/audit-logs" },
  { label: "🔌 Integrations", path: "/integration-settings" },
  { label: "📦 Import & Export", path: "/import-export-jobs" },
  { label: "💾 Backup Status", path: "/backup-status" },
  { label: "🩺 System Health", path: "/system-health" },
  { label: "🛡️ Data Management", path: "/data-management" },
];

export default function SecuritySettingsNav({ title, subtitle, onActionClick, actionLabel, actionIcon }) {
  const location = useLocation();
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  return (
    <header className="secnav-header no-print">
      {/* Universal Multi-Tenant School Banner */}
      <SchoolTenantBanner />

      <div className="secnav-top">
        <div className="secnav-branding">
          <Link to="/" className="secnav-back-link" title="Return to School Hub">
            ← School Hub
          </Link>
          <div className="secnav-title-group">
            <h1 className="secnav-main-title">{title || "System Settings, Security & Audit"}</h1>
            {subtitle && <p className="secnav-subtitle">{subtitle}</p>}
          </div>
        </div>

        <div className="secnav-actions">
          <button
            type="button"
            className="secnav-quote-btn"
            onClick={() => setShowQuoteModal(true)}
            title="Read Daily Educational Quote"
          >
            ✨ Daily Quote
          </button>

          {onActionClick && actionLabel && (
            <button
              type="button"
              className="secnav-action-btn"
              onClick={onActionClick}
            >
              {actionIcon || "⚡"} {actionLabel}
            </button>
          )}

          <div className="secnav-shield-badge">
            <span className="secnav-dot-active"></span>
            <span>Security Engine Active • TLS 1.3</span>
          </div>
        </div>
      </div>

      <nav className="secnav-tab-bar" aria-label="System Settings & Security Navigation">
        {SETTINGS_TABS.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`secnav-tab-item ${isActive ? "active" : ""}`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <DailyQuotePopupModal
        isOpen={showQuoteModal}
        onClose={() => setShowQuoteModal(false)}
      />
    </header>
  );
}
