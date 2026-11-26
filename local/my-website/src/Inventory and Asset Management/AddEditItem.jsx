import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import InventoryNav from "./InventoryNav";
import {
  getInventoryItems,
  saveInventoryItems,
  getSuppliers,
} from "./inventoryData";
import "./AddEditItem.css";

const CATEGORIES = [
  "Classroom Stationery",
  "Science & Lab Equipment",
  "Sports & Athletics",
  "Health & Sanitation",
  "IT & Peripherals",
];

const UNITS = [
  "Reams",
  "Boxes",
  "Sets",
  "Bundles (50 ea)",
  "Pieces",
  "Jerrycans",
  "Bottles",
  "Packs",
];

export default function AddEditItem() {
  const location = useLocation();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState("");
  const [toast, setToast] = useState(null);

  // Form Fields
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Classroom Stationery");
  const [quantityOnHand, setQuantityOnHand] = useState("50");
  const [unitOfMeasure, setUnitOfMeasure] = useState("Boxes");
  const [reorderLevel, setReorderLevel] = useState("15");
  const [unitCostCedi, setUnitCostCedi] = useState("65.00");
  const [locationName, setLocationName] = useState("Main Central Store - Bay 1");
  const [supplierId, setSupplierId] = useState("SUP-001");
  const [description, setDescription] = useState("");

  useEffect(() => {
    const loadedItems = getInventoryItems();
    const loadedSuppliers = getSuppliers();
    setItems(loadedItems);
    setSuppliers(loadedSuppliers);

    const params = new URLSearchParams(location.search);
    const id = params.get("id");

    if (id && loadedItems.some((i) => i.id === id)) {
      const found = loadedItems.find((i) => i.id === id);
      setIsEditing(true);
      setEditId(id);
      setName(found.name);
      setSku(found.sku);
      setCategory(found.category);
      setQuantityOnHand(String(found.quantityOnHand));
      setUnitOfMeasure(found.unitOfMeasure);
      setReorderLevel(String(found.reorderLevel));
      setUnitCostCedi(String(found.unitCostCedi));
      setLocationName(found.location);
      setSupplierId(found.supplierId || "SUP-001");
      setDescription(found.description || "");
    } else {
      setIsEditing(false);
      setEditId("");
      setSku(`SKU-${Math.floor(Math.random() * 8000 + 1000)}`);
    }
  }, [location.search]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const qty = Number(quantityOnHand) || 0;
  const cost = Number(unitCostCedi) || 0;
  const calculatedTotal = qty * cost;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Please enter an item name.");
      return;
    }

    const supplierObj = suppliers.find((s) => s.id === supplierId) || {
      name: "Accra Stationers & Academic Supplies Ltd",
    };

    const isLow = qty <= Number(reorderLevel);

    if (isEditing) {
      const updated = items.map((i) =>
        i.id === editId
          ? {
              ...i,
              name: name.trim(),
              sku: sku.trim(),
              category,
              quantityOnHand: qty,
              unitOfMeasure,
              reorderLevel: Number(reorderLevel) || 10,
              unitCostCedi: cost,
              unitCostFormatted: `GH₵${cost.toFixed(2)}`,
              totalValueCedi: calculatedTotal,
              location: locationName.trim(),
              supplierId,
              supplierName: supplierObj.name,
              status: isLow ? "Low Stock" : "In Stock",
              description: description.trim(),
            }
          : i
      );
      saveInventoryItems(updated);
      showToast(`Stock item "${name}" updated successfully!`);
    } else {
      const newId = `INV-ITEM-${String(items.length + 1).padStart(3, "0")}`;
      const newItem = {
        id: newId,
        name: name.trim(),
        sku: sku.trim(),
        category,
        quantityOnHand: qty,
        unitOfMeasure,
        reorderLevel: Number(reorderLevel) || 10,
        unitCostCedi: cost,
        unitCostFormatted: `GH₵${cost.toFixed(2)}`,
        totalValueCedi: calculatedTotal,
        location: locationName.trim(),
        supplierId,
        supplierName: supplierObj.name,
        status: isLow ? "Low Stock" : "In Stock",
        lastRestocked: new Date().toISOString().split("T")[0],
        description: description.trim(),
      };
      saveInventoryItems([newItem, ...items]);
      showToast(`New stock item "${name}" added to catalog with ID: ${newId}!`);
    }

    setTimeout(() => {
      navigate("/inventory-list");
    }, 1200);
  };

  return (
    <div className="aedit-page-container">
      {toast && (
        <div className="aedit-toast">
          <span>✓</span> {toast}
        </div>
      )}

      <InventoryNav
        title={isEditing ? `Edit Item: ${name}` : "Register New Stock Item"}
        subtitle="Record procurement specifications, unit valuations in Ghanaian Cedi (GH₵), reorder parameters, and storage allocation"
        badge="Inventory Module • Screen 3 of 9"
      />

      <div className="aedit-content-wrap">
        <form onSubmit={handleSubmit} className="aedit-form-card">
          <div className="aedit-form-header">
            <span className="aedit-tag">
              {isEditing ? `EDITING • ${editId}` : "NEW INVENTORY ENTRY"}
            </span>
            <h2>{isEditing ? `Update Item: ${name}` : "Register New Inventory Item"}</h2>
            <p>Maintain accurate catalog numbers, reorder safety thresholds, and vendor linkages</p>
          </div>

          {/* Section 1: Core Specifications */}
          <div className="aedit-section-title">
            <span>🏷️</span> Item Identification & Categorization
          </div>

          <div className="aedit-form-row">
            <div className="aedit-form-group" style={{ flex: 2 }}>
              <label>Item Name / Description *</label>
              <input
                type="text"
                placeholder="e.g. Graph & Mathematics Exercise Books (80 Pages)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="aedit-form-group">
              <label>SKU / Barcode Reference *</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="aedit-form-row">
            <div className="aedit-form-group">
              <label>Inventory Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="aedit-form-group">
              <label>Unit of Measure *</label>
              <select
                value={unitOfMeasure}
                onChange={(e) => setUnitOfMeasure(e.target.value)}
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div className="aedit-form-group">
              <label>Designated Primary Supplier *</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Section 2: Quantities & Valuation in GH₵ */}
          <div className="aedit-section-title">
            <span>💰</span> Stock Quantities & Valuation (Ghanaian Cedi • GH₵)
          </div>

          <div className="aedit-form-row">
            <div className="aedit-form-group">
              <label>Current Physical Stock on Hand *</label>
              <input
                type="number"
                min="0"
                value={quantityOnHand}
                onChange={(e) => setQuantityOnHand(e.target.value)}
                required
              />
            </div>

            <div className="aedit-form-group">
              <label>Reorder Safety Threshold (Alert Level) *</label>
              <input
                type="number"
                min="1"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                required
              />
            </div>

            <div className="aedit-form-group">
              <label>Unit Procurement Cost (GH₵) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={unitCostCedi}
                onChange={(e) => setUnitCostCedi(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Live Valuation Box */}
          <div className="aedit-valuation-box">
            <div className="aedit-val-calc">
              <div className="aedit-val-lbl">Computed Stock Line Value:</div>
              <div className="aedit-val-num font-mono text-emerald">
                GH₵{calculatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <small className="text-muted">
                Formula: {qty} {unitOfMeasure} × GH₵{cost.toFixed(2)} unit cost
              </small>
            </div>

            <div className="aedit-val-status">
              <span className="aedit-status-lbl">Initial Stock Status:</span>
              <span
                className={`aedit-badge ${
                  qty <= Number(reorderLevel) ? "badge-low" : "badge-ok"
                }`}
              >
                {qty <= Number(reorderLevel) ? "⚠️ Will Trigger Low Stock Alert" : "✓ Normal Safety Stock"}
              </span>
            </div>
          </div>

          {/* Section 3: Physical Location & Details */}
          <div className="aedit-section-title">
            <span>📍</span> Physical Storeroom Location & Notes
          </div>

          <div className="aedit-form-row">
            <div className="aedit-form-group" style={{ flex: 2 }}>
              <label>Campus Storeroom Location / Bay / Bin *</label>
              <input
                type="text"
                placeholder="e.g. Main Central Store - Bay 3A / Shelf 2"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="aedit-form-group" style={{ marginTop: "0.8rem" }}>
            <label>Usage Guidelines & Technical Specifications:</label>
            <textarea
              rows={3}
              placeholder="Enter details on required storage temperatures, handling precautions, or curriculum allocations..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Form Actions */}
          <div className="aedit-form-actions">
            <button
              type="button"
              className="aedit-btn-cancel"
              onClick={() => navigate("/inventory-list")}
            >
              Cancel & Return
            </button>
            <button type="submit" className="aedit-btn-submit">
              {isEditing ? "💾 Save Updated Stock Item" : "🚀 Create Stock Item in Register"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
