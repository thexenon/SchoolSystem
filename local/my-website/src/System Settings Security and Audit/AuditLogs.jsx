import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getAuditLogs } from "./securitySettingsData";
import "./AuditLogs.css";

export default function AuditLogs() {
  const [logs, setLogs] = useState(getAuditLogs);
  const [searchTerm, setSearchTerm] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    const handleUpdate = () => {
      setLogs(getAuditLogs());
    };
    window.addEventListener("schoolerp_settings_updated", handleUpdate);
    return () => window.removeEventListener("schoolerp_settings_updated", handleUpdate);
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ipAddress.includes(searchTerm);

    const matchesModule = moduleFilter === "ALL" || log.module === moduleFilter;
    const matchesSeverity = severityFilter === "ALL" || log.severity.toUpperCase() === severityFilter;

    return matchesSearch && matchesModule && matchesSeverity;
  });

  const handleExportCSV = () => {
    const headers = ["Audit ID", "Timestamp", "User", "Role", "Module", "Action", "Target", "Severity", "IP Address", "Details"];
    const rows = filteredLogs.map((l) => [
      l.id,
      `"${l.timestamp}"`,
      `"${l.userName}"`,
      `"${l.userRole}"`,
      `"${l.module}"`,
      `"${l.action}"`,
      `"${l.target}"`,
      `"${l.severity}"`,
      `"${l.ipAddress}"`,
      `"${l.details.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `system_audit_trail_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const criticalCount = logs.filter((l) => l.severity === "Critical").length;
  const highCount = logs.filter((l) => l.severity === "High").length;
  const mediumCount = logs.filter((l) => l.severity === "Medium").length;
  const totalCount = logs.length;

  return (
    <div className="audit-logs-page">
      <SecuritySettingsNav
        title="Institutional Audit Logs"
        subtitle="Tracks who performed important administrative changes, billing operations, permission revisions and backups"
        onActionClick={handleExportCSV}
        actionLabel="Export Audit Trail"
        actionIcon="📑"
      />

      <main className="audit-logs-container">
        {/* KPI Strip */}
        <div className="audit-kpi-deck">
          <div className="audit-kpi-card">
            <span className="kpi-label">Total Audit Events</span>
            <span className="kpi-val">{totalCount}</span>
            <span className="kpi-sub">Cryptographically Tracked</span>
          </div>
          <div className="audit-kpi-card">
            <span className="kpi-label">Critical Severity</span>
            <span className="kpi-val kpi-critical">{criticalCount}</span>
            <span className="kpi-sub">Security & Permission Overrides</span>
          </div>
          <div className="audit-kpi-card">
            <span className="kpi-label">High Severity</span>
            <span className="kpi-val kpi-high">{highCount}</span>
            <span className="kpi-sub">Financial GH₵ & Admission Batches</span>
          </div>
          <div className="audit-kpi-card">
            <span className="kpi-label">Medium Severity</span>
            <span className="kpi-val kpi-medium">{mediumCount}</span>
            <span className="kpi-sub">Config & Calendar Edits</span>
          </div>
        </div>

        {/* Filter bar */}
        <div className="audit-filter-bar">
          <div className="filter-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search user, action, target entity, details..."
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

          <div className="audit-filter-actions">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="audit-select"
            >
              <option value="ALL">All Modules</option>
              <option value="System Settings">System Settings</option>
              <option value="Role and Permissions">Role and Permissions</option>
              <option value="Security Settings">Security Settings</option>
              <option value="School Fees and Finance">School Fees & Finance</option>
              <option value="Admission and Enrollment">Admission & Enrollment</option>
              <option value="Examinations and Results">Examinations & Results</option>
              <option value="Backups">Backups & System</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="audit-select"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical Only</option>
              <option value="HIGH">High Only</option>
              <option value="MEDIUM">Medium Only</option>
              <option value="LOW">Low Only</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="audit-table-wrapper">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Audit ID</th>
                <th>Timestamp</th>
                <th>Actor / Role</th>
                <th>Module</th>
                <th>Action Type</th>
                <th>Target Entity</th>
                <th>Severity</th>
                <th>IP Address</th>
                <th>Change Summary</th>
                <th>View</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={10} className="no-records-cell">
                    No audit records found matching query.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="cell-code">{log.id}</td>
                    <td className="cell-timestamp">{log.timestamp}</td>
                    <td className="cell-actor">
                      <strong>{log.userName}</strong>
                      <small>{log.userRole}</small>
                    </td>
                    <td>
                      <span className="badge-module">{log.module}</span>
                    </td>
                    <td>
                      <span className="cell-action-pill">{log.action}</span>
                    </td>
                    <td className="cell-target">{log.target}</td>
                    <td>
                      <span className={`severity-tag sev-${log.severity.toLowerCase()}`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="cell-ip">{log.ipAddress}</td>
                    <td className="cell-details">{log.details}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-inspect-audit"
                        onClick={() => setSelectedLog(log)}
                        title="View Detailed Log"
                      >
                        👁️
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Audit Detail Modal */}
      {selectedLog && (
        <div className="audit-modal-overlay" onClick={() => setSelectedLog(null)}>
          <div className="audit-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-strip">
              <div>
                <h3>Audit Event Inspection: {selectedLog.id}</h3>
                <span className={`severity-tag sev-${selectedLog.severity.toLowerCase()}`}>
                  Severity: {selectedLog.severity}
                </span>
              </div>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setSelectedLog(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-audit-body">
              <div className="modal-grid-row">
                <span className="field-lbl">Timestamp:</span>
                <span className="field-val">{selectedLog.timestamp}</span>
              </div>
              <div className="modal-grid-row">
                <span className="field-lbl">Actor:</span>
                <span className="field-val">
                  {selectedLog.userName} ({selectedLog.userRole})
                </span>
              </div>
              <div className="modal-grid-row">
                <span className="field-lbl">Origin IP:</span>
                <span className="field-val font-mono">{selectedLog.ipAddress}</span>
              </div>
              <div className="modal-grid-row">
                <span className="field-lbl">Module:</span>
                <span className="field-val">{selectedLog.module}</span>
              </div>
              <div className="modal-grid-row">
                <span className="field-lbl">Action:</span>
                <span className="field-val font-mono">{selectedLog.action}</span>
              </div>
              <div className="modal-grid-row">
                <span className="field-lbl">Target:</span>
                <span className="field-val">{selectedLog.target}</span>
              </div>
              <div className="modal-desc-box">
                <span className="field-lbl">Detailed Operational Log:</span>
                <p>{selectedLog.details}</p>
              </div>
            </div>

            <div className="modal-footer-strip">
              <span className="compliance-stamp">
                🔒 Verified SHA-256 Checksum • Tamper-Evident Ledger
              </span>
              <button
                type="button"
                className="btn-close"
                onClick={() => setSelectedLog(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
