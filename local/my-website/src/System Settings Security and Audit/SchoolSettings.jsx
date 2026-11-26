import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getSchoolSettings, saveSchoolSettings, recordAuditLog } from "./securitySettingsData";
import { apiSaveSchoolSettings } from "../api/apiClient";
import "./SchoolSettings.css";

export default function SchoolSettings() {
  const [formData, setFormData] = useState(getSchoolSettings);
  const [saveStatus, setSaveStatus] = useState(null);
  const [activeSection, setActiveSection] = useState("identity");

  useEffect(() => {
    const handleUpdate = () => {
      setFormData(getSchoolSettings());
    };
    window.addEventListener("schoolerp_settings_updated", handleUpdate);
    return () => window.removeEventListener("schoolerp_settings_updated", handleUpdate);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    saveSchoolSettings(formData);
    
    // Attempt backend save
    await apiSaveSchoolSettings(formData);

    recordAuditLog({
      userName: "Kwame Mensah",
      userRole: "School Administrator",
      module: "School Settings",
      action: "UPDATE_CONFIG",
      target: formData.schoolName,
      ipAddress: "197.251.132.45",
      details: "Updated core school preferences, term calendars and contact parameters.",
      severity: "Medium",
    });

    setSaveStatus("Preferences successfully updated and synchronized.");
    setTimeout(() => setSaveStatus(null), 4000);
  };

  return (
    <div className="school-settings-page">
      <SecuritySettingsNav
        title="School Settings & Preferences"
        subtitle="Manage institution profile, academic term cycles, Ghanaian Cedi defaults and operational thresholds"
        onActionClick={handleSave}
        actionLabel="Save Preferences"
        actionIcon="💾"
      />

      <main className="school-settings-container">
        {saveStatus && (
          <div className="settings-toast-banner" role="alert">
            <span className="toast-icon">✅</span>
            <span>{saveStatus}</span>
          </div>
        )}

        <div className="settings-split-layout">
          {/* Section Menu Navigation */}
          <aside className="settings-sidebar-nav">
            <button
              type="button"
              className={`sidebar-nav-btn ${activeSection === "identity" ? "active" : ""}`}
              onClick={() => setActiveSection("identity")}
            >
              🏛️ School Identity & Crest
            </button>
            <button
              type="button"
              className={`sidebar-nav-btn ${activeSection === "contact" ? "active" : ""}`}
              onClick={() => setActiveSection("contact")}
            >
              📍 Contact & Digital Address
            </button>
            <button
              type="button"
              className={`sidebar-nav-btn ${activeSection === "academic" ? "active" : ""}`}
              onClick={() => setActiveSection("academic")}
            >
              📅 Academic Calendar & Terms
            </button>
            <button
              type="button"
              className={`sidebar-nav-btn ${activeSection === "localization" ? "active" : ""}`}
              onClick={() => setActiveSection("localization")}
            >
              🇬🇭 Currency (GH₵) & WAEC Standards
            </button>
            <button
              type="button"
              className={`sidebar-nav-btn ${activeSection === "operations" ? "active" : ""}`}
              onClick={() => setActiveSection("operations")}
            >
              ⚙️ Operational Thresholds & Prefixes
            </button>

            <div className="settings-quick-card">
              <h4>🏫 Active Institution</h4>
              <p className="card-inst-name">{formData.schoolName}</p>
              <div className="card-detail">
                <span>Code:</span> <strong>{formData.shortCode}</strong>
              </div>
              <div className="card-detail">
                <span>Academic Cycle:</span> <strong>{formData.currentAcademicYear}</strong>
              </div>
              <div className="card-detail">
                <span>Current Term:</span> <strong>{formData.currentTerm}</strong>
              </div>
              <div className="card-detail">
                <span>Currency:</span> <strong>GH₵ (Cedi)</strong>
              </div>
            </div>
          </aside>

          {/* Form Content */}
          <section className="settings-form-panel">
            <form onSubmit={handleSave} className="school-settings-form">
              {activeSection === "identity" && (
                <div className="form-card-block">
                  <div className="block-header">
                    <h3>🏛️ School Identity & Branding</h3>
                    <p>Configure official school name, crest visual, motto and foundation records.</p>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="schoolName">Official School Name *</label>
                      <input
                        type="text"
                        id="schoolName"
                        name="schoolName"
                        value={formData.schoolName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="shortCode">Institution Short Code / Acronym *</label>
                      <input
                        type="text"
                        id="shortCode"
                        name="shortCode"
                        value={formData.shortCode}
                        onChange={handleChange}
                        placeholder="e.g. ACH-ACC"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="motto">Official Motto</label>
                    <input
                      type="text"
                      id="motto"
                      name="motto"
                      value={formData.motto}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="crestUrl">School Crest / Emblem Image URL</label>
                      <input
                        type="url"
                        id="crestUrl"
                        name="crestUrl"
                        value={formData.crestUrl}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="establishedYear">Year Established</label>
                      <input
                        type="number"
                        id="establishedYear"
                        name="establishedYear"
                        value={formData.establishedYear}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="crest-preview-box">
                    <span>Crest Preview:</span>
                    <img
                      src={formData.crestUrl}
                      alt="Crest Preview"
                      className="crest-thumbnail"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                    <small>Recommended size: 256x256 PNG or SVG with transparent background</small>
                  </div>
                </div>
              )}

              {activeSection === "contact" && (
                <div className="form-card-block">
                  <div className="block-header">
                    <h3>📍 Contact Details & Physical Location</h3>
                    <p>Official communication channels displayed on fee receipts, report cards and transcripts.</p>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="officialEmail">Administrative Email *</label>
                      <input
                        type="email"
                        id="officialEmail"
                        name="officialEmail"
                        value={formData.officialEmail}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="supportEmail">Helpdesk / Support Email</label>
                      <input
                        type="email"
                        id="supportEmail"
                        name="supportEmail"
                        value={formData.supportEmail}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="primaryPhone">Primary Telephone (Ghana) *</label>
                      <input
                        type="tel"
                        id="primaryPhone"
                        name="primaryPhone"
                        value={formData.primaryPhone}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="secondaryPhone">Secondary Telephone / Hotline</label>
                      <input
                        type="tel"
                        id="secondaryPhone"
                        name="secondaryPhone"
                        value={formData.secondaryPhone}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="digitalAddress">GhanaPost GPS Digital Address *</label>
                      <input
                        type="text"
                        id="digitalAddress"
                        name="digitalAddress"
                        value={formData.digitalAddress}
                        onChange={handleChange}
                        placeholder="e.g. GA-142-8921"
                        required
                      />
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="websiteUrl">Official Portal Website</label>
                      <input
                        type="url"
                        id="websiteUrl"
                        name="websiteUrl"
                        value={formData.websiteUrl}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="postalAddress">Physical & Postal Address *</label>
                    <textarea
                      id="postalAddress"
                      name="postalAddress"
                      rows={3}
                      value={formData.postalAddress}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              )}

              {activeSection === "academic" && (
                <div className="form-card-block">
                  <div className="block-header">
                    <h3>📅 Academic Calendar & Term Schedules</h3>
                    <p>Current session parameters used to scope marks, attendance and fee assessments.</p>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="currentAcademicYear">Active Academic Year *</label>
                      <select
                        id="currentAcademicYear"
                        name="currentAcademicYear"
                        value={formData.currentAcademicYear}
                        onChange={handleChange}
                      >
                        <option value="2025/2026">2025/2026 Academic Year</option>
                        <option value="2026/2027">2026/2027 Academic Year (Current)</option>
                        <option value="2027/2028">2027/2028 Academic Year</option>
                      </select>
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="currentTerm">Active Academic Term *</label>
                      <select
                        id="currentTerm"
                        name="currentTerm"
                        value={formData.currentTerm}
                        onChange={handleChange}
                      >
                        <option value="Term 1">Term 1 (First Term)</option>
                        <option value="Term 2">Term 2 (Second Term)</option>
                        <option value="Term 3">Term 3 (Third Term)</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="termStartDate">Term Commencing Date *</label>
                      <input
                        type="date"
                        id="termStartDate"
                        name="termStartDate"
                        value={formData.termStartDate}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="termEndDate">Term Concluding Date *</label>
                      <input
                        type="date"
                        id="termEndDate"
                        name="termEndDate"
                        value={formData.termEndDate}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="campusType">Campus Accommodation Model</label>
                    <select
                      id="campusType"
                      name="campusType"
                      value={formData.campusType}
                      onChange={handleChange}
                    >
                      <option value="Boarding & Day Mixed">Boarding & Day Mixed Institution</option>
                      <option value="Day School Only">Day School Only</option>
                      <option value="Full Boarding Only">Full Boarding Only</option>
                    </select>
                  </div>
                </div>
              )}

              {activeSection === "localization" && (
                <div className="form-card-block">
                  <div className="block-header">
                    <h3>🇬🇭 Currency & Educational Standards</h3>
                    <p>Monetary notation and national academic grading standards.</p>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="currency">National Currency *</label>
                      <input
                        type="text"
                        id="currency"
                        name="currency"
                        value={formData.currency}
                        onChange={handleChange}
                        readOnly
                        className="input-readonly"
                      />
                      <small className="field-hint">Standardized to Ghanaian Cedi (GH₵) across all modules.</small>
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="currencySymbol">Currency Symbol *</label>
                      <input
                        type="text"
                        id="currencySymbol"
                        name="currencySymbol"
                        value={formData.currencySymbol}
                        onChange={handleChange}
                        readOnly
                        className="input-readonly"
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="timezone">System Timezone</label>
                      <input
                        type="text"
                        id="timezone"
                        name="timezone"
                        value={formData.timezone}
                        onChange={handleChange}
                        readOnly
                        className="input-readonly"
                      />
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="gradingScale">National Grading Scale Framework</label>
                      <select
                        id="gradingScale"
                        name="gradingScale"
                        value={formData.gradingScale}
                        onChange={handleChange}
                      >
                        <option value="WAEC / WASSCE Standards (A1 - F9)">WAEC / WASSCE Standards (A1 - F9)</option>
                        <option value="BECE Grading System (1 - 9)">BECE Basic Education Grading (1 - 9)</option>
                        <option value="Cambridge International (A* - U)">Cambridge Assessment (A* - U)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === "operations" && (
                <div className="form-card-block">
                  <div className="block-header">
                    <h3>⚙️ Operational Defaults & ID Prefixes</h3>
                    <p>Automated index numbering algorithms and classroom capacity safeguards.</p>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="studentIdPrefix">Student Identification Prefix *</label>
                      <input
                        type="text"
                        id="studentIdPrefix"
                        name="studentIdPrefix"
                        value={formData.studentIdPrefix}
                        onChange={handleChange}
                        required
                      />
                      <small className="field-hint">Generates IDs like: {formData.studentIdPrefix}-2026-0042</small>
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="staffIdPrefix">Staff ID Prefix *</label>
                      <input
                        type="text"
                        id="staffIdPrefix"
                        name="staffIdPrefix"
                        value={formData.staffIdPrefix}
                        onChange={handleChange}
                        required
                      />
                      <small className="field-hint">Generates IDs like: {formData.staffIdPrefix}-089</small>
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field-group">
                      <label htmlFor="maxClassCapacity">Class Maximum Enrollment Ceiling</label>
                      <input
                        type="number"
                        id="maxClassCapacity"
                        name="maxClassCapacity"
                        value={formData.maxClassCapacity}
                        onChange={handleChange}
                        min={10}
                        max={100}
                      />
                    </div>

                    <div className="form-field-group">
                      <label htmlFor="passingScorePercent">Minimum Passing Mark (%)</label>
                      <input
                        type="number"
                        id="passingScorePercent"
                        name="passingScorePercent"
                        value={formData.passingScorePercent}
                        onChange={handleChange}
                        min={30}
                        max={70}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="form-submit-row">
                <button type="submit" className="settings-submit-btn">
                  💾 Save & Apply System Preferences
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
