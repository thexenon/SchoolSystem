import React, { useState } from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { ATTENDANCE_ANALYTICS, STAFF_ANALYTICS } from "./reportsData";
import "./AttendanceReports.css";

export default function AttendanceReports() {
  const [selectedTerm, setSelectedTerm] = useState("Term 1");

  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="Attendance & Presence Summary Report"
        subtitle="Executive attendance metrics, weekday compliance trends, and excused vs unexcused analysis"
      />

      <main className="reports-main-content">
        {/* Printable Header */}
        <div className="print-official-header print-only">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <h3>OFFICIAL STUDENT & STAFF ATTENDANCE AUDIT</h3>
          <p>Reporting Period: {ATTENDANCE_ANALYTICS.term} • Total School Days: {ATTENDANCE_ANALYTICS.totalSchoolDays}</p>
        </div>

        {/* Executive KPI Summary */}
        <section className="reports-kpi-grid">
          <div className="report-kpi-card">
            <span className="kpi-icon">🎒</span>
            <div className="kpi-body">
              <span className="kpi-title">Student Attendance Rate</span>
              <h3 className="kpi-stat text-cyan">{ATTENDANCE_ANALYTICS.studentOverallRate}</h3>
              <span className="kpi-extra">Avg. 8 Absences / Day across 865 Students</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">👨‍🏫</span>
            <div className="kpi-body">
              <span className="kpi-title">Staff Faculty Attendance</span>
              <h3 className="kpi-stat text-emerald">{ATTENDANCE_ANALYTICS.staffOverallRate}</h3>
              <span className="kpi-extra">76 Certified Staff Members Monitored</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">📅</span>
            <div className="kpi-body">
              <span className="kpi-title">Academic Days Elapsed</span>
              <h3 className="kpi-stat">52 Days</h3>
              <span className="kpi-extra">{ATTENDANCE_ANALYTICS.term} Target: 65 Days</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">⚠️</span>
            <div className="kpi-body">
              <span className="kpi-title">Unexcused Rate</span>
              <h3 className="kpi-stat text-cyan">0.8%</h3>
              <span className="kpi-extra">Automated SMS Triggered to Guardians</span>
            </div>
          </div>
        </section>

        {/* Weekly Day-by-Day Trend */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📈 Weekly Daily Presence Trends (Student Body)</h2>
            <span className="badge-academic">{ATTENDANCE_ANALYTICS.term}</span>
          </div>

          <div className="weekday-trend-grid">
            {ATTENDANCE_ANALYTICS.dailyTrend.map((d) => (
              <div key={d.day} className="weekday-card">
                <div className="weekday-top">
                  <span className="day-name">{d.day}</span>
                  <span className="day-rate text-cyan">{d.rate}</span>
                </div>
                <div className="progress-bar-bg">
                  <div
                    className="progress-bar-fill"
                    style={{ width: d.rate }}
                  ></div>
                </div>
                <div className="weekday-details">
                  <span>Present: <strong>{d.present}</strong></span>
                  <span>Absent: <strong className="text-red">{d.absent}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Cohort Level Breakdown */}
        <div className="reports-dual-grid">
          {/* Senior High Cohorts */}
          <section className="reports-section-card">
            <div className="section-card-header">
              <h2>🎓 Cohort Attendance Breakdown</h2>
            </div>

            <div className="table-responsive">
              <table className="report-data-table">
                <thead>
                  <tr>
                    <th>Class / Cohort</th>
                    <th>Attendance Rate</th>
                    <th>Excused</th>
                    <th>Unexcused</th>
                  </tr>
                </thead>
                <tbody>
                  {ATTENDANCE_ANALYTICS.cohortAttendance.map((c) => (
                    <tr key={c.cohort}>
                      <td><strong>{c.cohort}</strong></td>
                      <td><span className="text-emerald font-bold">{c.rate}</span></td>
                      <td>{c.excused} Medical/Official</td>
                      <td><span className="unexcused-count">{c.unexcused}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Staff Department Attendance */}
          <section className="reports-section-card">
            <div className="section-card-header">
              <h2>👨‍🏫 Faculty Attendance by Department</h2>
            </div>

            <div className="table-responsive">
              <table className="report-data-table">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Head of Dept</th>
                    <th>Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {STAFF_ANALYTICS.departmentBreakdown.map((dept) => (
                    <tr key={dept.department}>
                      <td><strong>{dept.department}</strong></td>
                      <td className="text-muted">{dept.hod}</td>
                      <td><span className="text-cyan font-bold">{dept.attendanceRate}</span></td>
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
