import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InventoryNav from "./InventoryNav";
import {
  getInventoryItems,
  getAssets,
  getStockMovements,
  getPurchaseRequests,
  getInventoryStats,
} from "./inventoryData";
import "./InventoryDashboard.css";

export default function InventoryDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(getInventoryStats());
  const [items, setItems] = useState([]);
  const [assets, setAssets] = useState([]);
  const [movements, setMovements] = useState([]);
  const [purchaseRequests, setPurchaseRequests] = useState([]);

  useEffect(() => {
    loadData();
    const handler = () => loadData();
    window.addEventListener("inventoryDataChanged", handler);
    return () => window.removeEventListener("inventoryDataChanged", handler);
  }, []);

  const loadData = () => {
    setStats(getInventoryStats());
    setItems(getInventoryItems());
    setAssets(getAssets());
    setMovements(getStockMovements());
    setPurchaseRequests(getPurchaseRequests());
  };

  const lowStockItems = items.filter(
    (i) => i.status === "Low Stock" || Number(i.quantityOnHand) <= Number(i.reorderLevel)
  );

  return (
    <div className="idash-page-container">
      <InventoryNav
        title="Institutional Inventory & Asset Command Center"
        subtitle="Comprehensive oversight of consumable supplies, fixed capital assets, stock movements, and logistics valuation"
        badge="Inventory Module • Screen 1 of 9"
      />

      <div className="idash-content-wrap">
        {/* Top KPI Metrics Strip (Valuations in GH₵) */}
        <div className="idash-kpi-grid">
          <div className="idash-kpi-card">
            <div className="idash-kpi-icon-wrap bg-cyan-subtle">
              <span className="idash-kpi-icon">📦</span>
            </div>
            <div>
              <div className="idash-kpi-val font-mono">{stats.totalItemCount.toLocaleString()}</div>
              <div className="idash-kpi-label">Stock Units on Hand</div>
              <div className="idash-kpi-sub font-mono text-cyan">
                Valuation: GH₵{stats.totalItemValueCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          <div className="idash-kpi-card">
            <div className="idash-kpi-icon-wrap bg-amber-subtle">
              <span className="idash-kpi-icon">⚠️</span>
            </div>
            <div>
              <div className="idash-kpi-val font-mono text-amber">{stats.lowStockCount}</div>
              <div className="idash-kpi-label">Low Stock Alerts</div>
              <div className="idash-kpi-sub text-muted">Below reorder threshold</div>
            </div>
          </div>

          <div className="idash-kpi-card">
            <div className="idash-kpi-icon-wrap bg-emerald-subtle">
              <span className="idash-kpi-icon">💻</span>
            </div>
            <div>
              <div className="idash-kpi-val font-mono text-emerald">{stats.totalAssetCount}</div>
              <div className="idash-kpi-label">Tracked Fixed Assets</div>
              <div className="idash-kpi-sub font-mono text-emerald">
                Book Value: GH₵{stats.totalAssetValueCedi.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          <div className="idash-kpi-card">
            <div className="idash-kpi-icon-wrap bg-purple-subtle">
              <span className="idash-kpi-icon">📝</span>
            </div>
            <div>
              <div className="idash-kpi-val font-mono text-purple">{stats.pendingPRCount}</div>
              <div className="idash-kpi-label">Pending Requisitions</div>
              <div className="idash-kpi-sub text-muted">
                {stats.approvedPRCount} approved for procurement
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Action Bar */}
        <div className="idash-quick-bar">
          <div className="idash-quick-label">
            <span>⚡</span> Quick Logistics Actions:
          </div>
          <div className="idash-action-buttons">
            <button
              className="idash-btn-action btn-add-item"
              onClick={() => navigate("/inventory-item-edit")}
            >
              ➕ Add Stock Item
            </button>
            <button
              className="idash-btn-action btn-movement"
              onClick={() => navigate("/stock-movements")}
            >
              🔄 Record In/Outflow
            </button>
            <button
              className="idash-btn-action btn-requisition"
              onClick={() => navigate("/purchase-requests")}
            >
              📝 Create Requisition
            </button>
            <button
              className="idash-btn-action btn-asset"
              onClick={() => navigate("/asset-register")}
            >
              💻 Register New Asset
            </button>
            <button
              className="idash-btn-action btn-report"
              onClick={() => navigate("/inventory-reports")}
            >
              📈 Export Audit Report
            </button>
          </div>
        </div>

        {/* 2-Column Analytics & Live Feeds */}
        <div className="idash-two-col">
          {/* Column 1: Critical Low Stock Alerts & Supplies Snapshot */}
          <div className="idash-card">
            <div className="idash-card-hdr">
              <div className="idash-hdr-left">
                <span>🚨</span>
                <div>
                  <h3>Critical Low Stock Reorder Triggers</h3>
                  <p>Consumables reaching minimum safety thresholds requiring supplier restocking</p>
                </div>
              </div>
              <button
                className="idash-btn-link"
                onClick={() => navigate("/inventory-list")}
              >
                View Full Inventory →
              </button>
            </div>

            <div className="idash-table-responsive">
              <table className="idash-table">
                <thead>
                  <tr>
                    <th>Item Description</th>
                    <th>Category</th>
                    <th>Current Stock</th>
                    <th>Reorder Level</th>
                    <th>Unit Cost</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="idash-empty">
                        ✅ All inventory supplies are currently above minimum safety thresholds.
                      </td>
                    </tr>
                  ) : (
                    lowStockItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.name}</strong>
                          <div className="idash-item-loc">📍 {item.location}</div>
                        </td>
                        <td>
                          <span className="idash-category-tag">{item.category}</span>
                        </td>
                        <td>
                          <span className="idash-stock-danger font-mono font-bold">
                            {item.quantityOnHand} {item.unitOfMeasure}
                          </span>
                        </td>
                        <td className="text-muted font-mono">{item.reorderLevel} {item.unitOfMeasure}</td>
                        <td className="font-mono text-cyan">{item.unitCostFormatted}</td>
                        <td>
                          <button
                            className="idash-btn-restock"
                            onClick={() => navigate(`/stock-movements?item=${item.id}&action=receive`)}
                          >
                            Restock
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Column 2: Fixed Assets Health & Custody */}
          <div className="idash-card">
            <div className="idash-card-hdr">
              <div className="idash-hdr-left">
                <span>💻</span>
                <div>
                  <h3>High-Value Campus Assets Snapshot</h3>
                  <p>Capital equipment, laboratory instruments, and transport vehicles under active custody</p>
                </div>
              </div>
              <button
                className="idash-btn-link"
                onClick={() => navigate("/asset-register")}
              >
                Asset Register →
              </button>
            </div>

            <div className="idash-asset-list">
              {assets.slice(0, 4).map((asset) => (
                <div key={asset.id} className="idash-asset-card">
                  <div className="idash-asset-icon">
                    {asset.category === "Transport Fleet"
                      ? "🚌"
                      : asset.category === "IT Hardware"
                      ? "💻"
                      : asset.category === "Audio-Visual"
                      ? "📽️"
                      : asset.category === "Laboratory Instrumentation"
                      ? "🔬"
                      : "🪑"}
                  </div>
                  <div className="idash-asset-info">
                    <div className="idash-asset-title-row">
                      <h4>{asset.name}</h4>
                      <span className={`idash-condition-pill cond-${asset.condition.toLowerCase().replace(/\s+/g, "-")}`}>
                        {asset.condition}
                      </span>
                    </div>
                    <div className="idash-asset-meta">
                      Tag: <span className="font-mono text-cyan">{asset.assetTag}</span> • Custodian:{" "}
                      <strong>{asset.custodian}</strong>
                    </div>
                    <div className="idash-asset-val-row">
                      <span>Location: {asset.location}</span>
                      <strong className="font-mono text-emerald">
                        Val: GH₵{asset.currentValueCedi.toLocaleString()}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Strip: Recent Stock Movements & Requisitions */}
        <div className="idash-two-col" style={{ marginTop: "1.5rem" }}>
          {/* Recent Stock In/Outflows */}
          <div className="idash-card">
            <div className="idash-card-hdr">
              <div className="idash-hdr-left">
                <span>🔄</span>
                <div>
                  <h3>Recent Stock Movements & Inflow/Outflows</h3>
                  <p>Real-time stores ledger documenting issues and procurement deliveries</p>
                </div>
              </div>
              <button
                className="idash-btn-link"
                onClick={() => navigate("/stock-movements")}
              >
                Movement Ledger →
              </button>
            </div>

            <div className="idash-movement-list">
              {movements.slice(0, 4).map((mov) => (
                <div key={mov.id} className="idash-mov-item">
                  <div
                    className={`idash-mov-badge ${
                      mov.movementType === "Stock Received"
                        ? "mov-inflow"
                        : mov.movementType === "Stock Issued"
                        ? "mov-outflow"
                        : "mov-adjust"
                    }`}
                  >
                    {mov.movementType === "Stock Received" ? "📥 IN" : mov.movementType === "Stock Issued" ? "📤 OUT" : "⚙️ ADJ"}
                  </div>
                  <div className="idash-mov-content">
                    <div className="idash-mov-title-row">
                      <strong>{mov.itemName}</strong>
                      <span className="font-mono font-bold">
                        {mov.movementType === "Stock Received" ? "+" : "-"}{Math.abs(mov.quantity)} {mov.unit}
                      </span>
                    </div>
                    <div className="idash-mov-detail">
                      {mov.recipientOrSource} • Ref: <span className="font-mono">{mov.referenceDoc}</span>
                    </div>
                    <div className="idash-mov-date">
                      {mov.date} • Authorized: {mov.authorizedBy}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Purchase Requests */}
          <div className="idash-card">
            <div className="idash-card-hdr">
              <div className="idash-hdr-left">
                <span>📝</span>
                <div>
                  <h3>Departmental Purchase Requisitions</h3>
                  <p>Pending and approved faculty procurement requests awaiting fulfillment</p>
                </div>
              </div>
              <button
                className="idash-btn-link"
                onClick={() => navigate("/purchase-requests")}
              >
                All Requests →
              </button>
            </div>

            <div className="idash-pr-list">
              {purchaseRequests.map((pr) => (
                <div key={pr.id} className="idash-pr-item">
                  <div className="idash-pr-left">
                    <div className="idash-pr-title">
                      <strong>{pr.targetItem}</strong>
                      <span className={`idash-pr-status pr-status-${pr.status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {pr.status}
                      </span>
                    </div>
                    <div className="idash-pr-meta">
                      Dept: <strong>{pr.department}</strong> • By: {pr.requestedBy}
                    </div>
                    <div className="idash-pr-just">"{pr.justification}"</div>
                  </div>
                  <div className="idash-pr-right">
                    <div className="idash-pr-cost font-mono text-emerald">
                      {pr.estimatedCostFormatted}
                    </div>
                    <div className="idash-pr-qty">Qty: {pr.quantity} {pr.unit}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
