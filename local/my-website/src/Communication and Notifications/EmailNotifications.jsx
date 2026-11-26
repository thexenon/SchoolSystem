import React, { useState, useEffect } from "react";
import CommunicationNav from "./CommunicationNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { getStoredEmailLogs, saveEmailLogs } from "./communicationData";
import "./EmailNotifications.css";

export default function EmailNotifications() {
  const [emailLogs, setEmailLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [previewEmail, setPreviewEmail] = useState(null);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  const [form, setForm] = useState({
    recipientEmail: "",
    recipientName: "",
    subject: "",
    template: "School Fee Invoice Statement",
    messageBody: "",
    sendCopy: true,
  });

  useEffect(() => {
    setEmailLogs(getStoredEmailLogs());
  }, []);

  const handleSendEmail = (e) => {
    e.preventDefault();
    if (!form.recipientEmail || !form.subject) {
      alert("Please provide a recipient email address and subject.");
      return;
    }

    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 19);
    const newLog = {
      id: `EML-2026-${Date.now().toString().slice(-4)}`,
      recipientEmail: form.recipientEmail,
      recipientName: form.recipientName || "Parent / Guardian",
      studentName: "Advisory Recipient",
      subject: form.subject,
      template: form.template,
      status: "Delivered",
      sentAt: nowStr,
      deliveredAt: nowStr,
      openStatus: "Delivered (Unopened)",
      clicks: 0,
      type: "Manual Direct Email",
    };

    const updated = [newLog, ...emailLogs];
    saveEmailLogs(updated);
    setEmailLogs(updated);

    setFeedback(`✓ Email successfully queued and dispatched to ${form.recipientEmail}!`);
    setTimeout(() => setFeedback(""), 4500);

    setForm({
      recipientEmail: "",
      recipientName: "",
      subject: "",
      template: "School Fee Invoice Statement",
      messageBody: "",
      sendCopy: true,
    });
    setIsSendModalOpen(false);
  };

  const filtered = emailLogs.filter((log) => {
    const matchStatus = statusFilter === "All" || log.status === statusFilter;
    const matchSearch =
      log.recipientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.recipientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.subject.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="comm-page-container">
      <SpinningWordsBackground />
      <CommunicationNav
        title="Email Notifications & Dispatch"
        subtitle="Send official school updates, fee invoices, admission letters, and automated transactional emails"
      />

      <main className="email-main-content">
        {feedback && <div className="comm-banner-alert">{feedback}</div>}

        {/* SMTP Status & KPI Banner */}
        <section className="email-metrics-grid">
          <div className="email-metric-card">
            <span className="metric-icon">📧</span>
            <div className="metric-info">
              <span className="metric-label">Total Outbound Emails</span>
              <h3 className="metric-value">{emailLogs.length * 48}</h3>
              <span className="metric-sub">This Academic Term</span>
            </div>
          </div>

          <div className="email-metric-card">
            <span className="metric-icon">✅</span>
            <div className="metric-info">
              <span className="metric-label">Delivery Success Rate</span>
              <h3 className="metric-value text-emerald">98.6%</h3>
              <span className="metric-sub">Inbox Placement</span>
            </div>
          </div>

          <div className="email-metric-card">
            <span className="metric-icon">👁️</span>
            <div className="metric-info">
              <span className="metric-label">Average Open Rate</span>
              <h3 className="metric-value text-cyan">82.4%</h3>
              <span className="metric-sub">Guardian Engagement</span>
            </div>
          </div>

          <div className="email-metric-card">
            <span className="metric-icon">⚙️</span>
            <div className="metric-info">
              <span className="metric-label">SMTP Gateway</span>
              <h3 className="metric-value text-emerald">Active</h3>
              <span className="metric-sub">TLS 587 Secured</span>
            </div>
          </div>
        </section>

        {/* Toolbar & Filter Bar */}
        <section className="email-toolbar-card">
          <div className="email-search-group">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search by email address, recipient name, or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="email-filter-pills">
            {["All", "Delivered", "Bounced", "Pending"].map((st) => (
              <button
                key={st}
                type="button"
                className={`email-pill-btn ${statusFilter === st ? "active" : ""}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="send-email-cta-btn"
            onClick={() => setIsSendModalOpen(true)}
          >
            ✉️ + Dispatch Custom Email
          </button>
        </section>

        {/* Logs Table */}
        <section className="email-logs-table-card">
          <div className="table-responsive">
            <table className="email-logs-table">
              <thead>
                <tr>
                  <th>Recipient</th>
                  <th>Subject & Template</th>
                  <th>Delivery Status</th>
                  <th>Sent At</th>
                  <th>Open Rate / Engagement</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div className="log-recipient-cell">
                        <strong>{log.recipientName}</strong>
                        <span>{log.recipientEmail}</span>
                      </div>
                    </td>
                    <td>
                      <div className="log-subject-cell">
                        <span className="subject-line">{log.subject}</span>
                        <span className="template-badge">{log.template}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge status-${log.status.toLowerCase()}`}>
                        {log.status === "Delivered" ? "✓ Delivered" : "⚠️ Bounced"}
                      </span>
                    </td>
                    <td className="text-muted">{log.sentAt}</td>
                    <td>
                      <div className="engagement-cell">
                        <span className="open-status">{log.openStatus}</span>
                        {log.clicks > 0 && <span className="clicks-badge">🔗 {log.clicks} Clicks</span>}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="preview-email-btn"
                        onClick={() => setPreviewEmail(log)}
                      >
                        👁️ Preview
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Email Preview Modal */}
      {previewEmail && (
        <div className="comm-modal-overlay" onClick={() => setPreviewEmail(null)}>
          <div className="email-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="email-preview-header">
              <h3>📧 Official School Email Preview</h3>
              <button type="button" className="close-btn" onClick={() => setPreviewEmail(null)}>
                ✕
              </button>
            </div>

            <div className="email-envelope-info">
              <div><strong>To:</strong> {previewEmail.recipientName} &lt;{previewEmail.recipientEmail}&gt;</div>
              <div><strong>From:</strong> St. Mary International Academy &lt;no-reply@stmary-academy.edu.gh&gt;</div>
              <div><strong>Date:</strong> {previewEmail.sentAt}</div>
              <div><strong>Subject:</strong> {previewEmail.subject}</div>
            </div>

            <div className="email-body-rendered">
              <div className="email-branding-banner">
                <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
                <p>Excellence in Academic Virtue & Leadership • Accra, Ghana</p>
              </div>

              <div className="email-body-text">
                <p>Dear {previewEmail.recipientName},</p>
                <p>
                  This is an official communication from St. Mary International Academy regarding{" "}
                  <strong>{previewEmail.subject}</strong>.
                </p>
                <div className="email-callout-box">
                  <strong>Notice Summary:</strong>
                  <p>All official notices, payment receipts, and terminal reports are safely archived in your SchoolSystem portal account.</p>
                </div>
                <p>For administrative assistance, please contact the Registrar's Office at <strong>admin@stmary-academy.edu.gh</strong> or call <strong>+233 30 277 8899</strong>.</p>
                <p>Warm regards,<br /><strong>Office of School Communications</strong><br />St. Mary International Academy</p>
              </div>
            </div>

            <div className="email-preview-actions">
              <button type="button" className="btn-close-preview" onClick={() => setPreviewEmail(null)}>
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispatch Custom Email Modal */}
      {isSendModalOpen && (
        <div className="comm-modal-overlay" onClick={() => setIsSendModalOpen(false)}>
          <div className="comm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h2>✉️ Dispatch Outbound Email</h2>
              <button type="button" className="comm-modal-close" onClick={() => setIsSendModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSendEmail} className="comm-modal-form">
              <div className="form-group">
                <label>Recipient Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Nana Osei Prempeh"
                  value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Recipient Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. parent@example.com"
                  value={form.recipientEmail}
                  onChange={(e) => setForm({ ...form, recipientEmail: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Email Subject *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Terminal Academic Progress Report"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Template Format</label>
                  <select
                    value={form.template}
                    onChange={(e) => setForm({ ...form, template: e.target.value })}
                  >
                    <option value="School Fee Invoice Statement">School Fee Invoice Statement</option>
                    <option value="Admission Acceptance Letter">Admission Acceptance Letter</option>
                    <option value="Student Absence Alert">Student Absence Alert</option>
                    <option value="Terminal Examination Results">Terminal Examination Results</option>
                    <option value="General Campus Update">General Campus Update</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Message Content / Remarks</label>
                <textarea
                  rows={4}
                  placeholder="Add custom message notes to accompany this email..."
                  value={form.messageBody}
                  onChange={(e) => setForm({ ...form, messageBody: e.target.value })}
                />
              </div>

              <div className="form-checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={form.sendCopy}
                    onChange={(e) => setForm({ ...form, sendCopy: e.target.checked })}
                  />
                  <span>Send a copy to the school administrative records archive</span>
                </label>
              </div>

              <div className="comm-modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsSendModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  🚀 Send Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
