import React, { useState, useEffect } from "react";
import InventoryNav from "./InventoryNav";
import {
  getPurchaseRequests,
  savePurchaseRequests,
  getSuppliers,
  getInventoryItems,
  saveInventoryItems,
} from "./inventoryData";
import "./PurchaseRequests.css";

const DEPARTMENTS = [
  "Science & Laboratories Department",
  "IT & Computing Faculty",
  "Mathematics & Statistics",
  "Physical Education & Sports",
  "Administrative Registry & Admissions",
  "Library & Learning Resource Center",
  "Campus Health & Infirmary",
];

export default function PurchaseRequests() {
  const [requests, setRequests] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [createModal, setCreateModal] = useState(false);
  const [toast, setToast] = useState(null);

  // New Request Form
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [requestedBy, setRequestedBy] = useState("Mrs. Sarah Jenkins");
  const [targetItem, setTargetItem] = useState("");
  const [category, setCategory] = useState("Science & Lab Equipment");
  const [quantity, setQuantity] = useState("10");
  const [unit, setUnit] = useState("Sets");
  const [estimatedCostCedi, setEstimatedCostCedi] = useState("2500.00");
  const [suggestedSupplier, setSuggestedSupplier] = useState("Tema Scientific & Laboratory Instruments");
  const [urgency, setUrgency] = useState("High");
  const [justification, setJustification] = useState("");

  useEffect(() => {
    setRequests(getPurchaseRequests());
    setSuppliers(getSuppliers());
    setItems(getInventoryItems());

    const handler = (e) => {
      if (e.detail?.type === "purchaseRequests") setRequests(e.detail.data);
      else setRequests(getPurchaseRequests());
    };
    window.addEventListener("inventoryDataChanged", handler);
    return () => window.removeEventListener("inventoryDataChanged", handler);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    if (!targetItem.trim() || !requestedBy.trim()) return;

    const newPr = {
      id: `PR-2026-${Math.floor(Math.random() * 800 + 350)}`,
      requestDate: new Date().toISOString().split("T")[0],
      department,
      requestedBy: requestedBy.trim(),
      targetItem: targetItem.trim(),
      category,
      quantity: Number(quantity) || 1,
      unit,
      estimatedCostCedi: Number(estimatedCostCedi) || 0,
      estimatedCostFormatted: `GH₵${Number(estimatedCostCedi).toFixed(2)}`,
      suggestedSupplier,
      urgency,
      status: "Pending Approval",
      approvedBy: "—",
      approvalDate: "—",
      justification: justification.trim() || "Approved departmental syllabus requirement.",
    };

    const updated = [newPr, ...requests];
    savePurchaseRequests(updated);
    setRequests(updated);
    showToast(`Purchase Requisition ${newPr.id} submitted for executive clearance!`);
    setCreateModal(false);
    setTargetItem("");
    setJustification("");
  };

  const handleApprove = (id) => {
    const updated = requests.map((r) =>
      r.id === id
        ? {
            ...r,
            status: "Approved",
            approvedBy: "Dame Eleanor Vance (Headmistress)",
            approvalDate: new Date().toISOString().split("T")[0],
          }
        : r
    );
    savePurchaseRequests(updated);
    setRequests(updated);
    showToast(`Requisition ${id} formally APPROVED by Headmistress!`);
  };

  const handleReject = (id) => {
    const updated = requests.map((r) =>
      r.id === id ? { ...r, status: "Rejected", approvedBy: "Bursary Board (Declined)" } : r
    );
    savePurchaseRequests(updated);
    setRequests(updated);
    showToast(`Requisition ${id} declined.`);
  };

  const handleMarkProcured = (pr) => {
    const updated = requests.map((r) =>
      r.id === pr.id ? { ...r, status: "Procured" } : r
    );
    savePurchaseRequests(updated);
    setRequests(updated);
    showToast(`Requisition ${pr.id} marked as PROCURED and delivery received into stores!`);
  };

  const filtered = requests.filter((r) => {
    const matchStatus = statusFilter === "All" || r.status === statusFilter;
    const matchDept = deptFilter === "All" || r.department === deptFilter;
    return matchStatus && matchDept;
  });

  const totalCommittedCedi = requests
    .filter((r) => r.status === "Approved" || r.status === "Procured")
    .reduce((acc, r) => acc + (Number(r.estimatedCostCedi) || 0), 0);

  return (
    <div className="preq-page-container">
      {toast && (
        <div className="preq-toast">
          <span>✓</span> {toast}
        </div>
      )}

      <InventoryNav
        title="Departmental Purchase Requisitions"
        subtitle="Manage faculty procurement requests, budget commitments in Ghanaian Cedi (GH₵), and administrative clearance"
        badge="Inventory Module • Screen 6 of 9"
      />

      <div className="preq-content-wrap">
        {/* Metric Overview Strip */}
        <div className="preq-stats-row">
          <div className="preq-stat-card">
            <span className="preq-stat-icon">📝</span>
            <div>
              <div className="preq-stat-val">{requests.length}</div>
              <div className="preq-stat-lbl">Total Requisitions</div>
            </div>
          </div>

          <div className="preq-stat-card">
            <span className="preq-stat-icon">⏳</span>
            <div>
              <div className="preq-stat-val text-amber font-mono">
                {requests.filter((r) => r.status === "Pending Approval").length}
              </div>
              <div className="preq-stat-lbl">Awaiting Executive Approval</div>
            </div>
          </div>

          <div className="preq-stat-card">
            <span className="preq-stat-icon">✅</span>
            <div>
              <div className="preq-stat-val text-cyan font-mono">
                {requests.filter((r) => r.status === "Approved").length}
              </div>
              <div className="preq-stat-lbl">Approved For Procurement</div>
            </div>
          </div>

          <div className="preq-stat-card">
            <span className="preq-stat-icon">💰</span>
            <div>
              <div className="preq-stat-val text-emerald font-mono">
                GH₵{totalCommittedCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <div className="preq-stat-lbl">Approved Procurement Budget</div>
            </div>
          </div>
        </div>

        {/* Filter & Action Bar */}
        <div className="preq-filter-bar">
          <div className="preq-filter-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending Approval">⏳ Pending Approval</option>
              <option value="Approved">✅ Approved</option>
              <option value="Procured">📦 Procured</option>
              <option value="Rejected">❌ Rejected</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <button className="preq-btn-new" onClick={() => setCreateModal(true)}>
            ➕ Submit Purchase Request
          </button>
        </div>

        {/* Requisitions List Table */}
        <div className="preq-table-card">
          <div className="preq-table-scroll">
            <table className="preq-table">
              <thead>
                <tr>
                  <th>Voucher Ref</th>
                  <th>Item & Specifications</th>
                  <th>Department & Liaison</th>
                  <th>Qty & Unit</th>
                  <th>Est. Cost (GH₵)</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>Approval Details</th>
                  <th style={{ textAlign: "right" }}>Workflow Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="preq-empty">
                      No purchase requests match your filter selection.
                    </td>
                  </tr>
                ) : (
                  filtered.map((pr) => (
                    <tr key={pr.id}>
                      <td>
                        <span className="preq-ref-tag font-mono">{pr.id}</span>
                        <div className="preq-date-sub">{pr.requestDate}</div>
                      </td>
                      <td>
                        <strong>{pr.targetItem}</strong>
                        <div className="preq-just-sub">"{pr.justification}"</div>
                        <div className="preq-vendor-sub">Vendor: {pr.suggestedSupplier}</div>
                      </td>
                      <td>
                        <div className="preq-dept-text">{pr.department}</div>
                        <div className="preq-by-sub">By: {pr.requestedBy}</div>
                      </td>
                      <td>
                        <span className="font-mono font-bold">
                          {pr.quantity} {pr.unit}
                        </span>
                      </td>
                      <td>
                        <strong className="font-mono text-emerald" style={{ fontSize: "1rem" }}>
                          {pr.estimatedCostFormatted}
                        </strong>
                      </td>
                      <td>
                        <span
                          className={`preq-urgency-pill urg-${pr.urgency.toLowerCase()}`}
                        >
                          {pr.urgency}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`preq-status-badge pr-status-${pr.status.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          {pr.status}
                        </span>
                      </td>
                      <td>
                        <div className="preq-approved-by">{pr.approvedBy}</div>
                        {pr.approvalDate !== "—" && (
                          <div className="preq-appr-date font-mono">{pr.approvalDate}</div>
                        )}
                      </td>
                      <td>
                        <div className="preq-actions-cell">
                          {pr.status === "Pending Approval" && (
                            <>
                              <button
                                className="preq-btn-action btn-approve"
                                title="Approve Request"
                                onClick={() => handleApprove(pr.id)}
                              >
                                ✓ Approve
                              </button>
                              <button
                                className="preq-btn-action btn-reject"
                                title="Decline Request"
                                onClick={() => handleReject(pr.id)}
                              >
                                ✕
                              </button>
                            </>
                          )}
                          {pr.status === "Approved" && (
                            <button
                              className="preq-btn-action btn-procured"
                              title="Confirm Goods Received"
                              onClick={() => handleMarkProcured(pr)}
                            >
                              📦 Received
                            </button>
                          )}
                          {pr.status === "Procured" && (
                            <span className="preq-completed-tag">✓ Fulfilled</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create Requisition Modal */}
      {createModal && (
        <div className="preq-modal-backdrop" onClick={() => setCreateModal(false)}>
          <div className="preq-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="preq-modal-hdr">
              <h3>Submit Departmental Purchase Requisition</h3>
              <button onClick={() => setCreateModal(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateRequest}>
              <div className="preq-form-row">
                <div className="preq-form-field">
                  <label>Requesting Department *</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className="preq-form-field">
                  <label>Faculty Liaison / Officer *</label>
                  <input
                    type="text"
                    value={requestedBy}
                    onChange={(e) => setRequestedBy(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="preq-form-field">
                <label>Item / Asset / Materials to Procure *</label>
                <input
                  type="text"
                  placeholder="e.g. Microscope Prepared Specimen Slides & Immersion Oil Sets"
                  value={targetItem}
                  onChange={(e) => setTargetItem(e.target.value)}
                  required
                />
              </div>

              <div className="preq-form-row">
                <div className="preq-form-field">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>

                <div className="preq-form-field">
                  <label>Unit of Measure *</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    required
                  />
                </div>

                <div className="preq-form-field">
                  <label>Estimated Total Cost (GH₵) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={estimatedCostCedi}
                    onChange={(e) => setEstimatedCostCedi(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="preq-form-row">
                <div className="preq-form-field">
                  <label>Suggested Vendor</label>
                  <select
                    value={suggestedSupplier}
                    onChange={(e) => setSuggestedSupplier(e.target.value)}
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="preq-form-field">
                  <label>Urgency Level</label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value)}
                  >
                    <option value="Standard">Standard Routine</option>
                    <option value="High">High Priority</option>
                    <option value="Critical">🚨 Critical / Urgent Exam</option>
                  </select>
                </div>
              </div>

              <div className="preq-form-field">
                <label>Academic / Institutional Justification *</label>
                <textarea
                  rows={3}
                  placeholder="Explain why this purchase is necessary for classroom curriculum, exams, or student welfare..."
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  required
                />
              </div>

              <div className="preq-modal-actions">
                <button
                  type="button"
                  className="preq-btn-cancel"
                  onClick={() => setCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="preq-btn-submit">
                  🚀 Submit Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
