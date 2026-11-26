import React, { useState } from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { ENROLLMENT_ANALYTICS } from "./reportsData";
import "./EnrollmentReports.css";

export default function EnrollmentReports() {
  const [selectedCampus, setSelectedCampus] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");

  const filteredCohorts = ENROLLMENT_ANALYTICS.classCohorts.filter((c) => {
    return true;
  });

  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="Student Enrollment & Demographics Report"
        subtitle="Comprehensive census analysis by class, education level, campus facility, and boarding status"
      />

      <main className="reports-main-content">
        {/* Printable Header */}
        <div className="print-official-header print-only">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <h3>OFFICIAL STUDENT ENROLLMENT & DEMOGRAPHICS AUDIT REPORT</h3>
          <p>Academic Year: {ENROLLMENT_ANALYTICS.academicYear} • Generated: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Executive KPI Summary */}
        <section className="reports-kpi-grid">
          <div className="report-kpi-card">
            <span className="kpi-icon">🎓</span>
            <div className="kpi-body">
              <span className="kpi-title">Total Active Students</span>
              <h3 className="kpi-stat text-cyan">{ENROLLMENT_ANALYTICS.totalEnrolled}</h3>
              <span className="kpi-extra">{ENROLLMENT_ANALYTICS.utilizationRate} of {ENROLLMENT_ANALYTICS.capacity} Capacity</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🚻</span>
            <div className="kpi-body">
              <span className="kpi-title">Gender Distribution</span>
              <h3 className="kpi-stat">{ENROLLMENT_ANALYTICS.maleCount} 👦 / {ENROLLMENT_ANALYTICS.femaleCount} 👧</h3>
              <span className="kpi-extra">51.1% Boys • 48.9% Girls</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🛏️</span>
            <div className="kpi-body">
              <span className="kpi-title">Residential Status</span>
              <h3 className="kpi-stat text-emerald">{ENROLLMENT_ANALYTICS.boardingCount} Boarding</h3>
              <span className="kpi-extra">{ENROLLMENT_ANALYTICS.dayCount} Day Scholars (59.2% Resident)</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🏛️</span>
            <div className="kpi-body">
              <span className="kpi-title">Multi-Campus Total</span>
              <h3 className="kpi-stat">2 Campuses</h3>
              <span className="kpi-extra">Airport & Legon Facilities</span>
            </div>
          </div>
        </section>

        {/* Campus Facilities Breakdown */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>🏢 Campus Distribution & Capacity Utilization</h2>
            <span className="badge-academic">{ENROLLMENT_ANALYTICS.academicYear}</span>
          </div>

          <div className="campus-cards-grid">
            {ENROLLMENT_ANALYTICS.campusBreakdown.map((camp) => (
              <div key={camp.campus} className="campus-stat-item">
                <div className="campus-top">
                  <h4>{camp.campus}</h4>
                  <span className="campus-rate">{camp.rate} Full</span>
                </div>
                <div className="progress-bar-bg">
                  <div
                    className="progress-bar-fill"
                    style={{ width: camp.rate }}
                  ></div>
                </div>
                <div className="campus-foot">
                  <span>Enrolled: <strong>{camp.enrolled} Students</strong></span>
                  <span>Target Capacity: {camp.capacity}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Education Levels & Stream Analysis */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📚 Enrollment by Academic Department & Education Level</h2>
          </div>

          <div className="table-responsive">
            <table className="report-data-table">
              <thead>
                <tr>
                  <th>Education Tier</th>
                  <th>Total Enrolled</th>
                  <th>Boys</th>
                  <th>Girls</th>
                  <th>Boarding Scholars</th>
                  <th>Day Scholars</th>
                  <th>Proportion</th>
                </tr>
              </thead>
              <tbody>
                {ENROLLMENT_ANALYTICS.levelBreakdown.map((tier) => (
                  <tr key={tier.level}>
                    <td className="level-name-cell">
                      <strong>{tier.level}</strong>
                    </td>
                    <td className="text-cyan font-bold">{tier.enrolled}</td>
                    <td>{tier.boys}</td>
                    <td>{tier.girls}</td>
                    <td className="text-emerald">{tier.boarding}</td>
                    <td>{tier.enrolled - tier.boarding}</td>
                    <td>
                      <span className="share-pill">
                        {((tier.enrolled / ENROLLMENT_ANALYTICS.totalEnrolled) * 100).toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Class Cohort Capacity Ledger */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📋 Senior High Class Divisions & Stream Utilization</h2>
          </div>

          <div className="table-responsive">
            <table className="report-data-table">
              <thead>
                <tr>
                  <th>Class Code</th>
                  <th>Division Name</th>
                  <th>Academic Stream</th>
                  <th>Current Headcount</th>
                  <th>Max Capacity</th>
                  <th>Fill Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredCohorts.map((cls) => (
                  <tr key={cls.classId}>
                    <td><code>{cls.classId}</code></td>
                    <td><strong>{cls.name}</strong></td>
                    <td><span className="stream-badge">{cls.stream}</span></td>
                    <td className="font-bold">{cls.count}</td>
                    <td>{cls.max}</td>
                    <td>
                      <span className={`status-badge status-${cls.status.toLowerCase()}`}>
                        {cls.status === "Full" ? "🛑 Full / Closed" : "🟢 Open Seats"}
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
