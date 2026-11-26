import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import InventoryNav from "./InventoryNav";
import {
  getMaintenanceRecords,
  saveMaintenanceRecords,
  getAssets,
  saveAssets,
} from "./inventoryData";
import "./MaintenanceRecords.css";

const SERVICE_TYPES = [
  "Scheduled Preventative Maintenance",
  "Hardware & Mechanical Repair",
  "Component Replacement & Upgrades",
  "Optical Calibration & Servicing",
  "Fleet Engine & Brake Overhaul",
  "Emergency Diagnostics",
];

export default function MaintenanceRecords() {
  const location = useLocation();
  const [records, setRecords] = useState([]);
  const [assets, setAssets] = useState([]);
  const [typeFilter, setTypeFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // New Service Record Form State
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0]);
  const [technician, setTechnician] = useState("");
  const [costCedi, setCostCedi] = useState("450.00");
  const [invoiceRef, setInvoiceRef] = useState(`MNT-JOB-${Math.floor(Math.random() * 8000 + 1000)}`);
  const [nextServiceDue, setNextServiceDue] = useState("2027-05-15");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Completed");
  const [restoreCondition, setRestoreCondition] = useState(true);

  useEffect(() => {
    const loadedRecords = getMaintenanceRecords();
    const loadedAssets = getAssets();
    setRecords(loadedRecords);
    setAssets(loadedAssets);

    const params = new URLSearchParams(location.search);
    const assetParam = params.get("asset");
    if (assetParam && loadedAssets.some((a) => a.id === assetParam)) {
      setSelectedAssetId(assetParam);
      setModalOpen(true);
    } else if (loadedAssets.length > 0) {
      setSelectedAssetId(loadedAssets[0].id);
    }

    const handler = (e) => {
      if (e.detail?.type === "maintenance") setRecords(e.detail.data);
      else setRecords(getMaintenanceRecords());
    };
    window.addEventListener("inventoryDataChanged", handler);
    return () => window.removeEventListener("inventoryDataChanged", handler);
  }, [location.search]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const selectedAsset = assets.find((a) => a.id === selectedAssetId) || assets[0];

  const handleCreateRecord = (e) => {
    e.preventDefault();
    if (!selectedAsset) return;

    const costNum = Number(costCedi) || 0;
    const newRecord = {
      id: `MNT-2026-${Math.floor(Math.random() * 800 + 820)}`,
      assetId: selectedAsset.id,
      assetTag: selectedAsset.assetTag,
      assetName: selectedAsset.name,
      serviceDate,
      serviceType,
      technician: technician.trim() || "Campus Internal Technical Services",
      costCedi: costNum,
      costFormatted: `GH₵${costNum.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      invoiceRef: invoiceRef.trim(),
      nextServiceDue,
      description: description.trim() || "Routine scheduled maintenance carried out.",
      status,
    };

    const updatedRecords = [newRecord, ...records];
    saveMaintenanceRecords(updatedRecords);
    setRecords(updatedRecords);

    // Optionally update asset condition back to 'Good'
    if (restoreCondition && status === "Completed") {
      const updatedAssets = assets.map((a) =>
        a.id === selectedAsset.id
          ? { ...a, condition: "Good", status: "Active" }
          : a
      );
      saveAssets(updatedAssets);
      setAssets(updatedAssets);
    }

    showToast(`Maintenance log saved for ${selectedAsset.name} (${newRecord.id})!`);
    setModalOpen(false);
    setDescription("");
  };

  const filteredRecords = records.filter((r) => {
    if (typeFilter === "All") return true;
    return r.serviceType === typeFilter;
  });

  const totalMaintenanceSpentCedi = records.reduce((acc, r) => acc + (Number(r.costCedi) || 0), 0);

  return (
    <div className="mnt-page-container">
      {toast && (
        <div className="mnt-toast">
          <span>✓</span> {toast}
        </div>
      )}

      <InventoryNav
        title="Asset Maintenance, Servicing & Repair Ledger"
        subtitle="Schedule preventative servicing, log mechanical repairs, track maintenance expenditures in GH₵, and monitor warranties"
        badge="Inventory Module • Screen 8 of 9"
      />

      <div className="mnt-content-wrap">
        {/* Metric Overview Strip */}
        <div className="mnt-stats-row">
          <div className="mnt-stat-card">
            <span className="mnt-stat-icon">🔧</span>
            <div>
              <div className="mnt-stat-val">{records.length}</div>
              <div className="mnt-stat-lbl">Service Events Completed</div>
            </div>
          </div>

          <div className="mnt-stat-card">
            <span className="mnt-stat-icon">💰</span>
            <div>
              <div className="mnt-stat-val font-mono text-emerald">
                GH₵{totalMaintenanceSpentCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <div className="mnt-stat-lbl">Cumulative Maintenance Spend (GH₵)</div>
            </div>
          </div>

          <div className="mnt-stat-card">
            <span className="mnt-stat-icon">🗓️</span>
            <div>
              <div className="mnt-stat-val font-mono text-cyan">
                {records.filter((r) => r.status === "Scheduled").length}
              </div>
              <div className="mnt-stat-lbl">Upcoming Scheduled Checks</div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mnt-filter-bar">
          <div className="mnt-filter-group">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Service Classifications</option>
              {SERVICE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <button className="mnt-btn-new" onClick={() => setModalOpen(true)}>
            ➕ Log Service / Repair Job
          </button>
        </div>

        {/* Maintenance Records Grid / Timeline */}
        <div className="mnt-grid">
          {filteredRecords.length === 0 ? (
            <div className="mnt-empty-card">No maintenance logs match your filter criteria.</div>
          ) : (
            filteredRecords.map((m) => (
              <div key={m.id} className="mnt-card">
                <div className="mnt-card-hdr">
                  <div>
                    <div className="mnt-badge-row">
                      <span className="mnt-job-tag font-mono">{m.id}</span>
                      <span className="mnt-type-pill">{m.serviceType}</span>
                    </div>
                    <h4>{m.assetName}</h4>
                    <div className="mnt-tag-sub font-mono text-cyan">
                      Tag: {m.assetTag}
                    </div>
                  </div>
                  <div className="mnt-cost-box font-mono text-emerald">
                    {m.costFormatted}
                  </div>
                </div>

                <div className="mnt-card-desc">
                  "{m.description}"
                </div>

                <div className="mnt-meta-grid">
                  <div>
                    <span>Service Date:</span> <strong>{m.serviceDate}</strong>
                  </div>
                  <div>
                    <span>Technician / Agency:</span> <strong>{m.technician}</strong>
                  </div>
                  <div>
                    <span>Invoice / Voucher:</span> <strong className="font-mono">{m.invoiceRef}</strong>
                  </div>
                  <div>
                    <span>Next Service Due:</span> <strong className="text-cyan font-mono">{m.nextServiceDue}</strong>
                  </div>
                </div>

                <div className="mnt-card-footer">
                  <span className={`mnt-status-tag stat-${m.status.toLowerCase()}`}>
                    ✓ {m.status}
                  </span>
                  <span className="mnt-cert-text">Certified by School Facilities Office</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Log Service Modal */}
      {modalOpen && (
        <div className="mnt-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="mnt-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="mnt-modal-hdr">
              <h3>Log Asset Maintenance / Service Job</h3>
              <button onClick={() => setModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateRecord}>
              <div className="mnt-form-field">
                <label>Target Fixed Asset *</label>
                <select
                  value={selectedAssetId}
                  onChange={(e) => setSelectedAssetId(e.target.value)}
                  required
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.assetTag} • {a.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mnt-form-row">
                <div className="mnt-form-field">
                  <label>Service Classification *</label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                  >
                    {SERVICE_TYPES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="mnt-form-field">
                  <label>Service Date *</label>
                  <input
                    type="date"
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mnt-form-row">
                <div className="mnt-form-field">
                  <label>Service Agency / Technician *</label>
                  <input
                    type="text"
                    placeholder="e.g. Toyota Ghana Service Center or Campus IT Support"
                    value={technician}
                    onChange={(e) => setTechnician(e.target.value)}
                    required
                  />
                </div>

                <div className="mnt-form-field">
                  <label>Total Job Cost (GH₵) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={costCedi}
                    onChange={(e) => setCostCedi(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mnt-form-row">
                <div className="mnt-form-field">
                  <label>Invoice / Work Order Ref</label>
                  <input
                    type="text"
                    value={invoiceRef}
                    onChange={(e) => setInvoiceRef(e.target.value)}
                  />
                </div>

                <div className="mnt-form-field">
                  <label>Next Preventative Service Due</label>
                  <input
                    type="date"
                    value={nextServiceDue}
                    onChange={(e) => setNextServiceDue(e.target.value)}
                  />
                </div>
              </div>

              <div className="mnt-form-field">
                <label>Work Description & Parts Replaced *</label>
                <textarea
                  rows={3}
                  placeholder="Detail repairs executed, replacement parts installed, warranty terms..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="mnt-checkbox-field">
                <label>
                  <input
                    type="checkbox"
                    checked={restoreCondition}
                    onChange={(e) => setRestoreCondition(e.target.checked)}
                  />
                  Mark Asset condition as "Good (Operational)" in Asset Register
                </label>
              </div>

              <div className="mnt-modal-actions">
                <button
                  type="button"
                  className="mnt-btn-cancel"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="mnt-btn-submit">
                  💾 Record Maintenance Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
