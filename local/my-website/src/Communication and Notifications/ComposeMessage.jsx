import React, { useState, useEffect } from "react";
import CommunicationNav from "./CommunicationNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import {
  getStoredMessages,
  saveMessages,
  getStoredTemplates,
  getStoredCommHistory,
  saveCommHistory,
} from "./communicationData";
import { apiSendMessage } from "../api/apiClient";
import "./ComposeMessage.css";

const RECIPIENT_GROUPS = [
  { label: "Grade 10-A Science (35 Students)", type: "Class Group", count: 35 },
  { label: "Grade 10-B Business (32 Students)", type: "Class Group", count: 32 },
  { label: "Grade 11-A Science (38 Students)", type: "Class Group", count: 38 },
  { label: "Grade 12-A Senior Science (30 Students)", type: "Class Group", count: 30 },
  { label: "All School Parents & Guardians (480)", type: "Role Group", count: 480 },
  { label: "All Teaching Faculty (42 Teachers)", type: "Role Group", count: 42 },
  { label: "Board of Governors & School Executives (12)", type: "Role Group", count: 12 },
  { label: "Individual Parent: Nana Osei Prempeh", type: "Individual Parent", count: 1 },
  { label: "Individual Parent: Dr. Kwadwo Frimpong", type: "Individual Parent", count: 1 },
  { label: "Individual Student: Abena Mansa Prempeh", type: "Individual Student", count: 1 },
  { label: "Individual Student: Kofi Boateng Frimpong", type: "Individual Student", count: 1 },
];

export default function ComposeMessage() {
  const [messages, setMessages] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [feedback, setFeedback] = useState("");

  const [form, setForm] = useState({
    recipient: RECIPIENT_GROUPS[0].label,
    subject: "",
    body: "",
    priority: "Normal",
    channels: { inApp: true, email: true, sms: false },
    attachmentName: "",
  });

  useEffect(() => {
    setMessages(getStoredMessages());
    setTemplates(getStoredTemplates());
  }, []);

  const handleChannelToggle = (ch) => {
    setForm((prev) => ({
      ...prev,
      channels: { ...prev.channels, [ch]: !prev.channels[ch] },
    }));
  };

  const applyTemplate = (templateId) => {
    const found = templates.find((t) => t.id === templateId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        subject: found.subject,
        body: found.body,
      }));
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.body.trim()) {
      alert("Please enter both a message subject and body.");
      return;
    }

    const selectedGroup = RECIPIENT_GROUPS.find((g) => g.label === form.recipient);
    const activeChannels = [];
    if (form.channels.inApp) activeChannels.push("In-App");
    if (form.channels.email) activeChannels.push("Email");
    if (form.channels.sms) activeChannels.push("SMS");

    if (activeChannels.length === 0) {
      alert("Please select at least one delivery channel (In-App, Email, or SMS).");
      return;
    }

    const newMsg = {
      id: `MSG-2026-${String(messages.length + 101)}`,
      senderId: "USR-ADM-001",
      senderName: "School Administration (Principal's Desk)",
      senderRole: "Administrator",
      recipientType: selectedGroup ? selectedGroup.type : "General",
      recipientName: form.recipient,
      recipientCount: selectedGroup ? selectedGroup.count : 1,
      subject: form.subject,
      body: form.body,
      priority: form.priority,
      channels: activeChannels,
      sentAt: new Date().toISOString().replace("T", " ").slice(0, 16),
      status: "Sent",
    };

    // Update messages store
    const updatedMsgs = [newMsg, ...messages];
    saveMessages(updatedMsgs);
    setMessages(updatedMsgs);

    // Update communication history
    const historyItem = {
      id: `LOG-2026-${Date.now().toString().slice(-4)}`,
      timestamp: newMsg.sentAt,
      channel: activeChannels.join(" & "),
      recipient: form.recipient,
      type: "Direct School Communication",
      title: form.subject,
      sender: "School Administration",
      status: "Delivered",
      cost: form.channels.sms ? `GH₵${(selectedGroup.count * 0.08).toFixed(2)}` : "GH₵0.00",
    };
    saveCommHistory([historyItem, ...getStoredCommHistory()]);

    // Send to PostgreSQL backend if online
    try {
      if (typeof apiSendMessage === "function") {
        await apiSendMessage(newMsg);
      }
    } catch (err) {
      console.warn("Backend unavailable, message dispatched locally:", err);
    }

    setFeedback(`✓ Message dispatched to ${form.recipient} via ${activeChannels.join(", ")}!`);
    setTimeout(() => setFeedback(""), 5000);

    // Reset form
    setForm({
      recipient: RECIPIENT_GROUPS[0].label,
      subject: "",
      body: "",
      priority: "Normal",
      channels: { inApp: true, email: true, sms: false },
      attachmentName: "",
    });
  };

  const selectedCount =
    RECIPIENT_GROUPS.find((g) => g.label === form.recipient)?.count || 1;

  return (
    <div className="comm-page-container">
      <SpinningWordsBackground />
      <CommunicationNav
        title="Compose & Dispatch Message"
        subtitle="Send targeted official communication to permitted users, cohorts, and parent groups"
      />

      <main className="compose-main-content">
        {feedback && <div className="comm-banner-alert">{feedback}</div>}

        <div className="compose-layout-grid">
          {/* Main Compose Form */}
          <section className="compose-form-card">
            <div className="compose-card-header">
              <h2>✉️ New Outbound Communication</h2>
              <div className="template-picker-group">
                <span>Load Template:</span>
                <select
                  onChange={(e) => applyTemplate(e.target.value)}
                  defaultValue=""
                  className="template-select"
                >
                  <option value="" disabled>
                    -- Select Format --
                  </option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <form onSubmit={handleSend} className="compose-form">
              <div className="form-group">
                <label>Recipients & Target Cohort *</label>
                <select
                  value={form.recipient}
                  onChange={(e) => setForm({ ...form, recipient: e.target.value })}
                  className="compose-input"
                >
                  {RECIPIENT_GROUPS.map((grp) => (
                    <option key={grp.label} value={grp.label}>
                      {grp.label}
                    </option>
                  ))}
                </select>
                <span className="form-help-text">
                  Estimated Recipients: <strong>{selectedCount} users</strong>
                </span>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Subject / Topic *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Urgent Update Regarding Afternoon Lab Practical"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="compose-input"
                  />
                </div>

                <div className="form-group">
                  <label>Priority Level</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="compose-input"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent / Alert</option>
                  </select>
                </div>
              </div>

              <div className="channels-selection-box">
                <label className="section-label">Delivery Channels *</label>
                <div className="channel-checkboxes">
                  <label className={`channel-pill ${form.channels.inApp ? "selected" : ""}`}>
                    <input
                      type="checkbox"
                      checked={form.channels.inApp}
                      onChange={() => handleChannelToggle("inApp")}
                    />
                    <span>📲 In-App Portal Notification</span>
                  </label>

                  <label className={`channel-pill ${form.channels.email ? "selected" : ""}`}>
                    <input
                      type="checkbox"
                      checked={form.channels.email}
                      onChange={() => handleChannelToggle("email")}
                    />
                    <span>📧 Registered Email Dispatch</span>
                  </label>

                  <label className={`channel-pill ${form.channels.sms ? "selected" : ""}`}>
                    <input
                      type="checkbox"
                      checked={form.channels.sms}
                      onChange={() => handleChannelToggle("sms")}
                    />
                    <span>📱 SMS Text Message (Hubtel Gateway)</span>
                  </label>
                </div>
                {form.channels.sms && (
                  <p className="sms-cost-warning">
                    ⚠️ SMS Gateway dispatch will debit ~GH₵{(selectedCount * 0.08).toFixed(2)} from your school SMS credit balance.
                  </p>
                )}
              </div>

              <div className="form-group">
                <label>Message Content *</label>
                <textarea
                  required
                  rows={7}
                  placeholder="Draft your message. Placeholders like {{student_name}} will be dynamically populated upon dispatch."
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  className="compose-textarea"
                />
                <div className="textarea-footer">
                  <span>Characters: {form.body.length}</span>
                  {form.channels.sms && (
                    <span>Estimated SMS Segments: {Math.ceil((form.body.length || 1) / 160)}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>Attach Official Document (PDF / DOCX / Image)</label>
                <div className="file-uploader-box">
                  <input
                    type="file"
                    id="msg-file-upload"
                    className="hidden-file-input"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setForm({ ...form, attachmentName: e.target.files[0].name });
                      }
                    }}
                  />
                  <label htmlFor="msg-file-upload" className="file-uploader-label">
                    📎 {form.attachmentName || "Click to browse attachment..."}
                  </label>
                </div>
              </div>

              <div className="compose-actions-bar">
                <button
                  type="button"
                  className="btn-clear"
                  onClick={() =>
                    setForm({
                      recipient: RECIPIENT_GROUPS[0].label,
                      subject: "",
                      body: "",
                      priority: "Normal",
                      channels: { inApp: true, email: true, sms: false },
                      attachmentName: "",
                    })
                  }
                >
                  Clear Form
                </button>
                <button type="submit" className="btn-dispatch">
                  🚀 Send Message Now
                </button>
              </div>
            </form>
          </section>

          {/* Right Sidebar: Recent Dispatched Messages */}
          <aside className="recent-messages-sidebar">
            <div className="sidebar-card-header">
              <h3>Recent Outbound Log</h3>
              <span className="badge-count">{messages.length}</span>
            </div>

            <div className="recent-messages-list">
              {messages.slice(0, 5).map((msg) => (
                <div key={msg.id} className="recent-msg-item">
                  <div className="recent-msg-top">
                    <span className="recent-recipient">{msg.recipientName}</span>
                    <span className="recent-time">{msg.sentAt}</span>
                  </div>
                  <h4 className="recent-subject">{msg.subject}</h4>
                  <p className="recent-snippet">{msg.body}</p>
                  <div className="recent-channels">
                    {msg.channels.map((ch) => (
                      <span key={ch} className="channel-tag">
                        {ch}
                      </span>
                    ))}
                    <span className="recent-status status-sent">✓ {msg.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
