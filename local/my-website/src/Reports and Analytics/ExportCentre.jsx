import React, { useState } from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { EXPORT_PRESETS } from "./reportsData";
import "./ExportCentre.css";

export default function ExportCentre() {
  const [searchTerm, setSearchTerm] = useState("");
  const [feedback, setFeedback] = useState("");
  const [exportHistory, setExportHistory] = useState([
    {
      id: "JOB-2026-901",
      title: "Master Student Register 2026/2027",
      format: "CSV",
      rows: 865,
      timestamp: "2026-11-26 09:20",
      user: "Admin (Principal)",
      status: "Completed",
    },
    {
      id: "JOB-2026-902",
      title: "Term 1 Financial Revenue & Cash Flow Statement",
      format: "Excel (.xlsx)",
      rows: 632,
      timestamp: "2026-11-26 08:30",
      user: "Mr. Kwadwo Agyeman (Bursar)",
      status: "Completed",
    },
  ]);

  const handleDownload = (preset, format) => {
    // Generate real CSV download
    if (format === "CSV") {
      const csvContent =
        "data:text/csv;charset=utf-8," +
        "ID,Name,Grade,Stream,Status,FeesPaid,GPA\n" +
        "STU-SMIA-042,Abena Mansa Prempeh,Grade 10-A,General Science,Active,GH₵2500.00,3.92\n" +
        "STU-SMIA-043,Kofi Boateng Frimpong,Grade 11-A,General Science,Active,GH₵1800.00,3.88\n" +
        "STU-SMIA-044,Miriam Sutherland,Grade 10-A,General Arts,Active,GH₵2500.00,3.75\n";

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${preset.title.replace(/\s+/g, "_")}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    const newJob = {
      id: `JOB-2026-${Date.now().toString().slice(-3)}`,
      title: preset.title,
      format: format,
      rows: preset.recordCount,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      user: "Current Administrator",
      status: "Completed",
    };

    setExportHistory([newJob, ...exportHistory]);
    setFeedback(`✓ Export generated and downloaded: "${preset.title}" (${format})!`);
    setTimeout(() => setFeedback(""), 4500);
  };

  const filteredPresets = EXPORT_PRESETS.filter((p) => {
    return (
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="School Data Export Centre"
        subtitle="Download permitted official reports, datasets, and bursary statements in CSV, Excel, or PDF formats"
      />

      <main className="export-main-content">
        {feedback && <div className="comm-banner-alert">{feedback}</div>}

        {/* Security Notice Card */}
        <section className="security-notice-card">
          <div className="notice-icon">🔒</div>
          <div className="notice-text">
            <h4>Data Protection & GDPR / Ghana Data Protection Act Compliance</h4>
            <p>
              Exports generated from this portal contain confidential student records, guardian telephone numbers, and financial transactions. Ensure downloaded files are stored strictly on encrypted institution-authorized workstations.
            </p>
          </div>
        </section>

        {/* Presets Catalog */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📦 Official School Dataset Export Catalog</h2>
            <div className="catalog-search">
              <input
                type="text"
                placeholder="Search export catalogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="presets-grid">
            {filteredPresets.map((preset) => (
              <div key={preset.id} className="preset-card">
                <div className="preset-top">
                  <span className="preset-cat">{preset.category}</span>
                  <span className="preset-size">{preset.sizeApprox}</span>
                </div>
                <h3 className="preset-title">{preset.title}</h3>
                <div className="preset-meta">
                  <span>📊 {preset.recordCount} Records</span>
                  <span>🕒 Last: {preset.lastExported}</span>
                </div>

                <div className="preset-actions">
                  <span className="download-label">Download As:</span>
                  <div className="format-buttons">
                    {preset.formats.map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        className={`btn-download-fmt fmt-${fmt.toLowerCase()}`}
                        onClick={() => handleDownload(preset, fmt)}
                      >
                        {fmt === "CSV" ? "📄 CSV" : fmt === "Excel" ? "📗 Excel" : "📕 PDF"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Export Audit Log Table */}
        <section className="reports-section-card">
          <div className="section-card-header">
            <h2>📜 Data Export Audit Trail</h2>
          </div>

          <div className="table-responsive">
            <table className="report-data-table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Dataset / Report Name</th>
                  <th>Format</th>
                  <th>Records</th>
                  <th>Exported At</th>
                  <th>Initiated By</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {exportHistory.map((job) => (
                  <tr key={job.id}>
                    <td><code>{job.id}</code></td>
                    <td><strong>{job.title}</strong></td>
                    <td><span className="format-pill">{job.format}</span></td>
                    <td>{job.rows}</td>
                    <td className="text-muted">{job.timestamp}</td>
                    <td>{job.user}</td>
                    <td><span className="status-badge status-open">✓ {job.status}</span></td>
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
