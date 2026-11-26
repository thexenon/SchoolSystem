import React, { useState, useEffect } from "react";
import CommunicationNav from "./CommunicationNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import {
  getStoredSmsLogs,
  saveSmsLogs,
  SMS_GATEWAY_METRICS,
  getStoredCommHistory,
  saveCommHistory,
} from "./communicationData";
import { apiSendSMS } from "../api/apiClient";
import "./SMSNotifications.css";

const QUICK_RECIPIENT_GROUPS = [
  { label: "Grade 10 Parents (67 Mobile Numbers)", count: 67 },
  { label: "Grade 11 Parents (62 Mobile Numbers)", count: 62 },
  { label: "Grade 12 Parents (58 Mobile Numbers)", count: 58 },
  { label: "All Boarding Students Guardians (145)", count: 145 },
  { label: "Full School Parent Body (480 Mobile Numbers)", count: 480 },
  { label: "All Teachers & Staff (54 Mobile Numbers)", count: 54 },
  { label: "Single Recipient (Custom Number)", count: 1 },
];

export default function SMSNotifications() {
  const [smsLogs, setSmsLogs] = useState([]);
  const [gatewayMetrics, setGatewayMetrics] = useState(SMS_GATEWAY_METRICS);
  const [searchTerm, setSearchTerm] = useState("");
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  const [form, setForm] = useState({
    recipientGroup: QUICK_RECIPIENT_GROUPS[0].label,
    customNumber: "",
    recipientName: "",
    messageText: "ST. MARY ALERT: Reminder - Mid-term revision reports are now viewable in the parent portal. Classes resume on Monday at 07:30 AM.",
  });

  const [topUpAmount, setTopUpAmount] = useState(100);
  const [momoNumber, setMomoNumber] = useState("+233 24 551 2290");

  useEffect(() => {
    setSmsLogs(getStoredSmsLogs());
  }, []);

  const selectedCount =
    form.recipientGroup === "Single Recipient (Custom Number)"
      ? 1
      : QUICK_RECIPIENT_GROUPS.find((g) => g.label === form.recipientGroup)?.count || 1;

  const charLength = form.messageText.length;
  const smsUnits = Math.ceil((charLength || 1) / 160);
  const totalCostCedi = (selectedCount * smsUnits * gatewayMetrics.ratePerSmsCedi).toFixed(2);

  const handleSendSMS = async (e) => {
    e.preventDefault();
    if (!form.messageText.trim()) {
      alert("Please enter message text to send.");
      return;
    }

    if (gatewayMetrics.accountBalanceCedi < parseFloat(totalCostCedi)) {
      alert("Insufficient SMS credits balance. Please top up your account balance.");
      return;
    }

    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 19);
    const newLog = {
      id: `SMS-2026-${Date.now().toString().slice(-4)}`,
      recipientPhone:
        form.recipientGroup === "Single Recipient (Custom Number)"
          ? form.customNumber || "+233 24 000 0000"
          : form.recipientGroup,
      recipientName: form.recipientName || "School Stakeholder Group",
      studentName: "SMS Campaign Recipient",
      messageText: form.messageText,
      characterCount: charLength,
      smsUnits: smsUnits,
      costCedi: parseFloat(totalCostCedi),
      costFormatted: `GH₵${totalCostCedi}`,
      gateway: "MTN Ghana / Hubtel Gateway",
      status: "Delivered",
      sentAt: nowStr,
    };

    // Deduct balance
    const updatedBalance = gatewayMetrics.accountBalanceCedi - parseFloat(totalCostCedi);
    const updatedMetrics = {
      ...gatewayMetrics,
      accountBalanceCedi: updatedBalance,
      balanceFormatted: `GH₵${updatedBalance.toFixed(2)}`,
      smsRemaining: Math.floor(updatedBalance / gatewayMetrics.ratePerSmsCedi),
      messagesSentToday: gatewayMetrics.messagesSentToday + selectedCount,
    };
    setGatewayMetrics(updatedMetrics);

    // Save SMS logs
    const updatedLogs = [newLog, ...smsLogs];
    saveSmsLogs(updatedLogs);
    setSmsLogs(updatedLogs);

    // Save history
    saveCommHistory([
      {
        id: `LOG-2026-${Date.now().toString().slice(-4)}`,
        timestamp: nowStr,
        channel: "SMS",
        recipient: newLog.recipientPhone,
        type: "SMS Broadcast",
        title: form.messageText.slice(0, 45) + "...",
        sender: "SMS Gateway",
        status: "Delivered",
        cost: `GH₵${totalCostCedi}`,
      },
      ...getStoredCommHistory(),
    ]);

    // Backend sync
    try {
      if (typeof apiSendSMS === "function") {
        await apiSendSMS(newLog);
      }
    } catch (err) {
      console.warn("Backend unavailable, SMS logged locally:", err);
    }

    setFeedback(
      `✓ SMS Broadcast dispatched to ${selectedCount} recipients via Hubtel Gateway! Debited GH₵${totalCostCedi}.`
    );
    setTimeout(() => setFeedback(""), 5000);
  };

  const handleTopUpSubmit = (e) => {
    e.preventDefault();
    const newBal = gatewayMetrics.accountBalanceCedi + Number(topUpAmount);
    const updated = {
      ...gatewayMetrics,
      accountBalanceCedi: newBal,
      balanceFormatted: `GH₵${newBal.toFixed(2)}`,
      smsRemaining: Math.floor(newBal / gatewayMetrics.ratePerSmsCedi),
    };
    setGatewayMetrics(updated);
    setIsTopUpOpen(false);
    setFeedback(`✓ SMS Wallet credited with GH₵${topUpAmount}.00 via MTN Mobile Money!`);
    setTimeout(() => setFeedback(""), 4500);
  };

  const filteredLogs = smsLogs.filter((log) => {
    return (
      log.recipientPhone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.recipientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.messageText.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="comm-page-container">
      <SpinningWordsBackground />
      <CommunicationNav
        title="SMS Notifications & Broadcast Alerts"
        subtitle="Dispatch instant SMS alerts to parents, faculty, and guardians via Ghana telecom networks"
      />

      <main className="sms-main-content">
        {feedback && <div className="comm-banner-alert">{feedback}</div>}

        {/* SMS Gateway Metrics Card */}
        <section className="sms-metrics-card">
          <div className="sms-metric-item">
            <span className="metric-tag">Wallet Balance</span>
            <h3 className="metric-figure text-cyan">{gatewayMetrics.balanceFormatted}</h3>
            <span className="metric-note">~{gatewayMetrics.smsRemaining} SMS Credits</span>
          </div>

          <div className="sms-metric-item">
            <span className="metric-tag">Standard SMS Rate</span>
            <h3 className="metric-figure">{gatewayMetrics.rateFormatted}</h3>
            <span className="metric-note">160 Characters = 1 Unit</span>
          </div>

          <div className="sms-metric-item">
            <span className="metric-tag">Telecom Gateway</span>
            <h3 className="metric-figure text-emerald">Operational</h3>
            <span className="metric-note">MTN • Telecel • AT Ghana</span>
          </div>

          <div className="sms-metric-item">
            <span className="metric-tag">Monthly Volume</span>
            <h3 className="metric-figure">{gatewayMetrics.messagesSentThisMonth}</h3>
            <span className="metric-note">99.4% Delivery Success</span>
          </div>

          <div className="sms-topup-action">
            <button
              type="button"
              className="btn-topup-wallet"
              onClick={() => setIsTopUpOpen(true)}
            >
              💳 Top-Up SMS Credits
            </button>
          </div>
        </section>

        {/* Main Grid: Broadcast Composer & Live Logs */}
        <div className="sms-layout-grid">
          {/* SMS Broadcast Composer */}
          <section className="sms-composer-card">
            <div className="composer-header">
              <h2>📱 Dispatch SMS Alert</h2>
              <span className="sender-id-badge">Sender ID: ST. MARY</span>
            </div>

            <form onSubmit={handleSendSMS} className="sms-form">
              <div className="form-group">
                <label>Target Audience / Recipients *</label>
                <select
                  value={form.recipientGroup}
                  onChange={(e) => setForm({ ...form, recipientGroup: e.target.value })}
                  className="sms-input"
                >
                  {QUICK_RECIPIENT_GROUPS.map((grp) => (
                    <option key={grp.label} value={grp.label}>
                      {grp.label}
                    </option>
                  ))}
                </select>
              </div>

              {form.recipientGroup === "Single Recipient (Custom Number)" && (
                <div className="form-row-2">
                  <div className="form-group">
                    <label>Mobile Number (Ghana E.164) *</label>
                    <input
                      type="text"
                      required
                      placeholder="+233 24 551 2290"
                      value={form.customNumber}
                      onChange={(e) => setForm({ ...form, customNumber: e.target.value })}
                      className="sms-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>Recipient Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Nana Osei Prempeh"
                      value={form.recipientName}
                      onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                      className="sms-input"
                    />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>SMS Message Text (160 Chars / Unit) *</label>
                <textarea
                  required
                  rows={5}
                  value={form.messageText}
                  onChange={(e) => setForm({ ...form, messageText: e.target.value })}
                  className="sms-textarea"
                />
                <div className="sms-char-counter">
                  <span>Characters: {charLength}</span>
                  <span>Units: {smsUnits} SMS</span>
                  <span>Estimated Total: <strong>GH₵{totalCostCedi}</strong></span>
                </div>
              </div>

              <div className="sms-actions-strip">
                <button type="submit" className="btn-send-sms">
                  🚀 Dispatch SMS Broadcast ({selectedCount} Messages)
                </button>
              </div>
            </form>
          </section>

          {/* SMS Logs Table */}
          <section className="sms-logs-card">
            <div className="logs-header">
              <h3>Gateway Dispatch History</h3>
              <div className="logs-search">
                <input
                  type="text"
                  placeholder="Search SMS logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="table-responsive">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Message Text</th>
                    <th>Cost</th>
                    <th>Status</th>
                    <th>Sent At</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <div className="phone-cell">
                          <strong>{log.recipientPhone}</strong>
                          <span>{log.recipientName}</span>
                        </div>
                      </td>
                      <td className="sms-text-cell">{log.messageText}</td>
                      <td className="cost-cell">{log.costFormatted}</td>
                      <td>
                        <span className="sms-status-tag">✓ {log.status}</span>
                      </td>
                      <td className="time-cell">{log.sentAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      {/* Top-Up Credits Modal */}
      {isTopUpOpen && (
        <div className="comm-modal-overlay" onClick={() => setIsTopUpOpen(false)}>
          <div className="comm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h2>💳 Top-Up SMS Credit Wallet</h2>
              <button
                type="button"
                className="comm-modal-close"
                onClick={() => setIsTopUpOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleTopUpSubmit} className="comm-modal-form">
              <div className="form-group">
                <label>Select Top-Up Package (Ghanaian Cedi GH₵)</label>
                <div className="topup-packages">
                  {[50, 100, 250, 500].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className={`topup-pkg-btn ${topUpAmount === amt ? "active" : ""}`}
                      onClick={() => setTopUpAmount(amt)}
                    >
                      GH₵{amt}.00
                      <small>~{Math.floor(amt / 0.08)} SMS</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Payment Method</label>
                <select className="compose-input">
                  <option>MTN Mobile Money (*170#)</option>
                  <option>Telecel Cash (*110#)</option>
                  <option>Bank Debit Card (Visa / Mastercard)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Mobile Money Wallet Number</label>
                <input
                  type="text"
                  required
                  value={momoNumber}
                  onChange={(e) => setMomoNumber(e.target.value)}
                />
              </div>

              <div className="comm-modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsTopUpOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Pay GH₵{topUpAmount}.00 Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
