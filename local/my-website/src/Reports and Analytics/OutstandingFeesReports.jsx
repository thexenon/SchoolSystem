import React, { useState } from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { OUTSTANDING_FEES_ANALYTICS } from "./reportsData";
import "./OutstandingFeesReports.css";

export default function OutstandingFeesReports() {
  const [selectedBucket, setSelectedBucket] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleSendReminder = (studentName, phone) => {
    setFeedback(`✓ Payment reminder SMS queued for dispatch to ${studentName}'s guardian (${phone})!`);
    setTimeout(() => setFeedback(""), 4000);
  };

  const filteredDebtors = OUTSTANDING_FEES_ANALYTICS.topDebtorAccounts.filter((d) => {
    const matchSearch =
      d.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.guardian.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.grade.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="Outstanding Fees & Debtors Aging Report"
        subtitle="Unpaid student tuition statements, arrears aging analysis, and debt recovery tracking in Ghanaian Cedi (GH₵)"
      />

      <main className="reports-main-content">
        {feedback && <div className="comm-banner-alert">{feedback}</div>}

        {/* Printable Header */}
        <div className="print-official-header print-only">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <h3>CONFIDENTIAL BURSARY ARREARS & DEBTORS AGING AUDIT</h3>
          <p>Total Outstanding Arrears: GH₵{OUTSTANDING_FEES_ANALYTICS.totalArrearsCedi.toLocaleString()}.00 • Generated: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Arrears Summary KPI Grid */}
        <section className="reports-kpi-grid">
          <div className="report-kpi-card">
            <span className="kpi-icon">⚠️</span>
            <div className="kpi-body">
              <span className="kpi-title">Total Arrears Balance</span>
              <h3 className="kpi-stat text-red">GH₵{OUTSTANDING_FEES_ANALYTICS.totalArrearsCedi.toLocaleString()}.00</h3>
              <span className="kpi-extra">{OUTSTANDING_FEES_ANALYTICS.totalDebtorsCount} Active Debtor Accounts</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">⏱️</span>
            <div className="kpi-body">
              <span className="kpi-title">0 - 30 Days Current</span>
              <h3 className="kpi-stat text-cyan">GH₵142,000.00</h3>
              <span className="kpi-extra">42 Invoices (Standard Follow-Up)</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">⏳</span>
            <div className="kpi-body">
              <span className="kpi-title">31 - 60 Days Overdue</span>
              <h3 className="kpi-stat text-yellow">GH₵68,500.00</h3>
              <span className="kpi-extra">19 Invoices (Medium Arrears Risk)</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🛑</span>
            <div className="kpi-body">
              <span className="kpi-title">61+ Days Critical</span>
              <h3 className="kpi-stat text-red">GH₵24,000.00</h3>
              <span className="kpi-extra">7 Accounts (Executive Escalation)</span>
            </div>
          </div>
        </section>

        {/* Aging Breakdown Buckets */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📊 Arrears Aging Distribution & Risk Assessment</h2>
          </div>

          <div className="aging-grid">
            {OUTSTANDING_FEES_ANALYTICS.agingSummary.map((b) => (
              <div key={b.bucket} className={`aging-card risk-${b.risk.toLowerCase()}`}>
                <div className="aging-top">
                  <h4>{b.bucket}</h4>
                  <span className={`risk-pill risk-${b.risk.toLowerCase()}`}>{b.risk} Risk</span>
                </div>
                <h3 className="aging-amount">GH₵{b.amountCedi.toLocaleString()}.00</h3>
                <span className="aging-count">{b.count} Pending Accounts</span>
              </div>
            ))}
          </div>
        </section>

        {/* Debtors Roster Table */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📋 Unpaid Invoices & Follow-Up Action Roster</h2>
            <div className="roster-search-box no-print">
              <input
                type="text"
                placeholder="Search student, guardian, or class..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="table-responsive">
            <table className="report-data-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Student Ward</th>
                  <th>Grade</th>
                  <th>Guardian & Phone</th>
                  <th>Amount Due</th>
                  <th>Due Date</th>
                  <th>Overdue</th>
                  <th>Status</th>
                  <th className="no-print">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDebtors.map((d) => (
                  <tr key={d.invoiceId}>
                    <td><code>{d.invoiceId}</code></td>
                    <td><strong>{d.studentName}</strong></td>
                    <td><span className="stream-badge">{d.grade}</span></td>
                    <td>
                      <div className="guardian-cell">
                        <strong>{d.guardian}</strong>
                        <span>{d.phone}</span>
                      </div>
                    </td>
                    <td className="text-red font-bold">GH₵{d.amountDueCedi.toLocaleString()}.00</td>
                    <td>{d.dueDate}</td>
                    <td><span className="days-overdue">{d.daysOverdue} Days</span></td>
                    <td><span className="followup-tag">{d.status}</span></td>
                    <td className="no-print">
                      <button
                        type="button"
                        className="btn-reminder-sms"
                        onClick={() => handleSendReminder(d.studentName, d.phone)}
                      >
                        📱 Send SMS
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
