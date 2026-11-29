import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import DailyQuotePopupModal from "../components/DailyQuotePopupModal";
import SchoolTenantBanner from "../components/SchoolTenantBanner";
import { useSchoolTenant } from "../context/SchoolTenantContext";
import "./InventoryNav.css";

const NAV_ITEMS = [
  { path: "/inventory-dashboard", label: "Dashboard", icon: "📊", badge: "Overview" },
  { path: "/inventory-list", label: "Supplies & Items", icon: "📦", badge: "Stock" },
  { path: "/inventory-item-edit", label: "Add/Edit Item", icon: "➕", badge: "Catalog" },
  { path: "/stock-movements", label: "Stock Movements", icon: "🔄", badge: "Audit" },
  { path: "/supplier-management", label: "Suppliers", icon: "🏭", badge: "Vendors" },
  { path: "/purchase-requests", label: "Purchase Requests", icon: "📝", badge: "Requisitions" },
  { path: "/asset-register", label: "Asset Register", icon: "💻", badge: "Fixed Assets" },
  { path: "/maintenance-records", label: "Maintenance", icon: "🔧", badge: "Repairs" },
  { path: "/inventory-reports", label: "Inventory Reports", icon: "📈", badge: "Analytics" },
];

export default function InventoryNav({ title, subtitle, badge }) {
  const location = useLocation();
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const tenant = useSchoolTenant();
  const schoolName = tenant?.currentSchoolName || "St. Mary International Academy";

  return (
    <div className="inav-wrapper">
      {/* Universal Multi-Tenant School Banner */}
      <SchoolTenantBanner />

      {/* 3D Spinning Words Aura in Background */}
      <SpinningWordsBackground speed="slow" showControlBadge={false} />

      {/* Daily Motivational Quote Popup Modal */}
      <DailyQuotePopupModal
        forceOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
      />

      <header className="inav-header">
        <div className="inav-top-bar">
          <div className="inav-brand">
            <span className="inav-brand-icon">📦</span>
            <div>
              <div className="inav-school-title">{schoolName.toUpperCase()}</div>
              <div className="inav-module-subtitle">Module 17: Inventory & Asset Management • Standardized in GH₵</div>
            </div>
          </div>

          <div className="inav-actions">
            <button
              type="button"
              className="inav-quote-btn"
              onClick={() => setQuoteModalOpen(true)}
              title="Daily Motivation Quote"
            >
              <span>✨</span> Daily Quote
            </button>
            <Link to="/" className="inav-hub-link">
              ← School Hub
            </Link>
          </div>
        </div>

        {/* Dynamic Title Strip */}
        {(title || subtitle) && (
          <div className="inav-title-strip">
            <div>
              {badge && <span className="inav-badge-pill">{badge}</span>}
              <h1 className="inav-main-title">{title}</h1>
              {subtitle && <p className="inav-sub-text">{subtitle}</p>}
            </div>
          </div>
        )}

        {/* 9-Screen Navigation Tab Strip */}
        <nav className="inav-tab-container">
          <div className="inav-tabs-scroll">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`inav-nav-tab ${isActive ? "active" : ""}`}
                >
                  <span className="inav-tab-icon">{item.icon}</span>
                  <span className="inav-tab-label">{item.label}</span>
                  {isActive && <span className="inav-active-dot" />}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>
    </div>
  );
}
