import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getSecurityPolicies, saveSecurityPolicies, recordAuditLog } from "./securitySettingsData";
import { apiSaveSecurityPolicies } from "../api/apiClient";
import "./SecuritySettings.css";

export default function SecuritySettings() {
  const [policies, setPolicies] = useState(getSecurityPolicies);
  const [saveStatus, setSaveStatus] = useState(null);

  useEffect(() => {
    const handleUpdate = () => {
      setPolicies(getSecurityPolicies());
    };
    window.addEventListener("schoolerp_settings_updated", handleUpdate);
    return () => window.removeEventListener("schoolerp_settings_updated", handleUpdate);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPolicies((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    saveSecurityPolicies(policies);
    await apiSaveSecurityPolicies(policies);

    recordAuditLog({
      userName: "Kwame Mensah",
      userRole: "School Administrator",
      module: "Security Settings",
      action: "UPDATE_SECURITY_POLICY",
      target: "Authentication & Session Policies",
      ipAddress: "197.251.132.45",
      details: `Configured 2FA policy (${policies.twoFactorAuth}), timeout (${policies.sessionTimeoutMinutes}m), max retries (${policies.maxFailedLogins}).`,
      severity: "High",
    });

    setSaveStatus("Authentication and session security policies saved.");
    setTimeout(() => setSaveStatus(null), 4000);
  };

  return (
    <div className="sec-policies-page">
      <SecuritySettingsNav
        title="Security & Authentication Policies"
        subtitle="Manage 2FA enforcement, password lifetime, inactivity session timeouts and brute-force defenses"
        onActionClick={handleSave}
        actionLabel="Save Security Policies"
        actionIcon="🔒"
      />

      <main className="sec-policies-container">
        {saveStatus && (
          <div className="sec-toast-banner" role="alert">
            <span>✅</span>
            <span>{saveStatus}</span>
          </div>
        )}

        {/* Top KPI posture cards */}
        <div className="sec-posture-deck">
          <div className="posture-card">
            <span className="posture-label">2FA Mandate</span>
            <span className="posture-val posture-active">{policies.twoFactorAuth}</span>
            <span className="posture-sub">Enforced via OTP SMS / Authenticator</span>
          </div>
          <div className="posture-card">
            <span className="posture-label">Session Idle Expiry</span>
            <span className="posture-val">{policies.sessionTimeoutMinutes} Minutes</span>
            <span className="posture-sub">Auto-disconnects on inactivity</span>
          </div>
          <div className="posture-card">
            <span className="posture-label">Brute-Force Lockout</span>
            <span className="posture-val">{policies.maxFailedLogins} Attempts</span>
            <span className="posture-sub">{policies.lockoutDurationMinutes} min cooldown period</span>
          </div>
          <div className="posture-card">
            <span className="posture-label">Posture Rating</span>
            <span className="posture-val posture-rating">Grade A+ (Verified)</span>
            <span className="posture-sub">Aligned with Ghana Act 843</span>
          </div>
        </div>

        <form onSubmit={handleSave} className="sec-policies-form">
          <div className="sec-form-grid">
            {/* 1. Multi-factor authentication */}
            <div className="sec-policy-block">
              <div className="block-title">
                <span className="icon">🔑</span>
                <div>
                  <h3>Two-Factor Authentication (2FA)</h3>
                  <p>Mandatory second verification factor via SMS (Hubtel) or Time-based OTP.</p>
                </div>
              </div>

              <div className="sec-control-group">
                <label>2FA Enforcement Scope</label>
                <select
                  name="twoFactorAuth"
                  value={policies.twoFactorAuth}
                  onChange={handleChange}
                >
                  <option value="Disabled">Disabled (Not Recommended)</option>
                  <option value="Admins Only">Platform & School Administrators Only</option>
                  <option value="Admins & Faculty">Administrators & Teaching Staff</option>
                  <option value="Mandatory All">Mandatory for All User Portals (Staff, Parents, Students)</option>
                </select>
              </div>

              <div className="sec-checkbox-row">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="allowConcurrentSessions"
                    checked={policies.allowConcurrentSessions}
                    onChange={handleChange}
                  />
                  <span className="checkbox-text">
                    <strong>Allow Concurrent Active Sessions</strong>
                    <small>Permit a single account to sign in from multiple browsers simultaneously.</small>
                  </span>
                </label>
              </div>
            </div>

            {/* 2. Session Duration & Timeout */}
            <div className="sec-policy-block">
              <div className="block-title">
                <span className="icon">⏱️</span>
                <div>
                  <h3>Session & Timeout Policies</h3>
                  <p>Safeguards portal terminals left unattended in staff rooms or computer labs.</p>
                </div>
              </div>

              <div className="sec-control-group">
                <label>Inactivity Session Timeout (Minutes)</label>
                <select
                  name="sessionTimeoutMinutes"
                  value={policies.sessionTimeoutMinutes}
                  onChange={handleChange}
                >
                  <option value={15}>15 Minutes (Strict Security)</option>
                  <option value={30}>30 Minutes (Recommended)</option>
                  <option value={60}>60 Minutes (Standard)</option>
                  <option value={120}>120 Minutes (Extended)</option>
                </select>
              </div>

              <div className="sec-control-group">
                <label>Audit Log Verbosity</label>
                <select
                  name="logAuditTrailLevel"
                  value={policies.logAuditTrailLevel}
                  onChange={handleChange}
                >
                  <option value="Standard">Standard (Logins & Core Edits)</option>
                  <option value="Comprehensive">Comprehensive (All Reads, Exports & Edits)</option>
                  <option value="Forensic">Forensic Debug (Full Payload Snapshot)</option>
                </select>
              </div>
            </div>

            {/* 3. Password Complexity Policy */}
            <div className="sec-policy-block">
              <div className="block-title">
                <span className="icon">🛡️</span>
                <div>
                  <h3>Password Complexity & Expiry</h3>
                  <p>Enforce cryptographic entropy standards for all administrative and portal passwords.</p>
                </div>
              </div>

              <div className="sec-control-group">
                <label>Minimum Character Length</label>
                <select
                  name="passwordMinLength"
                  value={policies.passwordMinLength}
                  onChange={handleChange}
                >
                  <option value={8}>8 Characters (Standard)</option>
                  <option value={10}>10 Characters (Enhanced)</option>
                  <option value={12}>12 Characters (Enterprise)</option>
                  <option value={16}>16 Characters (High-Security)</option>
                </select>
              </div>

              <div className="sec-checkbox-row">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="requireUppercase"
                    checked={policies.requireUppercase}
                    onChange={handleChange}
                  />
                  <span className="checkbox-text">Require at least one uppercase letter (A-Z)</span>
                </label>
              </div>

              <div className="sec-checkbox-row">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="requireNumbers"
                    checked={policies.requireNumbers}
                    onChange={handleChange}
                  />
                  <span className="checkbox-text">Require at least one numeric digit (0-9)</span>
                </label>
              </div>

              <div className="sec-checkbox-row">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="requireSpecialChar"
                    checked={policies.requireSpecialChar}
                    onChange={handleChange}
                  />
                  <span className="checkbox-text">Require at least one special character (!@#$%^&*)</span>
                </label>
              </div>

              <div className="sec-control-group" style={{ marginTop: "1rem" }}>
                <label>Forced Password Rotation Schedule</label>
                <select
                  name="passwordExpiryDays"
                  value={policies.passwordExpiryDays}
                  onChange={handleChange}
                >
                  <option value={30}>Every 30 Days</option>
                  <option value={60}>Every 60 Days</option>
                  <option value={90}>Every 90 Days (Recommended)</option>
                  <option value={180}>Every 180 Days</option>
                  <option value={0}>Never Expire</option>
                </select>
              </div>
            </div>

            {/* 4. Brute-force & Lockout Protection */}
            <div className="sec-policy-block">
              <div className="block-title">
                <span className="icon">🚫</span>
                <div>
                  <h3>Lockout & Brute-Force Defenses</h3>
                  <p>Mitigate automated credential stuffing attacks and lock compromised accounts.</p>
                </div>
              </div>

              <div className="sec-control-group">
                <label>Maximum Failed Login Retries Before Lockout</label>
                <select
                  name="maxFailedLogins"
                  value={policies.maxFailedLogins}
                  onChange={handleChange}
                >
                  <option value={3}>3 Failed Attempts</option>
                  <option value={5}>5 Failed Attempts (Standard)</option>
                  <option value={10}>10 Failed Attempts</option>
                </select>
              </div>

              <div className="sec-control-group">
                <label>Lockout Freeze Duration</label>
                <select
                  name="lockoutDurationMinutes"
                  value={policies.lockoutDurationMinutes}
                  onChange={handleChange}
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={60}>60 Minutes (1 Hour)</option>
                  <option value={1440}>Manual Admin Unlock Required</option>
                </select>
              </div>

              <div className="sec-checkbox-row">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="ipWhitelistEnabled"
                    checked={policies.ipWhitelistEnabled}
                    onChange={handleChange}
                  />
                  <span className="checkbox-text">
                    <strong>Enable Trusted IP Whitelisting</strong>
                    <small>Restrict staff and admin sign-ins exclusively to verified campus IP addresses.</small>
                  </span>
                </label>
              </div>

              {policies.ipWhitelistEnabled && (
                <div className="sec-control-group" style={{ marginTop: "0.8rem" }}>
                  <label>Whitelisted IP Addresses (Comma-separated)</label>
                  <input
                    type="text"
                    name="whitelistedIPs"
                    value={policies.whitelistedIPs}
                    onChange={handleChange}
                    placeholder="197.251.132.45, 102.176.65.12"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="sec-submit-bar">
            <button type="submit" className="sec-save-btn">
              🔒 Apply Authentication & Security Policies
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
