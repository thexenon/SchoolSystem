import React, { useState, useEffect } from "react";
import ReportsNav from "./ReportsNav";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import { getStoredCustomReports, saveCustomReports } from "./reportsData";
import "./CustomReportBuilder.css";

const DATASETS = [
  "Student Enrollment & Demographics",
  "Academic Examination Results & GPA",
  "Fee Collections & Debtors Ledger",
  "Staff & Faculty Human Resources",
  "Attendance & Gate Access Logs",
  "Admissions & Applications Roster",
];

const AVAILABLE_FIELDS = [
  { id: "studentId", label: "Student ID (e.g. STU-SMIA-042)" },
  { id: "fullName", label: "Full Name" },
  { id: "gradeLevel", label: "Grade Level / Class" },
  { id: "stream", label: "Academic Stream" },
  { id: "gender", label: "Gender" },
  { id: "boardingStatus", label: "Boarding / Day Status" },
  { id: "gpa", label: "Cumulative GPA" },
  { id: "feesPaid", label: "Fees Paid (GH₵)" },
  { id: "arrears", label: "Outstanding Arrears (GH₵)" },
  { id: "attendanceRate", label: "Attendance Compliance %" },
];

export default function CustomReportBuilder() {
  const [savedReports, setSavedReports] = useState([]);
  const [dataset, setDataset] = useState(DATASETS[0]);
  const [reportTitle, setReportTitle] = useState("");
  const [selectedFields, setSelectedFields] = useState([
    "studentId",
    "fullName",
    "gradeLevel",
    "stream",
    "gpa",
    "feesPaid",
  ]);
  const [filterCriteria, setFilterCriteria] = useState("All Active Records");
  const [format, setFormat] = useState("Data Table & CSV Export");
  const [feedback, setFeedback] = useState("");
  const [previewGenerated, setPreviewGenerated] = useState(false);

  useEffect(() => {
    setSavedReports(getStoredCustomReports());
  }, []);

  const handleFieldToggle = (fieldId) => {
    if (selectedFields.includes(fieldId)) {
      if (selectedFields.length === 1) {
        alert("You must include at least one data field in your custom report.");
        return;
      }
      setSelectedFields(selectedFields.filter((f) => f !== fieldId));
    } else {
      setSelectedFields([...selectedFields, fieldId]);
    }
  };

  const handleGeneratePreview = (e) => {
    e.preventDefault();
    setPreviewGenerated(true);
    setFeedback("✓ Custom query compiled and 12 sample records generated below!");
    setTimeout(() => setFeedback(""), 4000);
  };

  const handleSaveReport = () => {
    if (!reportTitle.trim()) {
      alert("Please enter a custom report name before saving.");
      return;
    }

    const newReport = {
      id: `RPT-CUST-${Date.now().toString().slice(-4)}`,
      name: reportTitle,
      dataset: dataset,
      filters: filterCriteria,
      format: format,
      createdDate: new Date().toISOString().split("T")[0],
      frequency: "Manual On-Demand",
    };

    const updated = [newReport, ...savedReports];
    saveCustomReports(updated);
    setSavedReports(updated);

    setFeedback(`✓ Custom report "${reportTitle}" saved to your report templates!`);
    setTimeout(() => setFeedback(""), 4500);
    setReportTitle("");
  };

  return (
    <div className="reports-page-container">
      <SpinningWordsBackground />
      <ReportsNav
        title="Custom Report Builder & Query Studio"
        subtitle="Filter, cross-tabulate, and generate custom school datasets across all academic and financial modules"
      />

      <main className="builder-main-content">
        {feedback && <div className="comm-banner-alert">{feedback}</div>}

        <div className="builder-layout-grid">
          {/* Query Configuration Form */}
          <section className="builder-form-card">
            <div className="section-card-header">
              <h2>🛠️ Configure Custom Query Parameters</h2>
            </div>

            <form onSubmit={handleGeneratePreview} className="builder-form">
              <div className="form-group">
                <label>1. Select Primary School Dataset *</label>
                <select
                  value={dataset}
                  onChange={(e) => setDataset(e.target.value)}
                  className="builder-select"
                >
                  {DATASETS.map((ds) => (
                    <option key={ds} value={ds}>
                      {ds}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>2. Choose Fields to Include ({selectedFields.length} Selected) *</label>
                <div className="fields-checkbox-grid">
                  {AVAILABLE_FIELDS.map((f) => {
                    const isChecked = selectedFields.includes(f.id);
                    return (
                      <label key={f.id} className={`field-checkbox-pill ${isChecked ? "active" : ""}`}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleFieldToggle(f.id)}
                        />
                        <span>{f.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>3. Filter Rule</label>
                  <select
                    value={filterCriteria}
                    onChange={(e) => setFilterCriteria(e.target.value)}
                    className="builder-select"
                  >
                    <option value="All Active Records">All Active Records</option>
                    <option value="General Science Students Only">General Science Students Only</option>
                    <option value="Boarding Students Only">Boarding Students Only</option>
                    <option value="Outstanding Arrears > GH₵0.00">Outstanding Arrears &gt; GH₵0.00</option>
                    <option value="GPA >= 3.50 (Honors)">GPA &gt;= 3.50 (Honors)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>4. Default Export Format</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="builder-select"
                  >
                    <option value="Data Table & CSV Export">Data Table &amp; CSV Export</option>
                    <option value="Excel Spreadsheet (.xlsx)">Excel Spreadsheet (.xlsx)</option>
                    <option value="Executive Printable PDF">Executive Printable PDF</option>
                  </select>
                </div>
              </div>

              <div className="builder-actions-strip">
                <button type="submit" className="btn-run-query">
                  ▶️ Execute Query & Preview
                </button>
              </div>
            </form>
          </section>

          {/* Saved Custom Reports Sidebar */}
          <aside className="builder-sidebar-card">
            <div className="section-card-header">
              <h3>Saved Query Presets</h3>
              <span className="badge-academic">{savedReports.length}</span>
            </div>

            <div className="saved-reports-list">
              {savedReports.map((r) => (
                <div key={r.id} className="saved-report-item">
                  <h4>{r.name}</h4>
                  <div className="saved-meta">
                    <span>{r.dataset}</span>
                    <span>{r.format}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-load-query"
                    onClick={() => {
                      setReportTitle(r.name);
                      setDataset(r.dataset);
                      setPreviewGenerated(true);
                    }}
                  >
                    Load Query
                  </button>
                </div>
              ))}
            </div>

            <div className="save-current-box">
              <label>Save Current Query as Preset:</label>
              <div className="save-input-group">
                <input
                  type="text"
                  placeholder="e.g. Science Boarding Arrears"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                />
                <button type="button" onClick={handleSaveReport} className="btn-save-preset">
                  💾 Save
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Live Query Results Table */}
        {previewGenerated && (
          <section className="reports-section-card query-results-card">
            <div className="section-card-header">
              <h2>📋 Live Query Results Preview ({dataset})</h2>
              <div className="results-actions no-print">
                <button
                  type="button"
                  className="btn-download-csv"
                  onClick={() => alert("Downloading generated CSV file...")}
                >
                  📥 Export as CSV
                </button>
                <button
                  type="button"
                  className="reports-print-btn"
                  onClick={() => window.print()}
                >
                  🖨️ Print Results
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table className="report-data-table">
                <thead>
                  <tr>
                    {selectedFields.map((fId) => {
                      const f = AVAILABLE_FIELDS.find((x) => x.id === fId);
                      return <th key={fId}>{f ? f.label : fId}</th>;
                    })}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      studentId: "STU-SMIA-042",
                      fullName: "Abena Mansa Prempeh",
                      gradeLevel: "Grade 10-A",
                      stream: "General Science",
                      gender: "Female",
                      boardingStatus: "Boarding Student",
                      gpa: "3.92",
                      feesPaid: "GH₵2,500.00",
                      arrears: "GH₵0.00",
                      attendanceRate: "99.1%",
                    },
                    {
                      studentId: "STU-SMIA-043",
                      fullName: "Kofi Boateng Frimpong",
                      gradeLevel: "Grade 11-A",
                      stream: "General Science",
                      gender: "Male",
                      boardingStatus: "Day Student",
                      gpa: "3.88",
                      feesPaid: "GH₵1,800.00",
                      arrears: "GH₵0.00",
                      attendanceRate: "98.5%",
                    },
                    {
                      studentId: "STU-SMIA-044",
                      fullName: "Miriam Sutherland",
                      gradeLevel: "Grade 10-A",
                      stream: "General Arts",
                      gender: "Female",
                      boardingStatus: "Boarding Student",
                      gpa: "3.75",
                      feesPaid: "GH₵2,500.00",
                      arrears: "GH₵0.00",
                      attendanceRate: "97.8%",
                    },
                    {
                      studentId: "STU-SMIA-065",
                      fullName: "Kwesi Appiah Boateng",
                      gradeLevel: "Grade 11-B",
                      stream: "Business Studies",
                      gender: "Male",
                      boardingStatus: "Boarding Student",
                      gpa: "3.42",
                      feesPaid: "GH₵1,200.00",
                      arrears: "GH₵4,200.00",
                      attendanceRate: "95.0%",
                    },
                  ].map((row, idx) => (
                    <tr key={idx}>
                      {selectedFields.map((fId) => (
                        <td key={fId}>
                          {fId === "arrears" && row[fId] !== "GH₵0.00" ? (
                            <span className="text-red font-bold">{row[fId]}</span>
                          ) : fId === "gpa" ? (
                            <span className="text-cyan font-bold">{row[fId]}</span>
                          ) : (
                            row[fId] || "—"
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
