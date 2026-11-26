import React, { useState, useEffect } from "react";
import CommunicationNav from "./CommunicationNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { getStoredTemplates, saveTemplates } from "./communicationData";
import { apiGetCommunicationTemplates } from "../api/apiClient";
import "./NotificationTemplates.css";

const AVAILABLE_TAGS = [
  "{{student_name}}",
  "{{guardian_name}}",
  "{{term}}",
  "{{amount_due}}",
  "{{due_date}}",
  "{{attendance_date}}",
  "{{grade_level}}",
  "{{stream}}",
  "{{gpa}}",
];

const SAMPLE_REPLACEMENTS = {
  "{{student_name}}": "Abena Mansa Prempeh",
  "{{guardian_name}}": "Nana Osei Prempeh",
  "{{term}}": "Term 1 (2026/2027)",
  "{{amount_due}}": "GH₵2,500.00",
  "{{due_date}}": "28th November 2026",
  "{{attendance_date}}": "26th November 2026",
  "{{grade_level}}": "Grade 10",
  "{{stream}}": "General Science",
  "{{gpa}}": "3.92",
};

export default function NotificationTemplates() {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "Finance",
    channel: "SMS & Email",
    subject: "",
    body: "",
    isActive: true,
  });

  useEffect(() => {
    const list = getStoredTemplates();
    setTemplates(list);
    if (list.length > 0) setSelectedTemplate(list[0]);
  }, []);

  const handleInsertTag = (tag) => {
    setForm((prev) => ({
      ...prev,
      body: prev.body + " " + tag,
    }));
  };

  const handleSaveTemplate = (e) => {
    e.preventDefault();
    if (!form.name || !form.body) {
      alert("Please provide both a template name and message body.");
      return;
    }

    const newTemplate = {
      id: `TMP-00${templates.length + 1}`,
      name: form.name,
      category: form.category,
      channel: form.channel,
      subject: form.subject || `St. Mary Academy: ${form.name}`,
      body: form.body,
      variables: AVAILABLE_TAGS.filter((t) => form.body.includes(t)),
      isActive: form.isActive,
      lastUsed: "Just now",
    };

    const updated = [newTemplate, ...templates];
    saveTemplates(updated);
    setTemplates(updated);
    setSelectedTemplate(newTemplate);

    setFeedback(`✓ Template "${newTemplate.name}" created and ready for automated campaigns!`);
    setTimeout(() => setFeedback(""), 4500);

    setForm({
      name: "",
      category: "Finance",
      channel: "SMS & Email",
      subject: "",
      body: "",
      isActive: true,
    });
    setIsModalOpen(false);
  };

  const getRenderedPreview = (text) => {
    if (!text) return "";
    let rendered = text;
    Object.entries(SAMPLE_REPLACEMENTS).forEach(([key, val]) => {
      rendered = rendered.replaceAll(key, val);
    });
    return rendered;
  };

  return (
    <div className="comm-page-container">
      <SpinningWordsBackground />
      <CommunicationNav
        title="Notification & Message Templates"
        subtitle="Standardize and manage reusable email, SMS, and in-app communication formats with dynamic tags"
      />

      <main className="templates-main-content">
        {feedback && <div className="comm-banner-alert">{feedback}</div>}

        <div className="templates-layout-grid">
          {/* Templates Directory List */}
          <section className="templates-list-pane">
            <div className="pane-header">
              <h3>Templates Directory</h3>
              <button
                type="button"
                className="btn-create-template"
                onClick={() => setIsModalOpen(true)}
              >
                + Create Template
              </button>
            </div>

            <div className="templates-cards-list">
              {templates.map((tmpl) => (
                <div
                  key={tmpl.id}
                  className={`template-summary-card ${selectedTemplate?.id === tmpl.id ? "active" : ""}`}
                  onClick={() => setSelectedTemplate(tmpl)}
                >
                  <div className="tmpl-card-top">
                    <span className="tmpl-category-tag">{tmpl.category}</span>
                    <span className="tmpl-channel-tag">{tmpl.channel}</span>
                  </div>
                  <h4 className="tmpl-name">{tmpl.name}</h4>
                  <p className="tmpl-snippet">{tmpl.body}</p>
                  <div className="tmpl-tags-strip">
                    {tmpl.variables.map((v) => (
                      <span key={v} className="tag-variable">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Template Details & Live Variable Preview */}
          <section className="template-preview-pane">
            {selectedTemplate ? (
              <div className="preview-card">
                <div className="preview-card-header">
                  <div>
                    <span className="preview-cat-badge">{selectedTemplate.category}</span>
                    <h2 className="preview-title">{selectedTemplate.name}</h2>
                  </div>
                  <span className="channel-pill-active">Channel: {selectedTemplate.channel}</span>
                </div>

                <div className="raw-format-box">
                  <label>Raw Template Format (With Tags):</label>
                  <div className="raw-subject">
                    <strong>Subject:</strong> {selectedTemplate.subject}
                  </div>
                  <div className="raw-body">{selectedTemplate.body}</div>
                </div>

                <div className="rendered-preview-box">
                  <div className="rendered-header">
                    <h4>👁️ Dynamic Live Preview (Sample Ward: Abena Mansa)</h4>
                    <span className="sim-badge">Simulated Render</span>
                  </div>
                  <div className="rendered-subject">
                    <strong>Subject:</strong> {getRenderedPreview(selectedTemplate.subject)}
                  </div>
                  <div className="rendered-body">
                    {getRenderedPreview(selectedTemplate.body)}
                  </div>
                </div>

                <div className="variables-legend-box">
                  <h4>Associated Dynamic Tags in Template:</h4>
                  <div className="tags-flex-wrap">
                    {selectedTemplate.variables.map((v) => (
                      <div key={v} className="var-chip-item">
                        <code>{v}</code>
                        <span>→ {SAMPLE_REPLACEMENTS[v] || "Dynamic Value"}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="preview-actions">
                  <button
                    type="button"
                    className="btn-use-template"
                    onClick={() => {
                      alert(`Template "${selectedTemplate.name}" copied to composer!`);
                    }}
                  >
                    ✉️ Use In Compose Message
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty-preview-prompt">
                <p>Select a template from the list to preview dynamic variables.</p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Create Template Modal */}
      {isModalOpen && (
        <div className="comm-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="comm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h2>📋 Create Reusable Message Template</h2>
              <button
                type="button"
                className="comm-modal-close"
                onClick={() => setIsModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="comm-modal-form">
              <div className="form-group">
                <label>Template Title / Identifier *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mid-Term Examination Timetable Dispatch"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="Academic">Academic</option>
                    <option value="Finance">Finance</option>
                    <option value="Attendance">Attendance</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Admissions">Admissions</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Target Delivery Channel</label>
                  <select
                    value={form.channel}
                    onChange={(e) => setForm({ ...form, channel: e.target.value })}
                  >
                    <option value="SMS">SMS Text Alert Only</option>
                    <option value="Email">Email Notification Only</option>
                    <option value="SMS & Email">SMS & Email Dual Dispatch</option>
                    <option value="In-App">In-App Notification</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Email / Notice Subject</label>
                <input
                  type="text"
                  placeholder="e.g. St. Mary Academy: Examination Notice for {{student_name}}"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Available Dynamic Tag Placeholders (Click to insert):</label>
                <div className="available-tags-strip">
                  {AVAILABLE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="tag-insert-btn"
                      onClick={() => handleInsertTag(tag)}
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Template Body *</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Enter message structure with placeholders..."
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                />
              </div>

              <div className="comm-modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  💾 Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
