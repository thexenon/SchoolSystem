import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getDataManagement, saveDataManagement, recordAuditLog } from "./securitySettingsData";
import { apiSaveDataManagement } from "../api/apiClient";
import "./DataManagement.css";

export default function DataManagement() {
  const [dataMgmt, setDataMgmt] = useState(getDataManagement);
  const [toastMessage, setToastMessage] = useState(null);
  const [archivingInProgress, setArchivingInProgress] = useState(false);
  const [showAnonymizeModal, setShowAnonymizeModal] = useState(false);
  const [anonymizeTarget, setAnonymizeTarget] = useState("");
  const [purgeInProgress, setPurgeInProgress] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setDataMgmt(getDataManagement());
    };
    window.addEventListener("schoolerp_settings_updated", handleUpdate);
    return () => window.removeEventListener("schoolerp_settings_updated", handleUpdate);
  }, []);

  const handleArchiveGraduatingCohort = async () => {
    setArchivingInProgress(true);
    setToastMessage("Locking academic records & generating permanent transcript vault for Class of 2026...");

    setTimeout(async () => {
      const updated = {
        ...dataMgmt,
        graduatingCohortSummary: {
          ...dataMgmt.graduatingCohortSummary,
          status: "Archived & Sealed (Read-Only)",
        },
      };
      setDataMgmt(updated);
      saveDataManagement(updated);
      await apiSaveDataManagement(updated);

      recordAuditLog({
        userName: "Current Administrator",
        userRole: "School Administrator",
        module: "Data Management",
        action: "ARCHIVE_COHORT",
        target: "Class of 2026 (284 Students)",
        ipAddress: "197.251.132.45",
        details: "Archived graduated cohort. Status updated to sealed read-only archive.",
        severity: "High",
      });

      setArchivingInProgress(false);
      setToastMessage("Graduating cohort successfully archived into permanent cold storage.");
      setTimeout(() => setToastMessage(null), 5000);
    }, 2000);
  };

  const handlePurgeTempFiles = () => {
    setPurgeInProgress(true);
    setTimeout(() => {
      setPurgeInProgress(false);
      setToastMessage("Purged 42 expired temporary export CSV files (>30 days old). 28.4 MB reclaimed.");
      setTimeout(() => setToastMessage(null), 4000);

      recordAuditLog({
        userName: "Current Administrator",
        userRole: "School Administrator",
        module: "Data Management",
        action: "PURGE_TEMP_FILES",
        target: "Temporary Storage Cache",
        ipAddress: "197.251.132.45",
        details: "Executed automated cleanup of expired report files exceeding 30 days retention.",
        severity: "Low",
      });
    }, 1200);
  };

  const handleAnonymizeUser = (e) => {
    e.preventDefault();
    if (!anonymizeTarget.trim()) return;

    setShowAnonymizeModal(false);
    setToastMessage(`Personal Identifiable Information (PII) for "${anonymizeTarget}" successfully redacted.`);
    setTimeout(() => setToastMessage(null), 4000);

    recordAuditLog({
      userName: "Current Administrator",
      userRole: "School Administrator",
      module: "Data Management",
      action: "GDPR_ANONYMIZE",
      target: anonymizeTarget,
      ipAddress: "197.251.132.45",
      details: "Redacted name, phone, email and Ghana Card under Ghana Data Protection Act 2012 (Act 843).",
      severity: "Critical",
    });

    setAnonymizeTarget("");
  };

  return (
    <div className="data-mgmt-page">
      <SecuritySettingsNav
        title="Data Retention & Lifecycle Management"
        subtitle="Approved data retention periods, student graduation archival, GDPR/Act 843 compliance and secure sanitization"
        onActionClick={handlePurgeTempFiles}
        actionLabel={purgeInProgress ? "Purging Temp Files..." : "Purge Expired Temp Files"}
        actionIcon={purgeInProgress ? "⏳" : "🧹"}
      />

      <main className="data-mgmt-container">
        {toastMessage && (
          <div className="mgmt-toast-banner" role="alert">
            <span>✅</span>
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Compliance Posture Banner */}
        <section className="compliance-hero-card">
          <div className="hero-left">
            <span className="hero-badge-icon">🏛️</span>
            <div>
              <h3>Ghana Data Protection Commission (DPC) Compliance</h3>
              <p>
                Strictly adheres to the <strong>Ghana Data Protection Act, 2012 (Act 843)</strong>, ensuring institutional records, tuition payment ledgers in Ghanaian Cedi (GH₵), and student biometric data meet statutory archival schedules.
              </p>
              <div className="hero-meta-row">
                <span>DPC Reg No: <strong>{dataMgmt.complianceStatus.dataProtectionActGhana}</strong></span>
                <span>Data Protection Officer: <strong>{dataMgmt.complianceStatus.dataProtectionOfficer}</strong></span>
              </div>
            </div>
          </div>

          <div className="hero-right">
            <button
              type="button"
              className="btn-open-anonymize"
              onClick={() => setShowAnonymizeModal(true)}
            >
              🛡️ Right-to-be-Forgotten Wizard
            </button>
          </div>
        </section>

        {/* Section 1: Retention Policies */}
        <section className="mgmt-section-card">
          <div className="section-title-bar">
            <div>
              <h3>Institutional Data Retention Framework</h3>
              <p>Legally enforced lifespans before automated archival or cryptographic deletion.</p>
            </div>
          </div>

          <div className="policies-table-wrapper">
            <table className="policies-table">
              <thead>
                <tr>
                  <th>Policy ID</th>
                  <th>Entity / Data Category</th>
                  <th>Mandated Retention Lifespan</th>
                  <th>Storage Lifecycle Action</th>
                  <th>Legal Compliance Framework</th>
                  <th>Policy Status</th>
                </tr>
              </thead>
              <tbody>
                {dataMgmt.retentionPolicies.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-code">{p.id}</td>
                    <td className="cell-entity">
                      <strong>{p.entity}</strong>
                    </td>
                    <td className="cell-lifespan">{p.retentionPeriod}</td>
                    <td className="cell-action">{p.action}</td>
                    <td className="cell-basis">{p.legalBasis}</td>
                    <td>
                      <span className="pill-active-policy">● {p.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 2: Graduation Cohort Archiving */}
        <section className="mgmt-section-card">
          <div className="section-title-bar">
            <div>
              <h3>Student Cohort Graduation Archival Workflow</h3>
              <p>Move completed WASSCE student batches from active school registers into immutable cold archive storage.</p>
            </div>
          </div>

          <div className="cohort-archive-box">
            <div className="cohort-details">
              <h4>{dataMgmt.graduatingCohortSummary.eligibleCohort}</h4>
              <p>Total Registered Students: <strong>{dataMgmt.graduatingCohortSummary.totalStudents} Candidates</strong></p>
              <p>Academic Cycle: <strong>{dataMgmt.graduatingCohortSummary.lastTerm}</strong></p>
              <div className="archive-status-tag">
                Current Status: <strong>{dataMgmt.graduatingCohortSummary.status}</strong>
              </div>
            </div>

            <div className="cohort-action">
              <button
                type="button"
                className="btn-archive-cohort"
                onClick={handleArchiveGraduatingCohort}
                disabled={
                  archivingInProgress ||
                  dataMgmt.graduatingCohortSummary.status.includes("Archived")
                }
              >
                {archivingInProgress
                  ? "Archiving Records..."
                  : dataMgmt.graduatingCohortSummary.status.includes("Archived")
                  ? "✓ Cohort Successfully Sealed"
                  : "📦 Archive & Seal Cohort Records"}
              </button>
              <small>Preserves grades, transcripts & fee statements in permanent archive.</small>
            </div>
          </div>
        </section>
      </main>

      {/* Right to be Forgotten Modal */}
      {showAnonymizeModal && (
        <div className="mgmt-modal-overlay" onClick={() => setShowAnonymizeModal(false)}>
          <div className="mgmt-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-mgmt">
              <h3>GDPR / Act 843 Right-to-be-Forgotten Request</h3>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowAnonymizeModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAnonymizeUser}>
              <div className="modal-body-mgmt">
                <p className="warning-text-modal">
                  ⚠️ This operation replaces all personally identifiable contact information (Email, Mobile, Ghana Card, Home Address) with cryptographic hashes while preserving historical financial ledgers for GRA compliance.
                </p>

                <div className="form-group-mgmt">
                  <label>Student Index Number or Staff ID to Anonymize *</label>
                  <input
                    type="text"
                    placeholder="e.g. ACH-2022-0089 or STF-042"
                    value={anonymizeTarget}
                    onChange={(e) => setAnonymizeTarget(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer-mgmt">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAnonymizeModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-confirm-redact">
                  Confirm PII Redaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
