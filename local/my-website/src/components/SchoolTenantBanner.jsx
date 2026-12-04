import React from "react";
import { useNavigate } from "react-router-dom";
import { useSchoolTenant } from "../context/SchoolTenantContext";
import {
  logoutAllAuth,
  ROLE_LABELS,
  getHomeRouteForSession,
} from "../Auth and user accounts/authSession";
import "./SchoolTenantBanner.css";

export default function SchoolTenantBanner() {
  const navigate = useNavigate();
  const {
    activeAdmin,
    authSession,
    currentSchoolId,
    currentSchoolName,
    currentSchoolCode,
    isPlatformBoss,
    allSchools,
    switchSchool,
  } = useSchoolTenant();

  const portalHome = getHomeRouteForSession(authSession);
  const roleLabel = authSession?.role ? ROLE_LABELS[authSession.role] : "Guest";
  const displayName = authSession?.fullName || activeAdmin?.adminName || "Authorized User";

  const handleSignOut = () => {
    logoutAllAuth();
    navigate("/login");
  };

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
            🔒 {roleLabel}: {displayName}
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
          onClick={() => navigate(portalHome)}
          title="Go to Authorized Portal Home"
        >
          🧭 My Portal
        </button>

        <button
          type="button"
          className="tenant-nav-btn"
          onClick={() => navigate("/home")}
          title="Return to School Hub"
        >
          🏠 Hub
        </button>

        {authSession && (
          <button
            type="button"
            className="tenant-nav-btn"
            onClick={handleSignOut}
            title="Sign out of current account"
            style={{
              background: "rgba(239, 68, 68, 0.16)",
              borderColor: "rgba(239, 68, 68, 0.35)",
              color: "#fca5a5",
            }}
          >
            🚪 Sign Out
          </button>
        )}
      </div>
    </div>
  );
}
