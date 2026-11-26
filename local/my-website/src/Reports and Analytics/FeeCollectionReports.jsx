import React from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { FEE_COLLECTION_ANALYTICS } from "./reportsData";
import "./FeeCollectionReports.css";

export default function FeeCollectionReports() {
  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="Fee Collections & Revenue Statement"
        subtitle="Financial collections analysis, bursary cashflow, and payment gateway breakdowns in Ghanaian Cedi (GH₵)"
      />

      <main className="reports-main-content">
        {/* Printable Header */}
        <div className="print-official-header print-only">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <h3>OFFICIAL BURSARY FEE COLLECTION & REVENUE AUDIT</h3>
          <p>Reporting Term: {FEE_COLLECTION_ANALYTICS.term} • Currency Standard: Ghanaian Cedi (GH₵)</p>
        </div>

        {/* Financial KPI Summary */}
        <section className="reports-kpi-grid">
          <div className="report-kpi-card">
            <span className="kpi-icon">💰</span>
            <div className="kpi-body">
              <span className="kpi-title">Total Tuition Billed</span>
              <h3 className="kpi-stat text-cyan">GH₵{FEE_COLLECTION_ANALYTICS.totalBilledCedi.toLocaleString()}.00</h3>
              <span className="kpi-extra">{FEE_COLLECTION_ANALYTICS.term} Total Invoiced</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">✅</span>
            <div className="kpi-body">
              <span className="kpi-title">Revenue Collected</span>
              <h3 className="kpi-stat text-emerald">GH₵{FEE_COLLECTION_ANALYTICS.totalCollectedCedi.toLocaleString()}.00</h3>
              <span className="kpi-extra">{FEE_COLLECTION_ANALYTICS.collectionRate} Collection Efficiency</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">⏳</span>
            <div className="kpi-body">
              <span className="kpi-title">Pending Collections</span>
              <h3 className="kpi-stat text-cyan">GH₵{FEE_COLLECTION_ANALYTICS.outstandingCedi.toLocaleString()}.00</h3>
              <span className="kpi-extra">Active Term Invoices Outstanding</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🏷️</span>
            <div className="kpi-body">
              <span className="kpi-title">Discounts & Scholarships</span>
              <h3 className="kpi-stat">GH₵{FEE_COLLECTION_ANALYTICS.discountsGrantedCedi.toLocaleString()}.00</h3>
              <span className="kpi-extra">Merit & Sibling Allowances</span>
            </div>
          </div>
        </section>

        {/* Collections Progress Gauge */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📊 Overall Term 1 Revenue Realization</h2>
            <span className="badge-academic">{FEE_COLLECTION_ANALYTICS.collectionRate} Collected</span>
          </div>

          <div className="collection-progress-container">
            <div className="collection-progress-bar">
              <div
                className="collection-fill"
                style={{ width: FEE_COLLECTION_ANALYTICS.collectionRate }}
              ></div>
            </div>
            <div className="collection-milestones">
              <span>Collected: <strong>GH₵{FEE_COLLECTION_ANALYTICS.totalCollectedCedi.toLocaleString()}.00</strong></span>
              <span>Pending Arrears: <strong>GH₵{FEE_COLLECTION_ANALYTICS.outstandingCedi.toLocaleString()}.00</strong></span>
              <span>Total Projected: <strong>GH₵{FEE_COLLECTION_ANALYTICS.totalBilledCedi.toLocaleString()}.00</strong></span>
            </div>
          </div>
        </section>

        {/* Payment Channels & Monthly Inflow Dual Grid */}
        <div className="reports-dual-grid">
          {/* Payment Gateways Breakdown */}
          <section className="reports-section-card">
            <div className="section-card-header">
              <h2>📱 Payment Methods & Channel Share</h2>
            </div>

            <div className="table-responsive">
              <table className="report-data-table">
                <thead>
                  <tr>
                    <th>Payment Channel</th>
                    <th>Transactions</th>
                    <th>Collected (GH₵)</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {FEE_COLLECTION_ANALYTICS.paymentMethodsBreakdown.map((pm) => (
                    <tr key={pm.method}>
                      <td><strong>{pm.method}</strong></td>
                      <td>{pm.txCount} txs</td>
                      <td className="text-emerald font-bold">GH₵{pm.amountCedi.toLocaleString()}.00</td>
                      <td><span className="share-pill">{pm.share}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Monthly Inflow Trends */}
          <section className="reports-section-card">
            <div className="section-card-header">
              <h2>📅 Monthly Revenue Cash Inflow</h2>
            </div>

            <div className="table-responsive">
              <table className="report-data-table">
                <thead>
                  <tr>
                    <th>Billing Month</th>
                    <th>Total Inflow (GH₵)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {FEE_COLLECTION_ANALYTICS.monthlyInflow.map((m) => (
                    <tr key={m.month}>
                      <td><strong>{m.month}</strong></td>
                      <td className="text-cyan font-bold">{m.formatted}</td>
                      <td><span className="status-badge status-open">✓ Reconciled</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
