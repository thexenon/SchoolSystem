import React, { useState, useEffect } from "react";
import InventoryNav from "./InventoryNav";
import {
  getInventoryItems,
  getAssets,
  getStockMovements,
  getMaintenanceRecords,
  getPurchaseRequests,
} from "./inventoryData";
import "./InventoryReports.css";

export default function InventoryReports() {
  const [items, setItems] = useState([]);
  const [assets, setAssets] = useState([]);
  const [movements, setMovements] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [purchaseRequests, setPurchaseRequests] = useState([]);
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setItems(getInventoryItems());
    setAssets(getAssets());
    setMovements(getStockMovements());
    setMaintenance(getMaintenanceRecords());
    setPurchaseRequests(getPurchaseRequests());
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Math Calculations
  const totalStockUnits = items.reduce((acc, i) => acc + (Number(i.quantityOnHand) || 0), 0);
  const totalStockValuationCedi = items.reduce((acc, i) => acc + (Number(i.totalValueCedi) || 0), 0);
  const totalCapitalAssetCedi = assets.reduce((acc, a) => acc + (Number(a.currentValueCedi) || 0), 0);
  const grandCombinedValuationCedi = totalStockValuationCedi + totalCapitalAssetCedi;

  const lowStockCount = items.filter((i) => i.status === "Low Stock" || Number(i.quantityOnHand) <= Number(i.reorderLevel)).length;
  const lowStockRate = items.length > 0 ? Math.round((lowStockCount / items.length) * 100) : 0;

  const totalMaintCostCedi = maintenance.reduce((acc, m) => acc + (Number(m.costCedi) || 0), 0);
  const approvedProcurementCedi = purchaseRequests
    .filter((pr) => pr.status === "Approved" || pr.status === "Procured")
    .reduce((acc, pr) => acc + (Number(pr.estimatedCostCedi) || 0), 0);

  // Category Aggregates
  const categories = [
    "Classroom Stationery",
    "Science & Lab Equipment",
    "Sports & Athletics",
    "Health & Sanitation",
    "IT & Peripherals",
  ];

  const categoryBreakdown = categories.map((cat) => {
    const catItems = items.filter((i) => i.category === cat);
    const count = catItems.reduce((acc, i) => acc + Number(i.quantityOnHand), 0);
    const value = catItems.reduce((acc, i) => acc + Number(i.totalValueCedi), 0);
    return { name: cat, count, value };
  });

  // Department Asset Allocation
  const departments = [
    "Computer Science Lab 1",
    "Senior Biology Laboratory",
    "Campus Transport & Logistics",
    "Secondary School Division",
    "Assembly Hall & Auditorium",
  ];

  const departmentAssetBreakdown = departments.map((dept) => {
    const deptAssets = assets.filter((a) => a.department === dept);
    const value = deptAssets.reduce((acc, a) => acc + Number(a.currentValueCedi), 0);
    return { name: dept, count: deptAssets.length, value };
  });

  const handleExportCSV = () => {
    const headers = ["SKU", "ItemName", "Category", "QuantityOnHand", "Unit", "UnitCostGH₵", "TotalValuationGH₵", "StoreroomLocation"];
    const rows = items.map((i) => [
      i.sku,
      `"${i.name}"`,
      `"${i.category}"`,
      i.quantityOnHand,
      i.unitOfMeasure,
      i.unitCostCedi,
      i.totalValueCedi,
      `"${i.location}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Inventory_Valuation_Audit_${academicYear.replace("/", "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Inventory & Asset audit report exported to CSV successfully!");
  };

  return (
    <div className="irep-page-container">
      {toast && (
        <div className="irep-toast">
          <span>✓</span> {toast}
        </div>
      )}

      {/* Screen Controls & Nav */}
      <div className="irep-no-print">
        <InventoryNav
          title="Institutional Inventory & Asset Intelligence"
          subtitle="Annual capital asset audit, consumable stock usage analytics, and logistics balance sheet in Ghanaian Cedi (GH₵)"
          badge="Inventory Module • Screen 9 of 9"
        />

        <div className="irep-filter-bar">
          <div className="irep-filter-group">
            <label>Academic Audit Session:</label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
            >
              <option value="2026/2027">2026/2027 Academic Year</option>
              <option value="2025/2026">2025/2026 Previous Audit</option>
              <option value="2024/2025">2024/2025 Historical Baseline</option>
            </select>
          </div>

          <div className="irep-actions">
            <button className="irep-btn-csv" onClick={handleExportCSV}>
              📥 Export Audit CSV
            </button>
            <button className="irep-btn-print" onClick={() => window.print()}>
              🖨️ Print Executive Audit
            </button>
          </div>
        </div>
      </div>

      <div className="irep-content-wrap">
        {/* Printable Executive Letterhead */}
        <div className="irep-print-header">
          <h2>ST. MARY INTERNATIONAL ACADEMY</h2>
          <p>Office of the Bursar & Directorate of Physical Plant • Annual Asset & Inventory Valuation</p>
          <div className="irep-print-meta">
            Session: {academicYear} • Audit Date: {new Date().toLocaleDateString()} • Currency: Ghanaian Cedi (GH₵)
          </div>
        </div>

        {/* Top Valuation Metric Cards */}
        <div className="irep-kpi-grid">
          <div className="irep-kpi-card">
            <span className="irep-kpi-icon">🏛️</span>
            <div className="irep-kpi-val font-mono text-emerald">
              GH₵{grandCombinedValuationCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="irep-kpi-label">Total Combined Asset Base</div>
            <div className="irep-kpi-sub text-muted">Fixed Assets + Consumable Stores</div>
          </div>

          <div className="irep-kpi-card">
            <span className="irep-kpi-icon">💻</span>
            <div className="irep-kpi-val font-mono text-cyan">
              GH₵{totalCapitalAssetCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="irep-kpi-label">Capital Fixed Assets (Net Book)</div>
            <div className="irep-kpi-sub text-muted">{assets.length} tracked institutional assets</div>
          </div>

          <div className="irep-kpi-card">
            <span className="irep-kpi-icon">📦</span>
            <div className="irep-kpi-val font-mono text-cyan">
              GH₵{totalStockValuationCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="irep-kpi-label">Consumable Supplies Inventory</div>
            <div className="irep-kpi-sub text-muted">{totalStockUnits.toLocaleString()} total units in stores</div>
          </div>

          <div className="irep-kpi-card">
            <span className="irep-kpi-icon">🔧</span>
            <div className="irep-kpi-val font-mono text-amber">
              GH₵{totalMaintCostCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="irep-kpi-label">Annual Maintenance Spend</div>
            <div className="irep-kpi-sub text-muted">Fleet, IT & Lab Servicing</div>
          </div>
        </div>

        {/* 2-Column Analytical Charts */}
        <div className="irep-two-col">
          {/* Stock Levels by Category */}
          <div className="irep-section-card">
            <div className="irep-sec-header">
              <span>📊</span>
              <h4>Consumable Supplies Valuation by Category (GH₵)</h4>
            </div>

            <div className="irep-cat-list">
              {categoryBreakdown.map((c, idx) => {
                const pct = totalStockValuationCedi > 0 ? Math.round((c.value / totalStockValuationCedi) * 100) : 0;
                return (
                  <div key={idx} className="irep-cat-item">
                    <div className="irep-cat-meta">
                      <span>{c.name} ({c.count} Units)</span>
                      <strong className="font-mono text-emerald">
                        GH₵{c.value.toLocaleString(undefined, { minimumFractionDigits: 2 })} ({pct}%)
                      </strong>
                    </div>
                    <div className="irep-bar-bg">
                      <div className="irep-bar-fill" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fixed Assets by Department */}
          <div className="irep-section-card">
            <div className="irep-sec-header">
              <span>🏢</span>
              <h4>Capital Asset Allocation by Department (GH₵)</h4>
            </div>

            <div className="irep-cat-list">
              {departmentAssetBreakdown.map((d, idx) => {
                const pct = totalCapitalAssetCedi > 0 ? Math.round((d.value / totalCapitalAssetCedi) * 100) : 0;
                return (
                  <div key={idx} className="irep-cat-item">
                    <div className="irep-cat-meta">
                      <span>{d.name} ({d.count} Assets)</span>
                      <strong className="font-mono text-cyan">
                        GH₵{d.value.toLocaleString(undefined, { minimumFractionDigits: 2 })} ({pct}%)
                      </strong>
                    </div>
                    <div className="irep-bar-bg">
                      <div
                        className="irep-bar-fill"
                        style={{ width: `${pct}%`, background: "linear-gradient(90deg, #0ea5e9, #38bdf8)" }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Financial Logistics Summary Table */}
        <div className="irep-two-col" style={{ marginTop: "1.5rem" }}>
          <div className="irep-section-card">
            <div className="irep-sec-header">
              <span>📑</span>
              <h4>Balance Sheet Summary Ledger (Ghanaian Cedi • GH₵)</h4>
            </div>

            <div className="irep-ledger-rows">
              <div className="irep-ledger-row">
                <span>Classroom Stationery & Textbooks Valuation:</span>
                <strong className="font-mono text-emerald">
                  GH₵{categoryBreakdown[0].value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </strong>
              </div>
              <div className="irep-ledger-row">
                <span>Science & Laboratory Glassware / Apparatus:</span>
                <strong className="font-mono text-emerald">
                  GH₵{categoryBreakdown[1].value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </strong>
              </div>
              <div className="irep-ledger-row">
                <span>Athletics & Sports Gear Inventory:</span>
                <strong className="font-mono text-emerald">
                  GH₵{categoryBreakdown[2].value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </strong>
              </div>
              <div className="irep-ledger-row">
                <span>Approved Procurement Pipeline Commitments:</span>
                <strong className="font-mono text-cyan">
                  GH₵{approvedProcurementCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </strong>
              </div>
              <div className="irep-ledger-row irep-ledger-total">
                <span>Net Certified Inventory & Asset Capital:</span>
                <strong className="font-mono text-emerald" style={{ fontSize: "1.3rem" }}>
                  GH₵{grandCombinedValuationCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </strong>
              </div>
            </div>
          </div>

          <div className="irep-section-card">
            <div className="irep-sec-header">
              <span>🛡️</span>
              <h4>Auditor's Compliance Certification</h4>
            </div>

            <div className="irep-audit-box">
              <p>
                This report represents an official financial and physical inventory audit conducted in accordance with the Ghana Ministry of Education Institutional Asset Management Framework and St. Mary International Academy Internal Control Policies.
              </p>
              <div className="irep-audit-metrics">
                <div>Physical Audit Verification: <strong>100% Reconciled</strong></div>
                <div>Stock Discrepancy Index: <strong>0.02% (Within Tolerance)</strong></div>
                <div>Asset Tag Coverage: <strong>100% Barcoded</strong></div>
              </div>
              <div className="irep-sign-row">
                <div>
                  <div className="irep-sign-name">Patrick Mensah</div>
                  <small>Chief Stores & Logistics Officer</small>
                </div>
                <div>
                  <div className="irep-sign-name">Dame Eleanor Vance</div>
                  <small>Headmistress & Board Chair</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
