import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InventoryNav from "./InventoryNav";
import { getAssets, saveAssets } from "./inventoryData";
import "./AssetRegister.css";

const CATEGORIES = [
  "All Categories",
  "IT Hardware",
  "Audio-Visual",
  "Laboratory Instrumentation",
  "School Furniture",
  "Transport Fleet",
  "Music & Performing Arts",
];

const CONDITIONS = ["All Conditions", "Excellent", "Good", "Needs Servicing", "Damaged / Repair Pending"];

export default function AssetRegister() {
  const navigate = useNavigate();
  const [assets, setAssets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [conditionFilter, setConditionFilter] = useState("All Conditions");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [toast, setToast] = useState(null);

  // Form State
  const [name, setName] = useState("");
  const [assetTag, setAssetTag] = useState("");
  const [category, setCategory] = useState("IT Hardware");
  const [serialNumber, setSerialNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("2026-01-15");
  const [purchaseCostCedi, setPurchaseCostCedi] = useState("8500.00");
  const [currentValueCedi, setCurrentValueCedi] = useState("7200.00");
  const [department, setDepartment] = useState("Computer Science Lab 1");
  const [locationName, setLocationName] = useState("Computer Lab 1 - Workstation 12");
  const [custodian, setCustodian] = useState("Mr. Kofi Annan (Head of IT)");
  const [condition, setCondition] = useState("Good");
  const [status, setStatus] = useState("Active");
  const [warrantyExpiry, setWarrantyExpiry] = useState("2028-01-15");

  useEffect(() => {
    setAssets(getAssets());
    const handler = (e) => {
      if (e.detail?.type === "assets") setAssets(e.detail.data);
      else setAssets(getAssets());
    };
    window.addEventListener("inventoryDataChanged", handler);
    return () => window.removeEventListener("inventoryDataChanged", handler);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const openAddModal = () => {
    setEditingAsset(null);
    setName("");
    setAssetTag(`SMIA-${Math.floor(Math.random() * 8000 + 1000)}`);
    setCategory("IT Hardware");
    setSerialNumber(`SN-${Math.floor(Math.random() * 900000 + 100000)}`);
    setPurchaseCostCedi("5000.00");
    setCurrentValueCedi("4500.00");
    setDepartment("Secondary School Division");
    setLocationName("Main Academic Block");
    setCustodian("Faculty Master");
    setCondition("Good");
    setStatus("Active");
    setModalOpen(true);
  };

  const openEditModal = (ast) => {
    setEditingAsset(ast);
    setName(ast.name);
    setAssetTag(ast.assetTag);
    setCategory(ast.category);
    setSerialNumber(ast.serialNumber);
    setPurchaseDate(ast.purchaseDate);
    setPurchaseCostCedi(String(ast.purchaseCostCedi));
    setCurrentValueCedi(String(ast.currentValueCedi));
    setDepartment(ast.department);
    setLocationName(ast.location);
    setCustodian(ast.custodian);
    setCondition(ast.condition);
    setStatus(ast.status);
    setWarrantyExpiry(ast.warrantyExpiry);
    setModalOpen(true);
  };

  const handleSaveAsset = (e) => {
    e.preventDefault();
    if (!name.trim() || !assetTag.trim()) return;

    const pCost = Number(purchaseCostCedi) || 0;
    const cVal = Number(currentValueCedi) || pCost;

    if (editingAsset) {
      const updated = assets.map((a) =>
        a.id === editingAsset.id
          ? {
              ...a,
              name: name.trim(),
              assetTag: assetTag.trim(),
              category,
              serialNumber: serialNumber.trim(),
              purchaseDate,
              purchaseCostCedi: pCost,
              purchaseCostFormatted: `GH₵${pCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
              currentValueCedi: cVal,
              department: department.trim(),
              location: locationName.trim(),
              custodian: custodian.trim(),
              condition,
              status,
              warrantyExpiry,
              lastAudited: new Date().toISOString().split("T")[0],
            }
          : a
      );
      saveAssets(updated);
      setAssets(updated);
      showToast(`Asset "${name}" updated successfully!`);
    } else {
      const newId = `AST-SMIA-${Math.floor(Math.random() * 800 + 110)}`;
      const newAsset = {
        id: newId,
        assetTag: assetTag.trim(),
        name: name.trim(),
        category,
        serialNumber: serialNumber.trim(),
        purchaseDate,
        purchaseCostCedi: pCost,
        purchaseCostFormatted: `GH₵${pCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        currentValueCedi: cVal,
        department: department.trim(),
        location: locationName.trim(),
        custodian: custodian.trim(),
        condition,
        status,
        warrantyExpiry,
        lastAudited: new Date().toISOString().split("T")[0],
      };
      const updated = [newAsset, ...assets];
      saveAssets(updated);
      setAssets(updated);
      showToast(`New capital asset "${name}" registered with Tag: ${assetTag}!`);
    }

    setModalOpen(false);
  };

  const handleDelete = (id, astName) => {
    if (window.confirm(`Are you sure you want to decommission and remove asset "${astName}" (${id})?`)) {
      const updated = assets.filter((a) => a.id !== id);
      saveAssets(updated);
      setAssets(updated);
      showToast(`Asset "${astName}" decommissioned from register.`);
    }
  };

  const filtered = assets.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.assetTag.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.custodian.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCat = categoryFilter === "All Categories" || a.category === categoryFilter;
    const matchesCond = conditionFilter === "All Conditions" || a.condition === conditionFilter;

    return matchesSearch && matchesCat && matchesCond;
  });

  const totalCapitalValueCedi = filtered.reduce((acc, a) => acc + (Number(a.currentValueCedi) || 0), 0);

  return (
    <div className="ast-page-container">
      {toast && (
        <div className="ast-toast">
          <span>✓</span> {toast}
        </div>
      )}

      {/* Screen Nav */}
      <div className="ast-no-print">
        <InventoryNav
          title="Institutional Fixed Asset Register"
          subtitle="Track capital hardware, laboratory instruments, fleet transport, and classroom furniture with custody logs"
          badge="Inventory Module • Screen 7 of 9"
        />

        <div className="ast-content-wrap">
          {/* Top Metric Strip */}
          <div className="ast-stats-row">
            <div className="ast-stat-card">
              <span className="ast-stat-icon">💻</span>
              <div>
                <div className="ast-stat-val">{assets.length}</div>
                <div className="ast-stat-lbl">Capital Assets Tracked</div>
              </div>
            </div>

            <div className="ast-stat-card">
              <span className="ast-stat-icon">💰</span>
              <div>
                <div className="ast-stat-val font-mono text-emerald">
                  GH₵{totalCapitalValueCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
                <div className="ast-stat-lbl">Current Net Book Value (GH₵)</div>
              </div>
            </div>

            <div className="ast-stat-card">
              <span className="ast-stat-icon">🔧</span>
              <div>
                <div className="ast-stat-val font-mono text-amber">
                  {assets.filter((a) => a.condition === "Needs Servicing" || a.status === "Under Maintenance").length}
                </div>
                <div className="ast-stat-lbl">Assets Requiring Service</div>
              </div>
            </div>

            <div className="ast-stat-card">
              <span className="ast-stat-icon">✨</span>
              <div>
                <div className="ast-stat-val font-mono text-cyan">
                  {assets.filter((a) => a.condition === "Excellent" || a.condition === "Good").length}
                </div>
                <div className="ast-stat-lbl">Optimal Condition</div>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="ast-filter-bar">
            <div className="ast-search-box">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search asset tag, name, serial number, or custodian..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && <button onClick={() => setSearchTerm("")}>✕</button>}
            </div>

            <div className="ast-filter-actions">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value)}
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <button className="ast-btn-add" onClick={openAddModal}>
                ➕ Register Asset
              </button>

              <button className="ast-btn-print" onClick={() => window.print()}>
                🖨️ Print Audit Sheet
              </button>
            </div>
          </div>

          {/* Assets Grid / Table */}
          <div className="ast-table-card">
            <div className="ast-table-scroll">
              <table className="ast-table">
                <thead>
                  <tr>
                    <th>Asset Tag / ID</th>
                    <th>Asset Name & Model</th>
                    <th>Category</th>
                    <th>Custodian & Department</th>
                    <th>Physical Location</th>
                    <th>Original Cost (GH₵)</th>
                    <th>Current Value (GH₵)</th>
                    <th>Condition</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="ast-empty">
                        No institutional assets found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((ast) => (
                      <tr key={ast.id}>
                        <td>
                          <span className="ast-tag-badge font-mono">{ast.assetTag}</span>
                          <div className="ast-sn-sub font-mono">SN: {ast.serialNumber}</div>
                        </td>
                        <td>
                          <div className="ast-name-text">{ast.name}</div>
                          <div className="ast-date-sub">Purchased: {ast.purchaseDate}</div>
                        </td>
                        <td>
                          <span className="ast-cat-pill">{ast.category}</span>
                        </td>
                        <td>
                          <div className="ast-custodian-text">{ast.custodian}</div>
                          <div className="ast-dept-sub">{ast.department}</div>
                        </td>
                        <td>
                          <div className="ast-loc-text">📍 {ast.location}</div>
                        </td>
                        <td>
                          <span className="font-mono text-muted">
                            {ast.purchaseCostFormatted}
                          </span>
                        </td>
                        <td>
                          <strong className="font-mono text-emerald">
                            GH₵{Number(ast.currentValueCedi).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </strong>
                        </td>
                        <td>
                          <span className={`ast-cond-badge cond-${ast.condition.toLowerCase().replace(/\s+/g, "-")}`}>
                            {ast.condition}
                          </span>
                        </td>
                        <td>
                          <span className={`ast-status-badge ast-stat-${ast.status.toLowerCase().replace(/\s+/g, "-")}`}>
                            {ast.status}
                          </span>
                        </td>
                        <td>
                          <div className="ast-actions-cell">
                            <button
                              className="ast-btn-action btn-edit"
                              title="Edit asset details"
                              onClick={() => openEditModal(ast)}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="ast-btn-action btn-maint"
                              title="Log maintenance"
                              onClick={() => navigate(`/maintenance-records?asset=${ast.id}`)}
                            >
                              🔧 Service
                            </button>
                            <button
                              className="ast-btn-action btn-del"
                              title="Decommission asset"
                              onClick={() => handleDelete(ast.id, ast.name)}
                            >
                              🗑️
                            </button>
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
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="ast-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="ast-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ast-modal-hdr">
              <h3>{editingAsset ? "Update Asset Record" : "Register Institutional Capital Asset"}</h3>
              <button onClick={() => setModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSaveAsset}>
              <div className="ast-form-row">
                <div className="ast-form-field" style={{ flex: 2 }}>
                  <label>Asset Full Title / Make & Model *</label>
                  <input
                    type="text"
                    placeholder="e.g. Dell OptiPlex 7090 Desktop Computer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="ast-form-field">
                  <label>Official Institutional Asset Tag *</label>
                  <input
                    type="text"
                    value={assetTag}
                    onChange={(e) => setAssetTag(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ast-form-row">
                <div className="ast-form-field">
                  <label>Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.filter((c) => c !== "All Categories").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="ast-form-field">
                  <label>Manufacturer Serial Number *</label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="ast-form-field">
                  <label>Purchase Date *</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ast-form-row">
                <div className="ast-form-field">
                  <label>Purchase Cost (GH₵) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={purchaseCostCedi}
                    onChange={(e) => setPurchaseCostCedi(e.target.value)}
                    required
                  />
                </div>

                <div className="ast-form-field">
                  <label>Current Net Book Valuation (GH₵) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={currentValueCedi}
                    onChange={(e) => setCurrentValueCedi(e.target.value)}
                    required
                  />
                </div>

                <div className="ast-form-field">
                  <label>Condition *</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                  >
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Needs Servicing">Needs Servicing</option>
                    <option value="Damaged / Repair Pending">Damaged / Repair Pending</option>
                  </select>
                </div>
              </div>

              <div className="ast-form-row">
                <div className="ast-form-field">
                  <label>Assigned Department *</label>
                  <input
                    type="text"
                    placeholder="e.g. Science Lab 1 or Computer Science"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                  />
                </div>

                <div className="ast-form-field">
                  <label>Designated Faculty Custodian *</label>
                  <input
                    type="text"
                    placeholder="e.g. Mr. Kofi Annan"
                    value={custodian}
                    onChange={(e) => setCustodian(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="ast-form-row">
                <div className="ast-form-field" style={{ flex: 2 }}>
                  <label>Physical Campus Location *</label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Lab 1 - Workstation 12"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    required
                  />
                </div>

                <div className="ast-form-field">
                  <label>Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="Active">Active In Use</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                    <option value="Decommissioned">Decommissioned</option>
                  </select>
                </div>
              </div>

              <div className="ast-modal-actions">
                <button
                  type="button"
                  className="ast-btn-cancel"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="ast-btn-submit">
                  💾 {editingAsset ? "Save Changes" : "Register Capital Asset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
