import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getLoginHistory } from "./securitySettingsData";
import "./LoginHistory.css";

export default function LoginHistory() {
  const [history, setHistory] = useState(getLoginHistory);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [anomalyOnly, setAnomalyOnly] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setHistory(getLoginHistory());
    };
    window.addEventListener("schoolerp_settings_updated", handleUpdate);
    return () => window.removeEventListener("schoolerp_settings_updated", handleUpdate);
  }, []);

  const filteredLogs = history.filter((item) => {
    const matchesSearch =
      item.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.ipAddress.includes(searchTerm) ||
      item.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || item.status.toUpperCase() === statusFilter;
    const matchesAnomaly = !anomalyOnly || item.anomaly === true;

    return matchesSearch && matchesStatus && matchesAnomaly;
  });

  const handleExportCSV = () => {
    const headers = ["Log ID", "Timestamp", "User", "Email", "Role", "IP Address", "Device", "Location", "Status", "2FA", "Anomaly"];
    const rows = filteredLogs.map((l) => [
      l.id,
      `"${l.timestamp}"`,
      `"${l.userName}"`,
      `"${l.email}"`,
      `"${l.role}"`,
      `"${l.ipAddress}"`,
      `"${l.device}"`,
      `"${l.location}"`,
      `"${l.status}"`,
      l.twoFactorVerified ? "Yes" : "No",
      l.anomaly ? "Flagged Anomaly" : "Normal",
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `login_history_audit_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalLogins = history.length;
  const successfulLogins = history.filter((l) => l.status === "Success").length;
  const blockedAttempts = history.filter((l) => l.status === "Blocked").length;
  const anomaliesCount = history.filter((l) => l.anomaly).length;

  return (
    <div className="login-history-page">
      <SecuritySettingsNav
        title="Login History & Access Trail"
        subtitle="Monitors portal sign-in events, multi-factor verification, suspicious IPs and anomalous traffic"
        onActionClick={handleExportCSV}
        actionLabel="Export CSV Log"
        actionIcon="📥"
      />

      <main className="login-history-container">
        {/* KPI Summary Cards */}
        <div className="login-kpi-deck">
          <div className="login-kpi-card">
            <span className="kpi-label">Total Logins Tracked</span>
            <span className="kpi-val">{totalLogins}</span>
            <span className="kpi-sub">Across All User Portals</span>
          </div>
          <div className="login-kpi-card">
            <span className="kpi-label">Authenticated (Success)</span>
            <span className="kpi-val kpi-success">{successfulLogins}</span>
            <span className="kpi-sub">Verified Credentials</span>
          </div>
          <div className="login-kpi-card">
            <span className="kpi-label">Firewall Blocked</span>
            <span className="kpi-val kpi-blocked">{blockedAttempts}</span>
            <span className="kpi-sub">Brute-Force & Untrusted IPs</span>
          </div>
          <div className="login-kpi-card">
            <span className="kpi-label">Flagged Anomalies</span>
            <span className="kpi-val kpi-anomaly">{anomaliesCount}</span>
            <span className="kpi-sub">Unusual Locations / Devices</span>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="login-filter-toolbar">
          <div className="filter-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by name, email, IP address, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchTerm("")}
              >
                ✕
              </button>
            )}
          </div>

          <div className="filter-controls">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="ALL">All Statuses</option>
              <option value="SUCCESS">Success Only</option>
              <option value="FAILED">Failed Only</option>
              <option value="BLOCKED">Blocked Only</option>
            </select>

            <label className="anomaly-toggle-label">
              <input
                type="checkbox"
                checked={anomalyOnly}
                onChange={(e) => setAnomalyOnly(e.target.checked)}
              />
              <span>⚠️ Show Anomalies Only</span>
            </label>
          </div>
        </div>

        {/* Login Records Table */}
        <div className="login-table-wrapper">
          <table className="login-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User / Account</th>
                <th>Role</th>
                <th>IP Address</th>
                <th>Device & Browser</th>
                <th>Location</th>
                <th>Status</th>
                <th>2FA</th>
                <th>Anomaly Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="no-records-cell">
                    No sign-in events match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className={log.anomaly ? "row-anomalous" : ""}>
                    <td className="cell-timestamp">{log.timestamp}</td>
                    <td className="cell-user">
                      <strong>{log.userName}</strong>
                      <small>{log.email}</small>
                    </td>
                    <td>
                      <span className="role-tag">{log.role}</span>
                    </td>
                    <td className="cell-code">{log.ipAddress}</td>
                    <td className="cell-device">{log.device}</td>
                    <td>{log.location}</td>
                    <td>
                      <span className={`status-pill status-${log.status.toLowerCase()}`}>
                        {log.status === "Success" && "✓ "}
                        {log.status === "Failed" && "✕ "}
                        {log.status === "Blocked" && "⛔ "}
                        {log.status}
                      </span>
                    </td>
                    <td className="cell-center">
                      {log.twoFactorVerified ? (
                        <span className="badge-2fa-yes" title="Verified with 2FA">
                          🔒 Yes
                        </span>
                      ) : (
                        <span className="badge-2fa-no" title="Single-factor">
                          —
                        </span>
                      )}
                    </td>
                    <td>
                      {log.anomaly ? (
                        <div className="anomaly-warning-box">
                          <span className="warning-badge">⚠️ Anomaly</span>
                          <span className="warning-text">{log.notes || "Flagged geo-mismatch"}</span>
                        </div>
                      ) : (
                        <span className="normal-tag">Clean</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
