import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import InventoryNav from "./InventoryNav";
import {
  getInventoryItems,
  saveInventoryItems,
  getStockMovements,
  saveStockMovements,
} from "./inventoryData";
import "./StockMovements.css";

export default function StockMovements() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [movements, setMovements] = useState([]);
  const [filterType, setFilterType] = useState("All");
  const [toast, setToast] = useState(null);

  // Form State
  const [selectedItemId, setSelectedItemId] = useState("");
  const [movementType, setMovementType] = useState("Stock Issued");
  const [quantity, setQuantity] = useState("10");
  const [recipientOrSource, setRecipientOrSource] = useState("");
  const [referenceDoc, setReferenceDoc] = useState("");
  const [authorizedBy, setAuthorizedBy] = useState("Mr. Patrick Mensah (Stores Officer)");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const loadedItems = getInventoryItems();
    const loadedMovements = getStockMovements();
    setItems(loadedItems);
    setMovements(loadedMovements);

    const params = new URLSearchParams(location.search);
    const itemParam = params.get("item");
    const actionParam = params.get("action");

    if (itemParam && loadedItems.some((i) => i.id === itemParam)) {
      setSelectedItemId(itemParam);
    } else if (loadedItems.length > 0) {
      setSelectedItemId(loadedItems[0].id);
    }

    if (actionParam === "receive") {
      setMovementType("Stock Received");
      setReferenceDoc(`PO-2026-${Math.floor(Math.random() * 8000 + 1000)}`);
    } else {
      setReferenceDoc(`REQ-2026-${Math.floor(Math.random() * 800 + 100)}`);
    }
  }, [location.search]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const selectedItem = items.find((i) => i.id === selectedItemId) || items[0];

  const handleLogMovement = (e) => {
    e.preventDefault();
    if (!selectedItem) return;

    const moveQty = parseInt(quantity, 10);
    if (isNaN(moveQty) || moveQty <= 0) {
      showToast("Please enter a valid positive quantity.");
      return;
    }

    if (movementType === "Stock Issued" && moveQty > selectedItem.quantityOnHand) {
      showToast(`Cannot issue ${moveQty} units! Current stock is only ${selectedItem.quantityOnHand} ${selectedItem.unitOfMeasure}.`);
      return;
    }

    let updatedQty = selectedItem.quantityOnHand;
    if (movementType === "Stock Received") {
      updatedQty += moveQty;
    } else if (movementType === "Stock Issued") {
      updatedQty -= moveQty;
    } else if (movementType === "Stock Adjustment") {
      updatedQty = moveQty; // Replaced with audited count
    }

    const isLow = updatedQty <= Number(selectedItem.reorderLevel);

    // 1. Update Inventory Item
    const updatedItems = items.map((i) =>
      i.id === selectedItem.id
        ? {
            ...i,
            quantityOnHand: updatedQty,
            totalValueCedi: updatedQty * Number(i.unitCostCedi),
            status: updatedQty === 0 ? "Out of Stock" : isLow ? "Low Stock" : "In Stock",
            lastRestocked: movementType === "Stock Received" ? new Date().toISOString().split("T")[0] : i.lastRestocked,
          }
        : i
    );

    // 2. Add Movement Log Entry
    const newMovement = {
      id: `MOV-2026-${Math.floor(Math.random() * 8000 + 1000)}`,
      date: new Date().toISOString().split("T")[0],
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      movementType,
      quantity: movementType === "Stock Issued" ? -moveQty : moveQty,
      unit: selectedItem.unitOfMeasure,
      recipientOrSource: recipientOrSource.trim() || (movementType === "Stock Received" ? selectedItem.supplierName : "Campus Department"),
      referenceDoc: referenceDoc.trim() || "DOC-AUTO-2026",
      authorizedBy: authorizedBy.trim(),
      notes: notes.trim() || "Routine stores movement logged.",
    };

    const updatedMovements = [newMovement, ...movements];

    saveInventoryItems(updatedItems);
    saveStockMovements(updatedMovements);
    setItems(updatedItems);
    setMovements(updatedMovements);

    showToast(`Successfully logged ${movementType}: ${moveQty} ${selectedItem.unitOfMeasure} of ${selectedItem.name}!`);
    setQuantity("10");
    setNotes("");
  };

  const filteredMovements = movements.filter((m) => {
    if (filterType === "All") return true;
    return m.movementType === filterType;
  });

  return (
    <div className="smov-page-container">
      {toast && (
        <div className="smov-toast">
          <span>✓</span> {toast}
        </div>
      )}

      <InventoryNav
        title="Stock Movements & Stores Inflow/Outflow Ledger"
        subtitle="Record procurement receipts, departmental requisitions, and physical audit adjustments with automatic balance updates"
        badge="Inventory Module • Screen 4 of 9"
      />

      <div className="smov-content-wrap">
        {/* Top Summary Metrics */}
        <div className="smov-metrics-row">
          <div className="smov-metric-card">
            <span className="smov-metric-icon">📥</span>
            <div>
              <div className="smov-metric-num text-emerald">
                {movements.filter((m) => m.movementType === "Stock Received").length}
              </div>
              <div className="smov-metric-lbl">Receipt Batches Logged</div>
            </div>
          </div>

          <div className="smov-metric-card">
            <span className="smov-metric-icon">📤</span>
            <div>
              <div className="smov-metric-num text-amber">
                {movements.filter((m) => m.movementType === "Stock Issued").length}
              </div>
              <div className="smov-metric-lbl">Departmental Dispatches</div>
            </div>
          </div>

          <div className="smov-metric-card">
            <span className="smov-metric-icon">⚙️</span>
            <div>
              <div className="smov-metric-num text-cyan">
                {movements.filter((m) => m.movementType === "Stock Adjustment").length}
              </div>
              <div className="smov-metric-lbl">Audit Adjustments</div>
            </div>
          </div>
        </div>

        {/* 2-Column Layout: Form & Ledger */}
        <div className="smov-workspace-grid">
          {/* Column 1: Record Movement Form */}
          <form onSubmit={handleLogMovement} className="smov-form-card">
            <div className="smov-card-header">
              <span className="smov-tag">STORES DISPATCH CONSOLE</span>
              <h3>Record Stock Movement</h3>
              <p>Execute stock in, stock out, or reconciliation with real-time inventory updates</p>
            </div>

            {/* Movement Type Radio Cards */}
            <div className="smov-type-selector">
              <label className={`smov-type-card ${movementType === "Stock Received" ? "type-inflow" : ""}`}>
                <input
                  type="radio"
                  name="movementType"
                  value="Stock Received"
                  checked={movementType === "Stock Received"}
                  onChange={() => setMovementType("Stock Received")}
                />
                <span className="smov-type-icon">📥</span>
                <div>
                  <strong>Stock Received (In)</strong>
                  <p>Restock delivery from supplier</p>
                </div>
              </label>

              <label className={`smov-type-card ${movementType === "Stock Issued" ? "type-outflow" : ""}`}>
                <input
                  type="radio"
                  name="movementType"
                  value="Stock Issued"
                  checked={movementType === "Stock Issued"}
                  onChange={() => setMovementType("Stock Issued")}
                />
                <span className="smov-type-icon">📤</span>
                <div>
                  <strong>Stock Issued (Out)</strong>
                  <p>Dispatched to faculty / dept</p>
                </div>
              </label>

              <label className={`smov-type-card ${movementType === "Stock Adjustment" ? "type-adjust" : ""}`}>
                <input
                  type="radio"
                  name="movementType"
                  value="Stock Adjustment"
                  checked={movementType === "Stock Adjustment"}
                  onChange={() => setMovementType("Stock Adjustment")}
                />
                <span className="smov-type-icon">⚙️</span>
                <div>
                  <strong>Adjustment</strong>
                  <p>Audit count reconciliation</p>
                </div>
              </label>
            </div>

            {/* Select Item */}
            <div className="smov-field">
              <label>Select Target Inventory Item *</label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                required
              >
                {items.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.quantityOnHand} {i.unitOfMeasure} in {i.location})
                  </option>
                ))}
              </select>
            </div>

            {selectedItem && (
              <div className="smov-item-glance">
                <div>
                  <strong>Current Stock:</strong>{" "}
                  <span className="font-mono text-cyan font-bold">
                    {selectedItem.quantityOnHand} {selectedItem.unitOfMeasure}
                  </span>
                </div>
                <div>
                  <strong>Unit Cost:</strong>{" "}
                  <span className="font-mono text-emerald">{selectedItem.unitCostFormatted}</span>
                </div>
                <div>
                  <strong>Location:</strong> {selectedItem.location}
                </div>
              </div>
            )}

            <div className="smov-form-row">
              <div className="smov-field">
                <label>
                  {movementType === "Stock Adjustment" ? "New Audited Physical Count *" : "Quantity to Move *"}
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>

              <div className="smov-field">
                <label>Reference Voucher / PO / Requisition *</label>
                <input
                  type="text"
                  placeholder="e.g. REQ-EXAM-2026 or PO-8810"
                  value={referenceDoc}
                  onChange={(e) => setReferenceDoc(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="smov-field">
              <label>
                {movementType === "Stock Received" ? "Supplier / Origin Source *" : "Recipient Faculty / Department *"}
              </label>
              <input
                type="text"
                placeholder={
                  movementType === "Stock Received"
                    ? "e.g. Accra Stationers Ltd (Delivery Note 401)"
                    : "e.g. Chemistry Lab / Secondary Science Faculty"
                }
                value={recipientOrSource}
                onChange={(e) => setRecipientOrSource(e.target.value)}
                required
              />
            </div>

            <div className="smov-field">
              <label>Authorizing Officer:</label>
              <input
                type="text"
                value={authorizedBy}
                onChange={(e) => setAuthorizedBy(e.target.value)}
                required
              />
            </div>

            <div className="smov-field">
              <label>Operational Notes & Remarks:</label>
              <textarea
                rows={2}
                placeholder="Detail reason for issuance, exam session, or audit variance notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button type="submit" className="smov-btn-submit">
              {movementType === "Stock Received"
                ? "📥 Receive Stock into Store"
                : movementType === "Stock Issued"
                ? "📤 Confirm Stock Dispatch"
                : "⚙️ Apply Physical Audit Count"}
            </button>
          </form>

          {/* Column 2: Movements Ledger History */}
          <div className="smov-ledger-card">
            <div className="smov-ledger-header">
              <div>
                <h3>Stock Movement Audit Ledger</h3>
                <p>Immutable history of all inventory flows</p>
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="smov-filter-select"
              >
                <option value="All">All Movements</option>
                <option value="Stock Received">Stock Received (Inflows)</option>
                <option value="Stock Issued">Stock Issued (Outflows)</option>
                <option value="Stock Adjustment">Adjustments</option>
              </select>
            </div>

            <div className="smov-ledger-list">
              {filteredMovements.length === 0 ? (
                <div className="smov-ledger-empty">No stock movements found.</div>
              ) : (
                filteredMovements.map((mov) => (
                  <div key={mov.id} className="smov-log-entry">
                    <div className="smov-log-top">
                      <span
                        className={`smov-badge ${
                          mov.movementType === "Stock Received"
                            ? "badge-in"
                            : mov.movementType === "Stock Issued"
                            ? "badge-out"
                            : "badge-adj"
                        }`}
                      >
                        {mov.movementType}
                      </span>
                      <span className="font-mono text-muted" style={{ fontSize: "0.75rem" }}>
                        {mov.date} • {mov.id}
                      </span>
                    </div>

                    <div className="smov-log-item-row">
                      <strong>{mov.itemName}</strong>
                      <span className="smov-log-qty font-mono font-bold">
                        {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity} {mov.unit}
                      </span>
                    </div>

                    <div className="smov-log-meta">
                      <span>Destination / Source: <strong>{mov.recipientOrSource}</strong></span>
                      <span>Ref: <strong className="font-mono">{mov.referenceDoc}</strong></span>
                    </div>

                    <div className="smov-log-auth">
                      Authorized by: {mov.authorizedBy}
                      {mov.notes && <em> — "{mov.notes}"</em>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
