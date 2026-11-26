import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InventoryNav from "./InventoryNav";
import { getSuppliers, saveSuppliers } from "./inventoryData";
import "./SupplierManagement.css";

const CATEGORIES = [
  "All Categories",
  "Stationery & Paper Supplies",
  "IT Hardware, Networking & AV",
  "Laboratory Chemicals & Glassware",
  "Athletics, Track & Field Gear",
  "Campus Maintenance & Facilities",
];

export default function SupplierManagement() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [toast, setToast] = useState(null);

  // Form State
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("+233 ");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState("Stationery & Paper Supplies");
  const [paymentTerms, setPaymentTerms] = useState("Net 30 Days (GH₵)");
  const [status, setStatus] = useState("Active Preferred");

  useEffect(() => {
    setSuppliers(getSuppliers());
    const handler = (e) => {
      if (e.detail?.type === "suppliers") setSuppliers(e.detail.data);
      else setSuppliers(getSuppliers());
    };
    window.addEventListener("inventoryDataChanged", handler);
    return () => window.removeEventListener("inventoryDataChanged", handler);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const openAddModal = () => {
    setEditingSupplier(null);
    setName("");
    setContactPerson("");
    setPhone("+233 24 ");
    setEmail("");
    setAddress("Accra, Ghana");
    setCategory("Stationery & Paper Supplies");
    setPaymentTerms("Net 30 Days (GH₵)");
    setStatus("Active Preferred");
    setModalOpen(true);
  };

  const openEditModal = (sup) => {
    setEditingSupplier(sup);
    setName(sup.name);
    setContactPerson(sup.contactPerson);
    setPhone(sup.phone);
    setEmail(sup.email);
    setAddress(sup.address);
    setCategory(sup.category);
    setPaymentTerms(sup.paymentTerms);
    setStatus(sup.status);
    setModalOpen(true);
  };

  const handleSaveSupplier = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingSupplier) {
      const updated = suppliers.map((s) =>
        s.id === editingSupplier.id
          ? {
              ...s,
              name: name.trim(),
              contactPerson: contactPerson.trim(),
              phone: phone.trim(),
              email: email.trim(),
              address: address.trim(),
              category,
              paymentTerms,
              status,
            }
          : s
      );
      saveSuppliers(updated);
      setSuppliers(updated);
      showToast(`Supplier "${name}" profile updated!`);
    } else {
      const newId = `SUP-${String(suppliers.length + 1).padStart(3, "0")}`;
      const newSup = {
        id: newId,
        name: name.trim(),
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        category,
        paymentTerms,
        status,
        rating: 4.8,
        totalOrdersCedi: 0,
      };
      const updated = [newSup, ...suppliers];
      saveSuppliers(updated);
      setSuppliers(updated);
      showToast(`Supplier "${name}" registered with Vendor Code: ${newId}!`);
    }

    setModalOpen(false);
  };

  const handleDelete = (id, supName) => {
    if (window.confirm(`Are you sure you want to delete vendor "${supName}"?`)) {
      const updated = suppliers.filter((s) => s.id !== id);
      saveSuppliers(updated);
      setSuppliers(updated);
      showToast(`Vendor "${supName}" deleted.`);
    }
  };

  const filteredSuppliers = suppliers.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === "All Categories" || s.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const totalProcurementValuation = suppliers.reduce((acc, s) => acc + (Number(s.totalOrdersCedi) || 0), 0);

  return (
    <div className="supm-page-container">
      {toast && (
        <div className="supm-toast">
          <span>✓</span> {toast}
        </div>
      )}

      <InventoryNav
        title="Institutional Supplier & Vendor Management"
        subtitle="Maintain authorized vendor directories, institutional payment terms in GH₵, and procurement track records"
        badge="Inventory Module • Screen 5 of 9"
      />

      <div className="supm-content-wrap">
        {/* Metric Bar */}
        <div className="supm-stats-row">
          <div className="supm-stat-card">
            <span className="supm-stat-icon">🏭</span>
            <div>
              <div className="supm-stat-val">{suppliers.length}</div>
              <div className="supm-stat-lbl">Registered Institutional Vendors</div>
            </div>
          </div>

          <div className="supm-stat-card">
            <span className="supm-stat-icon">⭐</span>
            <div>
              <div className="supm-stat-val text-cyan">
                {suppliers.filter((s) => s.status === "Active Preferred").length}
              </div>
              <div className="supm-stat-lbl">Active Preferred Suppliers</div>
            </div>
          </div>

          <div className="supm-stat-card">
            <span className="supm-stat-icon">💰</span>
            <div>
              <div className="supm-stat-val font-mono text-emerald">
                GH₵{totalProcurementValuation.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <div className="supm-stat-lbl">Historical Procurement Volume (GH₵)</div>
            </div>
          </div>
        </div>

        {/* Filter & Action Controls */}
        <div className="supm-filter-bar">
          <div className="supm-search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search vendor name, contact person, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && <button onClick={() => setSearchTerm("")}>✕</button>}
          </div>

          <div className="supm-filter-actions">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <button className="supm-btn-add" onClick={openAddModal}>
              ➕ Onboard New Supplier
            </button>
          </div>
        </div>

        {/* Supplier Cards Grid */}
        <div className="supm-grid">
          {filteredSuppliers.map((sup) => (
            <div key={sup.id} className="supm-card">
              <div className="supm-card-header">
                <div>
                  <div className="supm-card-id-row">
                    <span className="supm-id-tag font-mono">{sup.id}</span>
                    <span className={`supm-status-pill status-${sup.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {sup.status}
                    </span>
                  </div>
                  <h3>{sup.name}</h3>
                </div>
                <div className="supm-rating font-mono">
                  ★ {sup.rating}
                </div>
              </div>

              <div className="supm-category-strip">
                <span>🏷️ {sup.category}</span>
              </div>

              <div className="supm-details-list">
                <div className="supm-detail-item">
                  <span>Contact Liaison:</span>
                  <strong>{sup.contactPerson}</strong>
                </div>
                <div className="supm-detail-item">
                  <span>Phone Number:</span>
                  <strong className="text-cyan font-mono">{sup.phone}</strong>
                </div>
                <div className="supm-detail-item">
                  <span>Email Address:</span>
                  <strong>{sup.email}</strong>
                </div>
                <div className="supm-detail-item">
                  <span>Physical Address:</span>
                  <strong>{sup.address}</strong>
                </div>
                <div className="supm-detail-item">
                  <span>Credit / Payment Terms:</span>
                  <strong className="text-emerald">{sup.paymentTerms}</strong>
                </div>
                <div className="supm-detail-item">
                  <span>Historical Volume:</span>
                  <strong className="font-mono text-emerald">
                    GH₵{Number(sup.totalOrdersCedi).toLocaleString()}
                  </strong>
                </div>
              </div>

              <div className="supm-card-actions">
                <button
                  className="supm-btn-action btn-po"
                  onClick={() => navigate("/purchase-requests")}
                >
                  📝 Requisition
                </button>
                <button
                  className="supm-btn-action btn-edit"
                  onClick={() => openEditModal(sup)}
                >
                  ✏️ Edit Details
                </button>
                <button
                  className="supm-btn-action btn-del"
                  onClick={() => handleDelete(sup.id, sup.name)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Supplier Modal */}
      {modalOpen && (
        <div className="supm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="supm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="supm-modal-hdr">
              <h3>{editingSupplier ? "Update Supplier Profile" : "Register New Institutional Vendor"}</h3>
              <button onClick={() => setModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSaveSupplier}>
              <div className="supm-form-field">
                <label>Company / Enterprise Legal Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Accra Stationers & Academic Supplies Ltd"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="supm-form-row">
                <div className="supm-form-field">
                  <label>Primary Account Executive / Contact *</label>
                  <input
                    type="text"
                    placeholder="e.g. Kojo Asare"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    required
                  />
                </div>

                <div className="supm-form-field">
                  <label>Mobile Contact (+233...) *</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="supm-form-row">
                <div className="supm-form-field">
                  <label>Official Email Address *</label>
                  <input
                    type="email"
                    placeholder="orders@vendor.com.gh"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="supm-form-field">
                  <label>Procurement Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.filter((c) => c !== "All Categories").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="supm-form-field">
                <label>Business / Warehouse Physical Address *</label>
                <input
                  type="text"
                  placeholder="Street, area, city"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              <div className="supm-form-row">
                <div className="supm-form-field">
                  <label>Payment & Settlement Terms (GH₵)</label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                  >
                    <option value="Net 30 Days (GH₵)">Net 30 Days (GH₵)</option>
                    <option value="Net 15 Days (GH₵)">Net 15 Days (GH₵)</option>
                    <option value="50% Advance, 50% on Delivery (GH₵)">50% Advance, 50% on Delivery (GH₵)</option>
                    <option value="Immediate via MoMo / Bank Wire (GH₵)">Immediate via MoMo / Bank Wire (GH₵)</option>
                  </select>
                </div>

                <div className="supm-form-field">
                  <label>Vendor Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="Active Preferred">Active Preferred</option>
                    <option value="Active">Active Regular</option>
                    <option value="Under Review">Under Review</option>
                  </select>
                </div>
              </div>

              <div className="supm-modal-actions">
                <button
                  type="button"
                  className="supm-btn-cancel"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="supm-btn-save">
                  💾 {editingSupplier ? "Save Changes" : "Register Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
