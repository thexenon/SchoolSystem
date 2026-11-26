import React from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { ADMISSIONS_ANALYTICS } from "./reportsData";
import "./AdmissionsReports.css";

export default function AdmissionsReports() {
  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="Admissions Funnel & Enrollment Yield Report"
        subtitle="Prospective candidate metrics, acceptance rates, BECE aggregate cutoffs, and conversion analytics"
      />

      <main className="reports-main-content">
        {/* Printable Header */}
        <div className="print-official-header print-only">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <h3>OFFICIAL ADMISSIONS & APPLICATION AUDIT REPORT</h3>
          <p>Academic Cohort: {ADMISSIONS_ANALYTICS.academicYear} • Yield Rate: {ADMISSIONS_ANALYTICS.yieldEnrollmentRate}</p>
        </div>

        {/* Admissions Funnel KPIs */}
        <section className="reports-kpi-grid">
          <div className="report-kpi-card">
            <span className="kpi-icon">📝</span>
            <div className="kpi-body">
              <span className="kpi-title">Total Applications</span>
              <h3 className="kpi-stat text-cyan">{ADMISSIONS_ANALYTICS.totalApplications} Applicants</h3>
              <span className="kpi-extra">GH₵{ADMISSIONS_ANALYTICS.totalApplicationFeesCedi.toLocaleString()}.00 in Application Fees</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🎯</span>
            <div className="kpi-body">
              <span className="kpi-title">Offers of Admission</span>
              <h3 className="kpi-stat text-emerald">{ADMISSIONS_ANALYTICS.acceptedCandidates} Accepted</h3>
              <span className="kpi-extra">{ADMISSIONS_ANALYTICS.acceptanceRate} Competitive Acceptance Rate</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🎉</span>
            <div className="kpi-body">
              <span className="kpi-title">Enrolled Freshmen</span>
              <h3 className="kpi-stat text-cyan">{ADMISSIONS_ANALYTICS.enrolledStudents} Enrolled</h3>
              <span className="kpi-extra">{ADMISSIONS_ANALYTICS.yieldEnrollmentRate} Yield Conversion Ratio</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">📊</span>
            <div className="kpi-body">
              <span className="kpi-title">BECE Mean Cut-Off</span>
              <h3 className="kpi-stat">Aggregate 8</h3>
              <span className="kpi-extra">Excellence in Core Subjects</span>
            </div>
          </div>
        </section>

        {/* Visual Conversion Funnel */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📈 Admissions Progression & Conversion Funnel</h2>
            <span className="badge-academic">{ADMISSIONS_ANALYTICS.academicYear}</span>
          </div>

          <div className="admissions-funnel-strip">
            <div className="funnel-stage stage-1">
              <span className="stage-step">Stage 1</span>
              <h4>Applications Submitted</h4>
              <h3 className="stage-num">{ADMISSIONS_ANALYTICS.totalApplications}</h3>
              <span className="stage-pct">100% Top of Funnel</span>
            </div>

            <div className="funnel-arrow">➔</div>

            <div className="funnel-stage stage-2">
              <span className="stage-step">Stage 2</span>
              <h4>Accepted Candidates</h4>
              <h3 className="stage-num text-emerald">{ADMISSIONS_ANALYTICS.acceptedCandidates}</h3>
              <span className="stage-pct">{ADMISSIONS_ANALYTICS.acceptanceRate} Selective Yield</span>
            </div>

            <div className="funnel-arrow">➔</div>

            <div className="funnel-stage stage-3">
              <span className="stage-step">Stage 3</span>
              <h4>Deposit Paid & Confirmed</h4>
              <h3 className="stage-num text-cyan">{ADMISSIONS_ANALYTICS.enrolledStudents}</h3>
              <span className="stage-pct">{ADMISSIONS_ANALYTICS.yieldEnrollmentRate} Final Enrollment</span>
            </div>
          </div>
        </section>

        {/* Academic Stream Breakdown */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📚 Senior High Admissions Intake by Academic Stream</h2>
          </div>

          <div className="table-responsive">
            <table className="report-data-table">
              <thead>
                <tr>
                  <th>Academic Stream</th>
                  <th>Average BECE Aggregate</th>
                  <th>Target Intake Quota</th>
                  <th>Admitted & Enrolled</th>
                  <th>Quota Utilization</th>
                </tr>
              </thead>
              <tbody>
                {ADMISSIONS_ANALYTICS.beceAggregateAverages.map((str) => (
                  <tr key={str.stream}>
                    <td><strong>{str.stream}</strong></td>
                    <td className="text-cyan font-bold">Aggregate {str.avgAggregate}</td>
                    <td>{str.targetIntake} Seats</td>
                    <td className="text-emerald font-bold">{str.admitted} Students</td>
                    <td>
                      <span className="rating-pill">
                        {((str.admitted / str.targetIntake) * 100).toFixed(0)}% Capacity Met
                      </span>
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
