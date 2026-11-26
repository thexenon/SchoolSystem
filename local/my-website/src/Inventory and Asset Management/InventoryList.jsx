import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InventoryNav from "./InventoryNav";
import { getInventoryItems, saveInventoryItems } from "./inventoryData";
import "./InventoryList.css";

const CATEGORIES = [
  "All",
  "Classroom Stationery",
  "Science & Lab Equipment",
  "Sports & Athletics",
  "Health & Sanitation",
  "IT & Peripherals",
];

export default function InventoryList() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockStatusFilter, setStockStatusFilter] = useState("All");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setItems(getInventoryItems());
    const handler = (e) => {
      if (e.detail?.type === "items") setItems(e.detail.data);
      else setItems(getInventoryItems());
    };
    window.addEventListener("inventoryDataChanged", handler);
    return () => window.removeEventListener("inventoryDataChanged", handler);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteItem = (id, name) => {
    if (window.confirm(`Are you sure you want to retire stock item: "${name}" (${id})?`)) {
      const updated = items.filter((i) => i.id !== id);
      saveInventoryItems(updated);
      setItems(updated);
      showToast(`Item "${name}" removed from inventory register.`);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.supplierName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;

    let matchesStatus = true;
    if (stockStatusFilter === "Low Stock") {
      matchesStatus = item.status === "Low Stock" || Number(item.quantityOnHand) <= Number(item.reorderLevel);
    } else if (stockStatusFilter === "In Stock") {
      matchesStatus = item.status === "In Stock" && Number(item.quantityOnHand) > Number(item.reorderLevel);
    } else if (stockStatusFilter === "Out of Stock") {
      matchesStatus = Number(item.quantityOnHand) === 0;
    }

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalFilteredValue = filteredItems.reduce(
    (acc, i) => acc + (Number(i.totalValueCedi) || Number(i.quantityOnHand) * Number(i.unitCostCedi) || 0),
    0
  );

  return (
    <div className="ilist-page-container">
      {toast && (
        <div className="ilist-toast">
          <span>✓</span> {toast}
        </div>
      )}

      <InventoryNav
        title="School Supplies & Equipment Register"
        subtitle="Catalog of teaching materials, stationery, laboratory apparatus, and athletic supplies across campus stores"
        badge="Inventory Module • Screen 2 of 9"
      />

      <div className="ilist-content-wrap">
        {/* Top Summary Bar */}
        <div className="ilist-metrics-strip">
          <div className="ilist-metric-pill">
            <span className="ilist-pill-icon">📦</span>
            <div>
              <div className="ilist-pill-val">{items.length}</div>
              <div className="ilist-pill-lbl">Distinct Stock Lines</div>
            </div>
          </div>

          <div className="ilist-metric-pill">
            <span className="ilist-pill-icon">📊</span>
            <div>
              <div className="ilist-pill-val font-mono text-cyan">
                {items.reduce((acc, i) => acc + (Number(i.quantityOnHand) || 0), 0).toLocaleString()}
              </div>
              <div className="ilist-pill-lbl">Total Physical Units</div>
            </div>
          </div>

          <div className="ilist-metric-pill">
            <span className="ilist-pill-icon">💰</span>
            <div>
              <div className="ilist-pill-val font-mono text-emerald">
                GH₵{totalFilteredValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="ilist-pill-lbl">Filtered Inventory Valuation</div>
            </div>
          </div>

          <div className="ilist-metric-pill">
            <span className="ilist-pill-icon">⚠️</span>
            <div>
              <div className="ilist-pill-val font-mono text-amber">
                {items.filter((i) => i.status === "Low Stock" || i.quantityOnHand <= i.reorderLevel).length}
              </div>
              <div className="ilist-pill-lbl">Items Below Threshold</div>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="ilist-filter-bar">
          <div className="ilist-search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search by item name, SKU, storeroom, or supplier..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && <button onClick={() => setSearchTerm("")}>✕</button>}
          </div>

          <div className="ilist-filter-actions">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>

            <select
              value={stockStatusFilter}
              onChange={(e) => setStockStatusFilter(e.target.value)}
            >
              <option value="All">All Stock Levels</option>
              <option value="In Stock">In Stock (&gt; Safety Level)</option>
              <option value="Low Stock">⚠️ Low Stock (Reorder Needed)</option>
              <option value="Out of Stock">❌ Out of Stock (Zero Units)</option>
            </select>

            <button
              className="ilist-btn-add-new"
              onClick={() => navigate("/inventory-item-edit")}
            >
              ➕ Add Stock Item
            </button>
          </div>
        </div>

        {/* Inventory Master Table */}
        <div className="ilist-table-card">
          <div className="ilist-table-scroll">
            <table className="ilist-table">
              <thead>
                <tr>
                  <th>SKU / Item Ref</th>
                  <th>Item Description & Storeroom</th>
                  <th>Category</th>
                  <th>Stock on Hand</th>
                  <th>Reorder Level</th>
                  <th>Unit Cost (GH₵)</th>
                  <th>Total Valuation (GH₵)</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="ilist-empty-state">
                      No stock items found matching your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const isLow = Number(item.quantityOnHand) <= Number(item.reorderLevel);
                    const totalVal = Number(item.quantityOnHand) * Number(item.unitCostCedi);

                    return (
                      <tr key={item.id}>
                        <td>
                          <span className="ilist-sku-tag font-mono">{item.sku}</span>
                          <div className="ilist-id-sub font-mono">{item.id}</div>
                        </td>
                        <td>
                          <div className="ilist-item-name">{item.name}</div>
                          <div className="ilist-loc-sub">📍 {item.location}</div>
                          <div className="ilist-supp-sub">🏭 {item.supplierName}</div>
                        </td>
                        <td>
                          <span className="ilist-cat-badge">{item.category}</span>
                        </td>
                        <td>
                          <div className="ilist-qty-val font-mono">
                            {item.quantityOnHand}{" "}
                            <span className="ilist-unit-label">{item.unitOfMeasure}</span>
                          </div>
                        </td>
                        <td>
                          <span className="text-muted font-mono">
                            {item.reorderLevel} {item.unitOfMeasure}
                          </span>
                        </td>
                        <td>
                          <span className="font-mono text-cyan font-semibold">
                            {item.unitCostFormatted}
                          </span>
                        </td>
                        <td>
                          <strong className="font-mono text-emerald">
                            GH₵{totalVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </strong>
                        </td>
                        <td>
                          <span
                            className={`ilist-status-badge ${
                              isLow ? "status-low-stock" : "status-in-stock"
                            }`}
                          >
                            {isLow ? "⚠️ Low Stock" : "✓ In Stock"}
                          </span>
                        </td>
                        <td>
                          <div className="ilist-actions-cell">
                            <button
                              className="ilist-btn-action btn-edit"
                              title="Edit item attributes"
                              onClick={() => navigate(`/inventory-item-edit?id=${item.id}`)}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="ilist-btn-action btn-move"
                              title="Record stock receipt or issue"
                              onClick={() => navigate(`/stock-movements?item=${item.id}`)}
                            >
                              🔄 Move
                            </button>
                            <button
                              className="ilist-btn-action btn-del"
                              title="Retire item from active register"
                              onClick={() => handleDeleteItem(item.id, item.name)}
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
