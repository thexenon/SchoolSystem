import React from "react";
import { useNavigate } from "react-router-dom";
import { useSchoolTenant } from "../context/SchoolTenantContext";
import "./SchoolTenantBanner.css";

export default function SchoolTenantBanner() {
  const navigate = useNavigate();
  const {
    activeAdmin,
    currentSchoolId,
    currentSchoolName,
    currentSchoolCode,
    isPlatformBoss,
    allSchools,
    switchSchool,
  } = useSchoolTenant();

  return (
    <div className="tenant-banner-wrapper">
      <div className="tenant-banner-left">
        <div className="tenant-school-pill">
          <span style={{ fontSize: "14px" }}>🏛️</span>
          <span>{currentSchoolName}</span>
          <span className="school-badge">{currentSchoolCode}</span>
          <span style={{ fontSize: "11px", color: "#94a3b8" }}>({currentSchoolId})</span>
        </div>

        {isPlatformBoss ? (
          <span className="tenant-scope-status platform-boss">
            👑 Platform Super Admin Supervision (Overall Boss)
          </span>
        ) : (
          <span className="tenant-scope-status isolated">
            🔒 Authorized Tenant Scoped ({activeAdmin?.adminName || "School Admin"})
          </span>
        )}
      </div>

      <div className="tenant-banner-right">
        {isPlatformBoss && (
          <div className="tenant-switcher-container">
            <span className="tenant-switcher-label">Switch Tenant:</span>
            <select
              className="tenant-select"
              value={currentSchoolId}
              onChange={(e) => switchSchool(e.target.value)}
              title="Supervisory switch active school tenant"
            >
              {allSchools.map((s) => (
                <option key={s.id} value={s.schoolId}>
                  {s.schoolName} ({s.schoolCode})
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="button"
          className="tenant-nav-btn"
          onClick={() => navigate("/school-dashboard")}
          title="Go to School Dashboard"
        >
          📊 Dashboard
        </button>

        <button
          type="button"
          className="tenant-nav-btn"
          onClick={() => navigate("/home")}
          title="Return to Main Portal"
        >
          🏠 Home
        </button>
      </div>
    </div>
  );
}
