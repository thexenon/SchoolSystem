import React, { useState, useEffect } from "react";
import CommunicationNav from "./CommunicationNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { getStoredAnnouncements, saveAnnouncements } from "./communicationData";
import { apiCreateAnnouncement } from "../api/apiClient";
import "./Announcements.css";

const CATEGORIES = ["All", "Academic", "Finance & Fees", "Extracurricular", "General"];
const AUDIENCES = [
  "All (Students, Parents, Teachers)",
  "Students Only",
  "Parents and Guardians",
  "Senior High Students & Faculty",
  "Teaching Staff Only",
  "Non-Teaching Staff",
];

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  // New announcement form state
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    targetAudience: "All (Students, Parents, Teachers)",
    category: "Academic",
    priority: "Normal",
    expiresAt: "",
    isPinned: false,
    authorName: "School Administration",
  });

  useEffect(() => {
    const loadData = () => {
      setAnnouncements(getStoredAnnouncements());
    };
    loadData();
    window.addEventListener("schoolsystem_announcements_updated", loadData);
    return () => window.removeEventListener("schoolsystem_announcements_updated", loadData);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      alert("Please provide both an announcement title and content.");
      return;
    }

    const newNotice = {
      id: `ANN-2026-${String(announcements.length + 1).padStart(3, "0")}`,
      title: formData.title,
      content: formData.content,
      targetAudience: formData.targetAudience,
      category: formData.category,
      priority: formData.priority,
      publishDate: new Date().toISOString().split("T")[0],
      expiresAt: formData.expiresAt || "2026-12-31",
      authorName: formData.authorName || "Principal's Office",
      isPinned: formData.isPinned,
      viewsCount: 1,
      status: "Published",
    };

    // Save locally
    const updated = [newNotice, ...announcements];
    saveAnnouncements(updated);

    // Save to PostgreSQL if available
    try {
      if (typeof apiCreateAnnouncement === "function") {
        await apiCreateAnnouncement(newNotice);
      }
    } catch (err) {
      console.warn("Backend unavailable, notice saved locally:", err);
    }

    setFeedbackMsg(`✓ Notice "${newNotice.title}" published successfully to ${newNotice.targetAudience}!`);
    setTimeout(() => setFeedbackMsg(""), 4000);

    // Reset form and close
    setFormData({
      title: "",
      content: "",
      targetAudience: "All (Students, Parents, Teachers)",
      category: "Academic",
      priority: "Normal",
      expiresAt: "",
      isPinned: false,
      authorName: "School Administration",
    });
    setIsModalOpen(false);
  };

  const togglePin = (id) => {
    const updated = announcements.map((item) =>
      item.id === id ? { ...item, isPinned: !item.isPinned } : item
    );
    saveAnnouncements(updated);
  };

  const filtered = announcements.filter((item) => {
    const matchCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.authorName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="comm-page-container">
      <SpinningWordsBackground />
      <CommunicationNav
        title="School Notice Board & Announcements"
        subtitle="Publish notices to the whole school or selected stakeholder groups"
      />

      <main className="announcements-main-content">
        {feedbackMsg && <div className="comm-banner-alert">{feedbackMsg}</div>}

        {/* Top Controls Toolbar */}
        <section className="announcements-toolbar-card">
          <div className="announcements-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search notices by keyword, author, or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="announcements-search-input"
            />
          </div>

          <div className="announcements-category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`announcement-cat-pill ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="publish-notice-cta-btn"
            onClick={() => setIsModalOpen(true)}
          >
            📢 + Publish New Notice
          </button>
        </section>

        {/* Notice Board Cards Grid */}
        <section className="announcements-grid">
          {filtered.length === 0 ? (
            <div className="empty-notices-state">
              <span className="empty-icon">📭</span>
              <h3>No announcements found</h3>
              <p>There are no active notices matching your current search criteria.</p>
            </div>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className={`announcement-card ${item.isPinned ? "pinned-notice" : ""} priority-${item.priority.toLowerCase()}`}
              >
                <div className="announcement-card-header">
                  <div className="announcement-tags">
                    {item.isPinned && <span className="tag-pin">📌 Pinned</span>}
                    <span className="tag-category">{item.category}</span>
                    <span className={`tag-priority priority-${item.priority.toLowerCase()}`}>
                      {item.priority}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="pin-toggle-btn"
                    onClick={() => togglePin(item.id)}
                    title={item.isPinned ? "Unpin notice" : "Pin notice to top"}
                  >
                    {item.isPinned ? "⭐ Pinned" : "☆ Pin"}
                  </button>
                </div>

                <h2 className="announcement-card-title">{item.title}</h2>
                <p className="announcement-card-body">{item.content}</p>

                <div className="announcement-card-footer">
                  <div className="announcement-meta">
                    <span className="meta-audience">🎯 {item.targetAudience}</span>
                    <span className="meta-author">✍️ {item.authorName}</span>
                    <span className="meta-date">📅 {item.publishDate}</span>
                  </div>
                  <div className="announcement-stats">
                    <span>👁️ {item.viewsCount} Views</span>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </main>

      {/* Publish Notice Modal */}
      {isModalOpen && (
        <div className="comm-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="comm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h2>📢 Publish School Announcement</h2>
              <button
                type="button"
                className="comm-modal-close"
                onClick={() => setIsModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="comm-modal-form">
              <div className="form-group">
                <label>Notice Headline / Subject *</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. End of Term Examination Hall Allocation"
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Target Audience *</label>
                  <select
                    name="targetAudience"
                    value={formData.targetAudience}
                    onChange={handleInputChange}
                  >
                    {AUDIENCES.map((aud) => (
                      <option key={aud} value={aud}>
                        {aud}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="Academic">Academic</option>
                    <option value="Finance & Fees">Finance & Fees</option>
                    <option value="Extracurricular">Extracurricular</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Priority Level</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High Priority</option>
                    <option value="Urgent">Urgent / Alert</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Expiration Date</label>
                  <input
                    type="date"
                    name="expiresAt"
                    value={formData.expiresAt}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Author / Office *</label>
                <input
                  type="text"
                  name="authorName"
                  placeholder="e.g. Vice Principal Academic Affairs"
                  value={formData.authorName}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Announcement Body *</label>
                <textarea
                  name="content"
                  required
                  rows={5}
                  placeholder="Draft your detailed school notice here..."
                  value={formData.content}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="isPinned"
                    checked={formData.isPinned}
                    onChange={handleInputChange}
                  />
                  <span>Pin this notice to the top of the school notice board</span>
                </label>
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
                  🚀 Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
