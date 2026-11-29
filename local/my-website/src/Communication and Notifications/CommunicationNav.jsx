import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import DailyQuotePopupModal from "../components/DailyQuotePopupModal";
import SchoolTenantBanner from "../components/SchoolTenantBanner";
import { getStoredNotifications } from "./communicationData";
import "./CommunicationNav.css";

const NAV_TABS = [
  { label: "📢 Announcements", path: "/announcements" },
  { label: "✉️ Compose Message", path: "/compose-message" },
  { label: "🔔 Notification Centre", path: "/notification-centre", badgeKey: "notifications" },
  { label: "📧 Email Notifications", path: "/email-notifications" },
  { label: "📱 SMS Notifications", path: "/sms-notifications" },
  { label: "📋 Templates", path: "/notification-templates" },
  { label: "📜 Delivery History", path: "/communication-history" },
];

export default function CommunicationNav({ title, subtitle }) {
  const location = useLocation();
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const updateUnread = () => {
      const items = getStoredNotifications();
      const unread = items.filter((n) => !n.isRead).length;
      setUnreadCount(unread);
    };
    updateUnread();
    window.addEventListener("schoolsystem_notifications_updated", updateUnread);
    return () => window.removeEventListener("schoolsystem_notifications_updated", updateUnread);
  }, []);

  return (
    <header className="comm-nav-header">
      {/* Universal Multi-Tenant School Banner */}
      <SchoolTenantBanner />

      <div className="comm-nav-top">
        <div className="comm-nav-branding">
          <Link to="/" className="comm-nav-back-link" title="Return to School Hub">
            ← School Hub
          </Link>
          <div className="comm-nav-title-group">
            <h1 className="comm-nav-main-title">{title || "Communication & Notifications"}</h1>
            {subtitle && <p className="comm-nav-subtitle">{subtitle}</p>}
          </div>
        </div>

        <div className="comm-nav-actions">
          <button
            type="button"
            className="comm-quote-trigger-btn"
            onClick={() => setShowQuoteModal(true)}
            title="Read Daily Educational Quote"
          >
            ✨ Daily Quote
          </button>
          <div className="comm-system-status-indicator">
            <span className="comm-status-dot online"></span>
            <span className="comm-status-text">Hubtel / MTN SMS Active</span>
          </div>
        </div>
      </div>

      <nav className="comm-nav-tab-bar" aria-label="Communication Navigation">
        {NAV_TABS.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`comm-nav-tab-item ${isActive ? "active" : ""}`}
            >
              <span>{tab.label}</span>
              {tab.badgeKey === "notifications" && unreadCount > 0 && (
                <span className="comm-nav-badge" title={`${unreadCount} Unread Notifications`}>
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {showQuoteModal && (
        <DailyQuotePopupModal
          isOpen={showQuoteModal}
          onClose={() => setShowQuoteModal(false)}
        />
      )}
    </header>
  );
}
