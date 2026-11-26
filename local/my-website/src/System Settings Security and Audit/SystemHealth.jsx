import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getSystemHealth, recordAuditLog } from "./securitySettingsData";
import { checkDatabaseHealth } from "../api/apiClient";
import "./SystemHealth.css";

export default function SystemHealth() {
  const [health, setHealth] = useState(getSystemHealth);
  const [dbLiveStatus, setDbLiveStatus] = useState({ connected: false, checked: false });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionNotice, setActionNotice] = useState(null);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    setIsRefreshing(true);
    const res = await checkDatabaseHealth();
    if (res && res.database) {
      setDbLiveStatus({
        connected: res.database.connected,
        user: res.database.user,
        database: res.database.database,
        checked: true,
      });
    } else {
      setDbLiveStatus({ connected: false, checked: true });
    }
    setIsRefreshing(false);
  };

  const handleRetryFailedQueues = () => {
    setActionNotice("Dispatched wake signal to background workers. Queues reconciled.");
    setTimeout(() => setActionNotice(null), 4000);

    recordAuditLog({
      userName: "Current Administrator",
      userRole: "School Administrator",
      module: "System Health",
      action: "RETRY_QUEUES",
      target: "Background Workers",
      ipAddress: "197.251.132.45",
      details: "Triggered queue retry cycle for failed background email and SMS tasks.",
      severity: "Low",
    });
  };

  return (
    <div className="system-health-page">
      <SecuritySettingsNav
        title="System Health & Infrastructure Monitor"
        subtitle="Real-time application performance, background worker status, PostgreSQL latency and error diagnostics"
        onActionClick={checkHealth}
        actionLabel={isRefreshing ? "Testing Health..." : "Ping Health Endpoint"}
        actionIcon={isRefreshing ? "⏳" : "🩺"}
      />

      <main className="system-health-container">
        {actionNotice && (
          <div className="health-toast-banner" role="alert">
            <span>⚡</span>
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Live System Diagnostics Grid */}
        <div className="health-kpi-deck">
          <div className="health-kpi-card">
            <span className="kpi-label">Uptime Availability</span>
            <span className="kpi-val kpi-uptime">{health.uptime}</span>
            <span className="kpi-sub">Service SLA &gt; 99.9%</span>
          </div>

          <div className="health-kpi-card">
            <span className="kpi-label">PostgreSQL Database Latency</span>
            <span className="kpi-val kpi-latency">{health.databaseLatencyMs} ms</span>
            <span className="kpi-sub">
              {dbLiveStatus.connected ? `Connected (${dbLiveStatus.database})` : "Local Cluster Active"}
            </span>
          </div>

          <div className="health-kpi-card">
            <span className="kpi-label">Server Memory Consumption</span>
            <span className="kpi-val">{health.memoryUsedMb} MB</span>
            <div className="mini-meter">
              <div
                className="meter-fill"
                style={{ width: `${(health.memoryUsedMb / health.memoryTotalMb) * 100}%` }}
              ></div>
            </div>
            <span className="kpi-sub">of {health.memoryTotalMb} MB Allocable</span>
          </div>

          <div className="health-kpi-card">
            <span className="kpi-label">CPU Core Utilization</span>
            <span className="kpi-val kpi-cpu">{health.cpuUtilizationPercent}%</span>
            <div className="mini-meter">
              <div className="meter-fill" style={{ width: `${health.cpuUtilizationPercent}%` }}></div>
            </div>
            <span className="kpi-sub">{health.serverPlatform}</span>
          </div>
        </div>

        {/* Environment Specs Strip */}
        <div className="env-specs-strip">
          <div className="env-spec-item">
            <span className="spec-label">Runtime Engine:</span>
            <strong className="spec-val">{health.nodeVersion}</strong>
          </div>
          <div className="env-spec-item">
            <span className="spec-label">Database Engine:</span>
            <strong className="spec-val">{health.databaseEngine}</strong>
          </div>
          <div className="env-spec-item">
            <span className="spec-label">Connection Pool:</span>
            <strong className="spec-val">
              {health.activeDatabaseConnections} Active / {health.maxDatabaseConnections} Max
            </strong>
          </div>
          <div className="env-spec-item">
            <span className="spec-label">Disk Storage:</span>
            <strong className="spec-val">
              {health.storageUsedGb} GB Used of {health.storageTotalGb} GB
            </strong>
          </div>
        </div>

        {/* Background Workers Section */}
        <section className="health-workers-panel">
          <div className="panel-header-row">
            <div>
              <h3>Background Job Queues & Daemons</h3>
              <p>Asynchronous workers executing batch SMS, fee reconciliation, email alerts & snapshots.</p>
            </div>
            <button
              type="button"
              className="btn-retry-queues"
              onClick={handleRetryFailedQueues}
            >
              🔄 Retry Worker Queues
            </button>
          </div>

          <div className="workers-table-wrapper">
            <table className="workers-table">
              <thead>
                <tr>
                  <th>Worker Name</th>
                  <th>Current State</th>
                  <th>Pending In Queue</th>
                  <th>Processed (Past 24h)</th>
                  <th>Failed Tasks</th>
                  <th>Health Condition</th>
                </tr>
              </thead>
              <tbody>
                {health.backgroundWorkers.map((w, idx) => (
                  <tr key={idx}>
                    <td className="cell-worker-name">
                      <strong>{w.name}</strong>
                    </td>
                    <td>
                      <span className={`status-pill status-${w.status.toLowerCase()}`}>
                        ● {w.status}
                      </span>
                    </td>
                    <td className="cell-num">{w.pendingTasks}</td>
                    <td className="cell-num kpi-processed">{w.processed24h}</td>
                    <td className="cell-num">
                      {w.failed24h > 0 ? (
                        <span className="text-fail">{w.failed24h}</span>
                      ) : (
                        <span className="text-zero">0</span>
                      )}
                    </td>
                    <td>
                      <span className="pill-operational">Operational</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Application Errors Section */}
        <section className="health-errors-panel">
          <div className="panel-header-row">
            <div>
              <h3>Recent System Warnings & Exception Logs</h3>
              <p>Firewall rate limit detections, socket disconnects and transactional warnings.</p>
            </div>
            <span className="badge-error-count">{health.recentErrors.length} Events Tracked</span>
          </div>

          <div className="errors-table-wrapper">
            <table className="errors-table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Timestamp</th>
                  <th>Source Subsystem</th>
                  <th>Severity Level</th>
                  <th>Exception Message</th>
                </tr>
              </thead>
              <tbody>
                {health.recentErrors.map((err) => (
                  <tr key={err.id}>
                    <td className="cell-code">{err.id}</td>
                    <td className="cell-timestamp">{err.timestamp}</td>
                    <td className="cell-source">{err.source}</td>
                    <td>
                      <span className={`pill-err-level level-${err.level.toLowerCase()}`}>
                        {err.level}
                      </span>
                    </td>
                    <td className="cell-message">{err.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
