import React from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { STAFF_ANALYTICS } from "./reportsData";
import "./StaffReports.css";

export default function StaffReports() {
  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="Staff & Human Capital Analytics Report"
        subtitle="Faculty qualifications, departmental staffing ratios, experience metrics, and staff attendance audit"
      />

      <main className="reports-main-content">
        {/* Printable Header */}
        <div className="print-official-header print-only">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <h3>OFFICIAL STAFF & HUMAN CAPITAL AUDIT REPORT</h3>
          <p>Total Certified Staff: {STAFF_ANALYTICS.totalStaff} • Faculty Experience: {STAFF_ANALYTICS.averageTeachingExperience}</p>
        </div>

        {/* Staff KPI Grid */}
        <section className="reports-kpi-grid">
          <div className="report-kpi-card">
            <span className="kpi-icon">👥</span>
            <div className="kpi-body">
              <span className="kpi-title">Total Employed Staff</span>
              <h3 className="kpi-stat text-cyan">{STAFF_ANALYTICS.totalStaff} Members</h3>
              <span className="kpi-extra">100% Certified Personnel</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">👨‍🏫</span>
            <div className="kpi-body">
              <span className="kpi-title">Teaching Faculty</span>
              <h3 className="kpi-stat text-emerald">{STAFF_ANALYTICS.teachingFaculty} Teachers</h3>
              <span className="kpi-extra">1 : 16.6 Teacher-to-Student Ratio</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">👔</span>
            <div className="kpi-body">
              <span className="kpi-title">Administrative Staff</span>
              <h3 className="kpi-stat">{STAFF_ANALYTICS.administrativeStaff} Staff</h3>
              <span className="kpi-extra">Bursary, Admissions & Registry</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🎖️</span>
            <div className="kpi-body">
              <span className="kpi-title">Average Experience</span>
              <h3 className="kpi-stat text-cyan">{STAFF_ANALYTICS.averageTeachingExperience}</h3>
              <span className="kpi-extra">Senior Academic Leadership</span>
            </div>
          </div>
        </section>

        {/* Qualification Matrix */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>🎓 Academic Qualifications & Credential Profile</h2>
          </div>

          <div className="qualification-grid">
            {STAFF_ANALYTICS.qualificationProfile.map((q) => (
              <div key={q.level} className="qualification-card">
                <span className="qual-share text-cyan">{q.share}</span>
                <h4 className="qual-level">{q.level}</h4>
                <span className="qual-count">{q.count} Faculty Members</span>
              </div>
            ))}
          </div>
        </section>

        {/* Department Roster Table */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>🏛️ Academic Departments & Faculty Roster</h2>
          </div>

          <div className="table-responsive">
            <table className="report-data-table">
              <thead>
                <tr>
                  <th>Academic Department</th>
                  <th>Faculty Headcount</th>
                  <th>Head of Department (HOD)</th>
                  <th>Attendance Compliance</th>
                  <th>Supervision Status</th>
                </tr>
              </thead>
              <tbody>
                {STAFF_ANALYTICS.departmentBreakdown.map((dept) => (
                  <tr key={dept.department}>
                    <td><strong>{dept.department}</strong></td>
                    <td className="text-cyan font-bold">{dept.faculty} Instructors</td>
                    <td className="text-muted">{dept.hod}</td>
                    <td className="text-emerald font-bold">{dept.attendanceRate}</td>
                    <td>
                      <span className="status-badge status-open">✓ Active Term Cadre</span>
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
