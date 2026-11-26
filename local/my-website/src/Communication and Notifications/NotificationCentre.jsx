import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import CommunicationNav from "./CommunicationNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { getStoredNotifications, saveNotifications } from "./communicationData";
import { apiMarkNotificationRead } from "../api/apiClient";
import "./NotificationCentre.css";

const NOTIF_CATEGORIES = ["All", "Academic", "Finance", "Attendance", "Urgent", "System"];

export default function NotificationCentre() {
  const [notifications, setNotifications] = useState([]);
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterStatus, setFilterStatus] = useState("all"); // 'all', 'unread', 'read'
  const [searchTerm, setSearchTerm] = useState("");

  const loadNotifications = () => {
    setNotifications(getStoredNotifications());
  };

  useEffect(() => {
    loadNotifications();
    window.addEventListener("schoolsystem_notifications_updated", loadNotifications);
    return () => window.removeEventListener("schoolsystem_notifications_updated", loadNotifications);
  }, []);

  const markAsRead = async (id) => {
    const updated = notifications.map((n) =>
      n.id === id ? { ...n, isRead: true } : n
    );
    saveNotifications(updated);
    setNotifications(updated);

    try {
      if (typeof apiMarkNotificationRead === "function") {
        await apiMarkNotificationRead(id);
      }
    } catch (err) {
      console.warn("Backend read status sync failed, updated locally:", err);
    }
  };

  const markAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, isRead: true }));
    saveNotifications(updated);
    setNotifications(updated);
  };

  const clearRead = () => {
    const unreadOnly = notifications.filter((n) => !n.isRead);
    saveNotifications(unreadOnly);
    setNotifications(unreadOnly);
  };

  const filtered = notifications.filter((n) => {
    const matchCategory = filterCategory === "All" || n.category === filterCategory;
    const matchStatus =
      filterStatus === "all" ||
      (filterStatus === "unread" && !n.isRead) ||
      (filterStatus === "read" && n.isRead);
    const matchSearch =
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.message.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchStatus && matchSearch;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="comm-page-container">
      <SpinningWordsBackground />
      <CommunicationNav
        title="Notification Centre"
        subtitle="Manage and track real-time system alerts, automated student notices, and campus communications"
      />

      <main className="notif-centre-main">
        {/* Top Control Bar */}
        <section className="notif-toolbar-card">
          <div className="notif-stats-strip">
            <div className="notif-stat-pill">
              <span className="pill-label">Total Notifications:</span>
              <span className="pill-value">{notifications.length}</span>
            </div>
            <div className={`notif-stat-pill unread-pill ${unreadCount > 0 ? "has-unread" : ""}`}>
              <span className="pill-label">Unread:</span>
              <span className="pill-value">{unreadCount}</span>
            </div>
          </div>

          <div className="notif-actions-group">
            <button
              type="button"
              className="notif-btn-action"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              ✓ Mark All as Read
            </button>
            <button
              type="button"
              className="notif-btn-action danger"
              onClick={clearRead}
              disabled={notifications.length === unreadCount}
            >
              🗑️ Clear Read
            </button>
          </div>
        </section>

        {/* Filter Toolbar */}
        <section className="notif-filter-bar">
          <div className="notif-search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="notif-category-pills">
            {NOTIF_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`notif-cat-btn ${filterCategory === cat ? "active" : ""}`}
                onClick={() => setFilterCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="notif-status-filter">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="status-dropdown"
            >
              <option value="all">All Statuses</option>
              <option value="unread">Unread Only</option>
              <option value="read">Read Only</option>
            </select>
          </div>
        </section>

        {/* Notifications Feed */}
        <section className="notif-feed-container">
          {filtered.length === 0 ? (
            <div className="notif-empty-state">
              <span className="empty-bell">🔔</span>
              <h3>No Notifications</h3>
              <p>You have caught up with all school system updates.</p>
            </div>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className={`notif-item-card ${item.isRead ? "read" : "unread"} priority-${item.priority.toLowerCase()}`}
              >
                <div className="notif-item-indicator">
                  {!item.isRead && <span className="unread-dot"></span>}
                  <span className={`category-badge cat-${item.category.toLowerCase()}`}>
                    {item.category}
                  </span>
                </div>

                <div className="notif-item-content">
                  <div className="notif-item-header">
                    <h3 className="notif-title">{item.title}</h3>
                    <span className="notif-timestamp">{item.timeAgo}</span>
                  </div>
                  <p className="notif-body-text">{item.message}</p>

                  <div className="notif-item-footer">
                    <span className="notif-datetime">Logged: {item.date}</span>
                    <div className="notif-item-actions">
                      {item.actionUrl && item.actionUrl !== "#" && (
                        <Link to={item.actionUrl} className="notif-action-link">
                          View Details →
                        </Link>
                      )}
                      {!item.isRead && (
                        <button
                          type="button"
                          className="mark-read-btn"
                          onClick={() => markAsRead(item.id)}
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
