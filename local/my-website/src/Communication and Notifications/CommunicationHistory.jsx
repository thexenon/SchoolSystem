import React, { useState, useEffect } from "react";
import CommunicationNav from "./CommunicationNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { getStoredCommHistory } from "./communicationData";
import { apiGetCommunicationHistory } from "../api/apiClient";
import "./CommunicationHistory.css";

const CHANNELS = ["All Channels", "In-App", "Email", "SMS", "Announcement"];

export default function CommunicationHistory() {
  const [history, setHistory] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState("All Channels");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    const list = getStoredCommHistory();
    setHistory(list);
  }, []);

  const handlePrintAudit = () => {
    window.print();
  };

  const filtered = history.filter((item) => {
    const matchChannel =
      selectedChannel === "All Channels" ||
      item.channel.toLowerCase().includes(selectedChannel.toLowerCase());
    const matchSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sender.toLowerCase().includes(searchTerm.toLowerCase());
    return matchChannel && matchSearch;
  });

  // Calculate audit aggregates
  const totalCostCedi = history
    .reduce((acc, curr) => {
      const num = parseFloat((curr.cost || "GH₵0.00").replace("GH₵", "")) || 0;
      return acc + num;
    }, 0)
    .toFixed(2);

  return (
    <div className="comm-page-container">
      <SpinningWordsBackground />
      <CommunicationNav
        title="Communication Delivery History & Audit"
        subtitle="Comprehensive delivery audit logs across SMS, Email, In-App messages, and Campus Announcements"
      />

      <main className="history-main-content">
        {/* KPI Audit Strip */}
        <section className="history-kpi-card no-print">
          <div className="kpi-item">
            <span className="kpi-label">Logged Dispatches</span>
            <h3 className="kpi-val text-cyan">{history.length}</h3>
            <span className="kpi-sub">Total Recorded</span>
          </div>

          <div className="kpi-item">
            <span className="kpi-label">Successful Deliveries</span>
            <h3 className="kpi-val text-emerald">
              {history.filter((h) => h.status === "Delivered" || h.status === "Published").length}
            </h3>
            <span className="kpi-sub">99.1% Compliance</span>
          </div>

          <div className="kpi-item">
            <span className="kpi-label">Total Telecom Cost</span>
            <h3 className="kpi-val text-emerald">GH₵{totalCostCedi}</h3>
            <span className="kpi-sub">Gateway Dispatches</span>
          </div>

          <div className="kpi-actions">
            <button type="button" className="btn-print-audit" onClick={handlePrintAudit}>
              🖨️ Print Audit Ledger
            </button>
          </div>
        </section>

        {/* Filters Card */}
        <section className="history-filters-card no-print">
          <div className="history-search-input-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search history by recipient, subject, or sender..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="channel-filter-pills">
            {CHANNELS.map((ch) => (
              <button
                key={ch}
                type="button"
                className={`ch-pill-btn ${selectedChannel === ch ? "active" : ""}`}
                onClick={() => setSelectedChannel(ch)}
              >
                {ch}
              </button>
            ))}
          </div>
        </section>

        {/* Printable Official Header */}
        <div className="print-official-header print-only">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <h3>OFFICIAL COMMUNICATION & DISPATCH AUDIT LOG</h3>
          <p>Generated on: {new Date().toLocaleString()} • Accra, Ghana</p>
        </div>

        {/* History Table */}
        <section className="history-table-card">
          <div className="table-responsive">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Channel</th>
                  <th>Recipient / Audience</th>
                  <th>Topic / Message Title</th>
                  <th>Sender / Authority</th>
                  <th>Cost (GH₵)</th>
                  <th>Status</th>
                  <th className="no-print">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td className="log-time-cell">{log.timestamp}</td>
                    <td>
                      <span className={`channel-badge ch-${log.channel.toLowerCase().replace(/[^a-z]/g, "")}`}>
                        {log.channel}
                      </span>
                    </td>
                    <td>
                      <div className="recipient-cell">
                        <strong>{log.recipient}</strong>
                        <span>{log.type}</span>
                      </div>
                    </td>
                    <td className="title-cell">{log.title}</td>
                    <td className="sender-cell">{log.sender}</td>
                    <td className="cost-cell">{log.cost || "GH₵0.00"}</td>
                    <td>
                      <span className={`status-badge status-${log.status.toLowerCase()}`}>
                        ✓ {log.status}
                      </span>
                    </td>
                    <td className="no-print">
                      <button
                        type="button"
                        className="btn-view-log-details"
                        onClick={() => setSelectedLog(log)}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Log Details Modal */}
      {selectedLog && (
        <div className="comm-modal-overlay" onClick={() => setSelectedLog(null)}>
          <div className="comm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h2>📜 Communication Dispatch Audit Record</h2>
              <button
                type="button"
                className="comm-modal-close"
                onClick={() => setSelectedLog(null)}
              >
                ✕
              </button>
            </div>

            <div className="log-audit-details">
              <div className="audit-detail-row">
                <span className="detail-label">Record Identifier:</span>
                <span className="detail-val">{selectedLog.id}</span>
              </div>
              <div className="audit-detail-row">
                <span className="detail-label">Dispatched Timestamp:</span>
                <span className="detail-val">{selectedLog.timestamp}</span>
              </div>
              <div className="audit-detail-row">
                <span className="detail-label">Delivery Channel:</span>
                <span className="detail-val">{selectedLog.channel}</span>
              </div>
              <div className="audit-detail-row">
                <span className="detail-label">Recipient:</span>
                <span className="detail-val">{selectedLog.recipient}</span>
              </div>
              <div className="audit-detail-row">
                <span className="detail-label">Subject / Title:</span>
                <span className="detail-val">{selectedLog.title}</span>
              </div>
              <div className="audit-detail-row">
                <span className="detail-label">Sender Authority:</span>
                <span className="detail-val">{selectedLog.sender}</span>
              </div>
              <div className="audit-detail-row">
                <span className="detail-label">Telecom Cost:</span>
                <span className="detail-val text-cyan">{selectedLog.cost}</span>
              </div>
              <div className="audit-detail-row">
                <span className="detail-label">Delivery Status:</span>
                <span className="detail-val text-emerald">{selectedLog.status}</span>
              </div>
            </div>

            <div className="comm-modal-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setSelectedLog(null)}
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
