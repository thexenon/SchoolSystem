import React from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { ACADEMIC_ANALYTICS } from "./reportsData";
import "./AcademicReports.css";

export default function AcademicReports() {
  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="Academic Performance & Grades Analytics"
        subtitle="Terminal grade distributions, subject performance metrics, and GPA benchmarking"
      />

      <main className="reports-main-content">
        {/* Printable Header */}
        <div className="print-official-header print-only">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <h3>EXECUTIVE ACADEMIC PERFORMANCE & MARKS AUDIT</h3>
          <p>Reporting Period: {ACADEMIC_ANALYTICS.term} • Official Scale: WASSCE / Cambridge GPA 4.0</p>
        </div>

        {/* Executive KPI Grid */}
        <section className="reports-kpi-grid">
          <div className="report-kpi-card">
            <span className="kpi-icon">🌟</span>
            <div className="kpi-body">
              <span className="kpi-title">School Average GPA</span>
              <h3 className="kpi-stat text-cyan">{ACADEMIC_ANALYTICS.schoolAverageGPA} / 4.00</h3>
              <span className="kpi-extra">+0.14 improvement over 2025/2026 Term 3</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🏆</span>
            <div className="kpi-body">
              <span className="kpi-title">Overall Pass Rate</span>
              <h3 className="kpi-stat text-emerald">{ACADEMIC_ANALYTICS.passRate}</h3>
              <span className="kpi-extra">Grade C6 or better across all examinable subjects</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">📝</span>
            <div className="kpi-body">
              <span className="kpi-title">Assessed Students</span>
              <h3 className="kpi-stat">{ACADEMIC_ANALYTICS.totalAssessedStudents}</h3>
              <span className="kpi-extra">Senior High & Junior High Candidates</span>
            </div>
          </div>

          <div className="report-kpi-card">
            <span className="kpi-icon">🥇</span>
            <div className="kpi-body">
              <span className="kpi-title">Distinction Rate (A1)</span>
              <h3 className="kpi-stat text-cyan">39.5%</h3>
              <span className="kpi-extra">342 Students Attained 80%+ Distinction</span>
            </div>
          </div>
        </section>

        {/* Grade Distribution Breakdown */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📊 WASSCE & Cambridge Grade Tier Distribution</h2>
            <span className="badge-academic">{ACADEMIC_ANALYTICS.term}</span>
          </div>

          <div className="grade-distribution-bars">
            {ACADEMIC_ANALYTICS.gradeDistribution.map((item) => (
              <div key={item.grade} className="grade-bar-item">
                <div className="grade-bar-info">
                  <strong>{item.grade}</strong>
                  <span className="grade-tier-label">{item.label}</span>
                  <span className="grade-count">{item.count} Students ({item.percentage})</span>
                </div>
                <div className="progress-bar-bg">
                  <div
                    className="progress-bar-fill"
                    style={{ width: item.percentage }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Subject Performance League Table */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📚 Subject Discipline Performance League</h2>
          </div>

          <div className="table-responsive">
            <table className="report-data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Department Faculty Lead</th>
                  <th>Average Class Score</th>
                  <th>Passing Rate (C6+)</th>
                  <th>Evaluation Rating</th>
                </tr>
              </thead>
              <tbody>
                {ACADEMIC_ANALYTICS.subjectPerformances.map((sub) => (
                  <tr key={sub.subject}>
                    <td><strong>{sub.subject}</strong></td>
                    <td className="text-muted">{sub.teacher}</td>
                    <td className="text-cyan font-bold">{sub.averageScore}%</td>
                    <td className="text-emerald font-bold">{sub.passRate}</td>
                    <td>
                      <span className="rating-pill">
                        {sub.averageScore >= 80 ? "⭐ Outstanding" : "✓ Proficient"}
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
