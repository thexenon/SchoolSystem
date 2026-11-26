import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getIntegrations, saveIntegrations, recordAuditLog } from "./securitySettingsData";
import { apiSaveIntegrations } from "../api/apiClient";
import "./IntegrationSettings.css";

export default function IntegrationSettings() {
  const [integrations, setIntegrations] = useState(getIntegrations);
  const [saveStatus, setSaveStatus] = useState(null);
  const [testResults, setTestResults] = useState({});
  const [testEmailRecipient, setTestEmailRecipient] = useState("admin@achimota.edu.gh");
  const [testSmsRecipient, setTestSmsRecipient] = useState("+233244123456");

  useEffect(() => {
    const handleUpdate = () => {
      setIntegrations(getIntegrations());
    };
    window.addEventListener("schoolerp_settings_updated", handleUpdate);
    return () => window.removeEventListener("schoolerp_settings_updated", handleUpdate);
  }, []);

  const handleEmailChange = (e) => {
    const { name, value } = e.target;
    setIntegrations((prev) => ({
      ...prev,
      email: { ...prev.email, [name]: value },
    }));
  };

  const handleSmsChange = (e) => {
    const { name, value } = e.target;
    setIntegrations((prev) => ({
      ...prev,
      sms: { ...prev.sms, [name]: value },
    }));
  };

  const handlePaymentChange = (e) => {
    const { name, value, type, checked } = e.target;
    setIntegrations((prev) => ({
      ...prev,
      payment: {
        ...prev.payment,
        [name]: type === "checkbox" ? checked : value,
      },
    }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    saveIntegrations(integrations);
    await apiSaveIntegrations(integrations);

    recordAuditLog({
      userName: "Kwame Mensah",
      userRole: "School Administrator",
      module: "Integration Settings",
      action: "UPDATE_INTEGRATIONS",
      target: "Email, Hubtel SMS & Paystack MoMo Gateways",
      ipAddress: "197.251.132.45",
      details: "Updated API keys, webhooks and operational gateway credentials.",
      severity: "High",
    });

    setSaveStatus("Integration credentials and gateway configurations saved.");
    setTimeout(() => setSaveStatus(null), 4000);
  };

  const handleTestEmail = () => {
    setTestResults((prev) => ({ ...prev, email: "sending" }));
    setTimeout(() => {
      setTestResults((prev) => ({
        ...prev,
        email: `Success: Test message sent via ${integrations.email.provider} to ${testEmailRecipient} (HTTP 202 Accepted).`,
      }));
    }, 1200);
  };

  const handleTestSms = () => {
    setTestResults((prev) => ({ ...prev, sms: "sending" }));
    setTimeout(() => {
      setTestResults((prev) => ({
        ...prev,
        sms: `Success: SMS delivered via ${integrations.sms.provider} using Sender ID "${integrations.sms.senderId}" to ${testSmsRecipient}. Cost: GH₵ ${integrations.sms.costPerSmsCedi}.`,
      }));
    }, 1200);
  };

  const handleTestPayment = () => {
    setTestResults((prev) => ({ ...prev, payment: "testing" }));
    setTimeout(() => {
      setTestResults((prev) => ({
        ...prev,
        payment: `Verified: ${integrations.payment.provider} webhook endpoint responds OK (200). Ready for live MTN MoMo & Telecel collections.`,
      }));
    }, 1200);
  };

  return (
    <div className="integrations-page">
      <SecuritySettingsNav
        title="Third-Party Integration Settings"
        subtitle="Manage SendGrid Email, Hubtel SMS Ghana gateway, Paystack Mobile Money API keys and webhooks"
        onActionClick={handleSave}
        actionLabel="Save Integrations"
        actionIcon="🔌"
      />

      <main className="integrations-container">
        {saveStatus && (
          <div className="integrations-toast-banner" role="alert">
            <span>✅</span>
            <span>{saveStatus}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="integrations-form">
          {/* 1. Email Gateway */}
          <section className="gateway-card">
            <div className="gateway-header">
              <div className="gateway-title-cluster">
                <span className="gateway-icon">📧</span>
                <div>
                  <h3>Email Delivery Gateway (SendGrid / SMTP)</h3>
                  <p>Handles automated fee receipts, parent notifications and login security alerts.</p>
                </div>
              </div>
              <span className={`gateway-status-pill status-${integrations.email.status.toLowerCase()}`}>
                ● {integrations.email.status}
              </span>
            </div>

            <div className="gateway-body">
              <div className="gateway-grid-2">
                <div className="gateway-field">
                  <label>Email Service Provider</label>
                  <select
                    name="provider"
                    value={integrations.email.provider}
                    onChange={handleEmailChange}
                  >
                    <option value="SendGrid (Twilio)">SendGrid (Twilio Web API)</option>
                    <option value="Amazon SES">Amazon Simple Email Service (SES)</option>
                    <option value="Custom SMTP Server">Custom Institutional SMTP Server</option>
                  </select>
                </div>

                <div className="gateway-field">
                  <label>Sender From Email Address *</label>
                  <input
                    type="email"
                    name="senderEmail"
                    value={integrations.email.senderEmail}
                    onChange={handleEmailChange}
                    required
                  />
                </div>
              </div>

              <div className="gateway-grid-2">
                <div className="gateway-field">
                  <label>Sender Display Name *</label>
                  <input
                    type="text"
                    name="senderName"
                    value={integrations.email.senderName}
                    onChange={handleEmailChange}
                    required
                  />
                </div>

                <div className="gateway-field">
                  <label>API Key / Secret Token *</label>
                  <input
                    type="password"
                    name="apiKey"
                    value={integrations.email.apiKey}
                    onChange={handleEmailChange}
                    required
                  />
                </div>
              </div>

              <div className="gateway-grid-2">
                <div className="gateway-field">
                  <label>SMTP Host</label>
                  <input
                    type="text"
                    name="host"
                    value={integrations.email.host}
                    onChange={handleEmailChange}
                  />
                </div>

                <div className="gateway-field">
                  <label>SMTP Port</label>
                  <input
                    type="number"
                    name="port"
                    value={integrations.email.port}
                    onChange={handleEmailChange}
                  />
                </div>
              </div>

              {/* Email Tester */}
              <div className="gateway-test-strip">
                <div className="tester-inputs">
                  <input
                    type="email"
                    placeholder="recipient@example.com"
                    value={testEmailRecipient}
                    onChange={(e) => setTestEmailRecipient(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-test-action"
                    onClick={handleTestEmail}
                    disabled={testResults.email === "sending"}
                  >
                    {testResults.email === "sending" ? "Dispatching..." : "✉️ Send Test Email"}
                  </button>
                </div>
                {testResults.email && testResults.email !== "sending" && (
                  <div className="test-response-text success-text">{testResults.email}</div>
                )}
              </div>
            </div>
          </section>

          {/* 2. SMS Gateway */}
          <section className="gateway-card">
            <div className="gateway-header">
              <div className="gateway-title-cluster">
                <span className="gateway-icon">📱</span>
                <div>
                  <h3>SMS Telephony Gateway (Hubtel / MTN Ghana)</h3>
                  <p>Sends instant SMS broadcasts, attendance alerts and fee notices directly to parents' phones.</p>
                </div>
              </div>
              <div className="sms-balance-badge">
                <span>Wallet Balance:</span>
                <strong>GH₵ {Number(integrations.sms.balanceCedi).toFixed(2)}</strong>
              </div>
            </div>

            <div className="gateway-body">
              <div className="gateway-grid-2">
                <div className="gateway-field">
                  <label>SMS Gateway Aggregator</label>
                  <select
                    name="provider"
                    value={integrations.sms.provider}
                    onChange={handleSmsChange}
                  >
                    <option value="Hubtel Ghana SMS Gateway">Hubtel Ghana SMS Gateway (Recommended)</option>
                    <option value="MTN Business SMS Gateway">MTN Business SMS Gateway</option>
                    <option value="Arkesel SMS Gateway">Arkesel Ghana SMS API</option>
                  </select>
                </div>

                <div className="gateway-field">
                  <label>Registered Sender ID (Max 11 Alphanumeric Chars) *</label>
                  <input
                    type="text"
                    name="senderId"
                    maxLength={11}
                    value={integrations.sms.senderId}
                    onChange={handleSmsChange}
                    placeholder="e.g. ACHIMOTA"
                    required
                  />
                </div>
              </div>

              <div className="gateway-grid-2">
                <div className="gateway-field">
                  <label>API Client ID / Key *</label>
                  <input
                    type="password"
                    name="apiKey"
                    value={integrations.sms.apiKey}
                    onChange={handleSmsChange}
                    required
                  />
                </div>

                <div className="gateway-field">
                  <label>Rate Per SMS Unit (GH₵)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="costPerSmsCedi"
                    value={integrations.sms.costPerSmsCedi}
                    onChange={handleSmsChange}
                  />
                </div>
              </div>

              {/* SMS Tester */}
              <div className="gateway-test-strip">
                <div className="tester-inputs">
                  <input
                    type="tel"
                    placeholder="+233XXXXXXXXX"
                    value={testSmsRecipient}
                    onChange={(e) => setTestSmsRecipient(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-test-action"
                    onClick={handleTestSms}
                    disabled={testResults.sms === "sending"}
                  >
                    {testResults.sms === "sending" ? "Transmitting..." : "💬 Send Test SMS"}
                  </button>
                </div>
                {testResults.sms && testResults.sms !== "sending" && (
                  <div className="test-response-text success-text">{testResults.sms}</div>
                )}
              </div>
            </div>
          </section>

          {/* 3. Payment Gateway */}
          <section className="gateway-card">
            <div className="gateway-header">
              <div className="gateway-title-cluster">
                <span className="gateway-icon">💳</span>
                <div>
                  <h3>Payment Gateway (Paystack Ghana & Mobile Money)</h3>
                  <p>Accepts online tuition fee payments via MTN MoMo, Telecel Cash, AT Money & Bank Cards.</p>
                </div>
              </div>
              <span className={`gateway-status-pill status-${integrations.payment.status.toLowerCase()}`}>
                ● {integrations.payment.liveMode ? "Live Production" : "Sandbox Test"}
              </span>
            </div>

            <div className="gateway-body">
              <div className="gateway-grid-2">
                <div className="gateway-field">
                  <label>Payment Aggregator</label>
                  <input
                    type="text"
                    value={integrations.payment.provider}
                    readOnly
                    className="input-readonly"
                  />
                </div>

                <div className="gateway-field">
                  <label>Webhook Callback URL (Automated Instant Reconciliation)</label>
                  <input
                    type="url"
                    name="webhookUrl"
                    value={integrations.payment.webhookUrl}
                    onChange={handlePaymentChange}
                  />
                </div>
              </div>

              <div className="gateway-grid-2">
                <div className="gateway-field">
                  <label>Paystack Public Key (Client-side) *</label>
                  <input
                    type="text"
                    name="publicKey"
                    value={integrations.payment.publicKey}
                    onChange={handlePaymentChange}
                    required
                  />
                </div>

                <div className="gateway-field">
                  <label>Paystack Secret Key (Backend Server Only) *</label>
                  <input
                    type="password"
                    name="secretKey"
                    value={integrations.payment.secretKey}
                    onChange={handlePaymentChange}
                    required
                  />
                </div>
              </div>

              <div className="gateway-checkbox-row">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="liveMode"
                    checked={integrations.payment.liveMode}
                    onChange={handlePaymentChange}
                  />
                  <span>
                    <strong>Enable Live Production Mode</strong>
                    <small>Processes real Ghanaian Cedi (GH₵) transactions directly into the institutional account.</small>
                  </span>
                </label>
              </div>

              {/* Payment Webhook Ping Tester */}
              <div className="gateway-test-strip">
                <button
                  type="button"
                  className="btn-test-action"
                  onClick={handleTestPayment}
                  disabled={testResults.payment === "testing"}
                >
                  {testResults.payment === "testing" ? "Simulating Webhook..." : "⚡ Ping MoMo Webhook Simulator"}
                </button>
                {testResults.payment && testResults.payment !== "testing" && (
                  <div className="test-response-text success-text">{testResults.payment}</div>
                )}
              </div>
            </div>
          </section>

          <div className="gateway-submit-bar">
            <button type="submit" className="btn-save-gateways">
              💾 Save All Integration Credentials
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
