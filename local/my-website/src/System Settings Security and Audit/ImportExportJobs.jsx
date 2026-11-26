import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getImportExportJobs, addImportExportJob, recordAuditLog } from "./securitySettingsData";
import { apiGetImportExportJobs, apiCreateImportExportJob } from "../api/apiClient";
import "./ImportExportJobs.css";

export default function ImportExportJobs() {
  const [jobs, setJobs] = useState(getImportExportJobs);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [showImportModal, setShowImportModal] = useState(false);
  const [targetEntity, setTargetEntity] = useState("Student Enrollment Register");
  const [fileName, setFileName] = useState("");
  const [recordCountInput, setRecordCountInput] = useState(150);
  const [selectedErrorJob, setSelectedErrorJob] = useState(null);

  useEffect(() => {
    const handleUpdate = () => {
      setJobs(getImportExportJobs());
    };
    window.addEventListener("schoolerp_settings_updated", handleUpdate);
    return () => window.removeEventListener("schoolerp_settings_updated", handleUpdate);
  }, []);

  const filteredJobs = jobs.filter((j) => {
    if (typeFilter === "ALL") return true;
    return j.type.toUpperCase() === typeFilter;
  });

  const handleLaunchImport = async (e) => {
    e.preventDefault();
    const finalFileName = fileName.trim() || `${targetEntity.replace(/\s+/g, "_")}_Upload_${Date.now()}.csv`;
    const recCount = Number(recordCountInput) || 100;

    const newJob = {
      type: "Import",
      target: targetEntity,
      fileName: finalFileName,
      recordCount: recCount,
      successfulCount: recCount,
      failedCount: 0,
      initiatedBy: "Current Administrator",
      status: "Completed",
      errorLog: null,
    };

    const updated = addImportExportJob(newJob);
    setJobs(updated);
    await apiCreateImportExportJob(newJob);

    recordAuditLog({
      userName: "Current Administrator",
      userRole: "School Administrator",
      module: "Import and Export Jobs",
      action: "BULK_IMPORT",
      target: targetEntity,
      ipAddress: "197.251.132.45",
      details: `Processed batch import of ${recCount} rows from file ${finalFileName}.`,
      severity: "Medium",
    });

    setShowImportModal(false);
    setFileName("");
    setRecordCountInput(150);
  };

  const handleDownloadSampleTemplate = () => {
    const sampleCsv = "StudentID,FirstName,LastName,ClassLevel,Gender,DateOfBirth,ParentPhone,GuardianEmail\nACH-2026-0101,Kwame,Appiah,Form 1 Science,Male,2010-04-12,+233244123456,parent.appiah@gmail.com\nACH-2026-0102,Ama,Serwaa,Form 1 General Arts,Female,2010-08-25,+233208765432,ama.guardian@yahoo.com";
    const blob = new Blob([sampleCsv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "student_enrollment_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalJobs = jobs.length;
  const totalImports = jobs.filter((j) => j.type === "Import").length;
  const totalExports = jobs.filter((j) => j.type === "Export").length;
  const failedJobs = jobs.filter((j) => j.failedCount > 0).length;

  return (
    <div className="import-export-page">
      <SecuritySettingsNav
        title="Import & Export Job Tracker"
        subtitle="Monitors bulk CSV data imports, automated report exports, error manifests and background queues"
        onActionClick={() => setShowImportModal(true)}
        actionLabel="Launch Import Wizard"
        actionIcon="📤"
      />

      <main className="import-export-container">
        {/* KPI Strip */}
        <div className="job-kpi-deck">
          <div className="job-kpi-card">
            <span className="kpi-label">Total Jobs Logged</span>
            <span className="kpi-val">{totalJobs}</span>
            <span className="kpi-sub">Bulk Operations</span>
          </div>
          <div className="job-kpi-card">
            <span className="kpi-label">Bulk Imports</span>
            <span className="kpi-val kpi-import">{totalImports}</span>
            <span className="kpi-sub">Students, Staff & Assets</span>
          </div>
          <div className="job-kpi-card">
            <span className="kpi-label">Data Exports</span>
            <span className="kpi-val kpi-export">{totalExports}</span>
            <span className="kpi-sub">Financials, WAEC & Marks</span>
          </div>
          <div className="job-kpi-card">
            <span className="kpi-label">Jobs with Partial Failures</span>
            <span className="kpi-val kpi-warn">{failedJobs}</span>
            <span className="kpi-sub">Row Validation Warnings</span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="job-toolbar">
          <div className="type-toggle-group">
            <button
              type="button"
              className={`toggle-btn ${typeFilter === "ALL" ? "active" : ""}`}
              onClick={() => setTypeFilter("ALL")}
            >
              All Jobs
            </button>
            <button
              type="button"
              className={`toggle-btn ${typeFilter === "IMPORT" ? "active" : ""}`}
              onClick={() => setTypeFilter("IMPORT")}
            >
              📥 Imports Only
            </button>
            <button
              type="button"
              className={`toggle-btn ${typeFilter === "EXPORT" ? "active" : ""}`}
              onClick={() => setTypeFilter("EXPORT")}
            >
              📤 Exports Only
            </button>
          </div>

          <div className="job-actions-right">
            <button
              type="button"
              className="btn-download-template"
              onClick={handleDownloadSampleTemplate}
              title="Download preformatted CSV structure"
            >
              📋 Download CSV Template
            </button>
            <button
              type="button"
              className="btn-launch-import"
              onClick={() => setShowImportModal(true)}
            >
              + Upload & Process CSV
            </button>
          </div>
        </div>

        {/* Jobs Table */}
        <div className="job-table-wrapper">
          <table className="job-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Type</th>
                <th>Target Dataset</th>
                <th>File Name</th>
                <th>Records</th>
                <th>Success</th>
                <th>Failed</th>
                <th>Initiated By</th>
                <th>Timestamp</th>
                <th>Status</th>
                <th>Errors</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={11} className="no-records-cell">
                    No import or export jobs match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <tr key={job.id}>
                    <td className="cell-code">{job.id}</td>
                    <td>
                      <span className={`badge-type type-${job.type.toLowerCase()}`}>
                        {job.type === "Import" ? "📥 Import" : "📤 Export"}
                      </span>
                    </td>
                    <td className="cell-target">
                      <strong>{job.target}</strong>
                    </td>
                    <td className="cell-filename">{job.fileName}</td>
                    <td className="cell-num">{job.recordCount}</td>
                    <td className="cell-num kpi-import">{job.successfulCount}</td>
                    <td className="cell-num">
                      {job.failedCount > 0 ? (
                        <span className="text-fail-count">{job.failedCount}</span>
                      ) : (
                        <span className="text-zero">0</span>
                      )}
                    </td>
                    <td className="cell-author">{job.initiatedBy}</td>
                    <td className="cell-time">{job.timestamp}</td>
                    <td>
                      <span className="status-pill-completed">✓ {job.status}</span>
                    </td>
                    <td>
                      {job.errorLog ? (
                        <button
                          type="button"
                          className="btn-view-errors"
                          onClick={() => setSelectedErrorJob(job)}
                        >
                          ⚠️ View ({job.failedCount})
                        </button>
                      ) : (
                        <span className="text-clean">None</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* New Import Modal */}
      {showImportModal && (
        <div className="job-modal-overlay">
          <div className="job-modal-card">
            <div className="modal-top">
              <h3>Bulk Data Import Wizard</h3>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowImportModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLaunchImport}>
              <div className="form-group-job">
                <label>Select Target Database Entity *</label>
                <select
                  value={targetEntity}
                  onChange={(e) => setTargetEntity(e.target.value)}
                >
                  <option value="Student Enrollment Register">Student Enrollment Register (Freshers/Transfers)</option>
                  <option value="Staff & Faculty Directory">Staff & Faculty Personnel Register</option>
                  <option value="Term Fee Structure Invoices">Term Fee Structure & Invoices (GH₵)</option>
                  <option value="Inventory Assets & Equipment">Lab Equipment & Campus Asset Barcodes</option>
                  <option value="Examination Marks Upload">Mid-Term & End-of-Term Assessment Marks</option>
                </select>
              </div>

              <div className="form-group-job">
                <label>File Upload Name (CSV) *</label>
                <input
                  type="text"
                  placeholder="e.g. 2026_Term1_Student_Enrollment.csv"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                />
              </div>

              <div className="form-group-job">
                <label>Simulated Row Count</label>
                <input
                  type="number"
                  min={1}
                  max={2000}
                  value={recordCountInput}
                  onChange={(e) => setRecordCountInput(e.target.value)}
                />
              </div>

              <div className="upload-dropzone">
                <span className="dropzone-icon">📁</span>
                <p>Drag and drop CSV spreadsheet here, or click to browse</p>
                <small>Supported formats: UTF-8 Encoded .CSV, .TSV</small>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowImportModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit-import">
                  ⚡ Validate & Ingest Records
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Error Inspection Modal */}
      {selectedErrorJob && (
        <div className="job-modal-overlay" onClick={() => setSelectedErrorJob(null)}>
          <div className="job-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <h3>Import Validation Error Manifest</h3>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setSelectedErrorJob(null)}
              >
                ✕
              </button>
            </div>
            <div className="error-manifest-box">
              <p>
                <strong>Job:</strong> {selectedErrorJob.id} ({selectedErrorJob.fileName})
              </p>
              <div className="error-log-display">
                <code>{selectedErrorJob.errorLog}</code>
              </div>
              <p className="error-advice">
                💡 Other rows ({selectedErrorJob.successfulCount}) were successfully committed to the database. Fix the flagged errors above and upload an incremental correction batch.
              </p>
            </div>
            <div className="modal-footer-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setSelectedErrorJob(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
