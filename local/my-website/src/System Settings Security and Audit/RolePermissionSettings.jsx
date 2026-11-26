import React, { useState, useEffect } from "react";
import SecuritySettingsNav from "./SecuritySettingsNav";
import { getRoles, saveRoles, recordAuditLog } from "./securitySettingsData";
import { apiSaveRolePermissions } from "../api/apiClient";
import "./RolePermissionSettings.css";

const MODULE_KEYS = [
  { key: "academics", label: "📚 Academics & Grading", icon: "📚" },
  { key: "admissions", label: "🏛️ Admissions & Enrollment", icon: "🏛️" },
  { key: "finance", label: "💰 Fees & Billing (GH₵)", icon: "💰" },
  { key: "attendance", label: "📅 Student Attendance", icon: "📅" },
  { key: "inventory", label: "📦 Inventory & Assets", icon: "📦" },
  { key: "communication", label: "📢 SMS & Broadcasts", icon: "📢" },
  { key: "reports", label: "📊 Analytics & Reports", icon: "📊" },
  { key: "settings", label: "⚙️ System Configuration", icon: "⚙️" },
];

export default function RolePermissionSettings() {
  const [roles, setRoles] = useState(getRoles);
  const [selectedRoleId, setSelectedRoleId] = useState("role-2");
  const [saveStatus, setSaveStatus] = useState(null);
  const [showNewRoleModal, setShowNewRoleModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

  useEffect(() => {
    const handleUpdate = () => {
      setRoles(getRoles());
    };
    window.addEventListener("schoolerp_settings_updated", handleUpdate);
    return () => window.removeEventListener("schoolerp_settings_updated", handleUpdate);
  }, []);

  const handleTogglePermission = (moduleKey, actionKey) => {
    if (selectedRole.isSystem && selectedRole.id === "role-1") {
      alert("Platform Administrator permissions are immutable for system security.");
      return;
    }

    const updatedRoles = roles.map((role) => {
      if (role.id === selectedRoleId) {
        const currentModPerms = role.permissions[moduleKey] || {
          view: false,
          create: false,
          edit: false,
          delete: false,
          export: false,
        };
        return {
          ...role,
          permissions: {
            ...role.permissions,
            [moduleKey]: {
              ...currentModPerms,
              [actionKey]: !currentModPerms[actionKey],
            },
          },
        };
      }
      return role;
    });

    setRoles(updatedRoles);
  };

  const handleSaveMatrix = async () => {
    saveRoles(roles);
    await apiSaveRolePermissions(roles);

    recordAuditLog({
      userName: "Kwame Mensah",
      userRole: "School Administrator",
      module: "Role and Permission Settings",
      action: "PERMISSION_ALTER",
      target: `Role: ${selectedRole.name}`,
      ipAddress: "197.251.132.45",
      details: `Modified access control matrix permissions for role ${selectedRole.name}.`,
      severity: "High",
    });

    setSaveStatus(`Permissions for "${selectedRole.name}" successfully updated.`);
    setTimeout(() => setSaveStatus(null), 4000);
  };

  const handleCreateRole = (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    const newRole = {
      id: `role-custom-${Date.now()}`,
      name: newRoleName.trim(),
      description: newRoleDesc.trim() || "Custom designated institutional role.",
      userCount: 0,
      badgeColor: "teal",
      isSystem: false,
      permissions: {
        academics: { view: true, create: false, edit: false, delete: false, export: false },
        admissions: { view: false, create: false, edit: false, delete: false, export: false },
        finance: { view: false, create: false, edit: false, delete: false, export: false },
        attendance: { view: true, create: false, edit: false, delete: false, export: false },
        inventory: { view: false, create: false, edit: false, delete: false, export: false },
        communication: { view: false, create: false, edit: false, delete: false, export: false },
        reports: { view: false, create: false, edit: false, delete: false, export: false },
        settings: { view: false, create: false, edit: false, delete: false, export: false },
      },
    };

    const updated = [...roles, newRole];
    setRoles(updated);
    saveRoles(updated);
    setSelectedRoleId(newRole.id);
    setShowNewRoleModal(false);
    setNewRoleName("");
    setNewRoleDesc("");

    recordAuditLog({
      userName: "Kwame Mensah",
      userRole: "School Administrator",
      module: "Role and Permission Settings",
      action: "CREATE_ROLE",
      target: newRole.name,
      ipAddress: "197.251.132.45",
      details: `Created new custom access role: ${newRole.name}`,
      severity: "Medium",
    });
  };

  return (
    <div className="role-permissions-page">
      <SecuritySettingsNav
        title="Role & Permission Settings"
        subtitle="Configure role-based access control (RBAC), module capabilities and privilege boundaries"
        onActionClick={handleSaveMatrix}
        actionLabel="Save Permissions"
        actionIcon="🛡️"
      />

      <main className="role-permissions-container">
        {saveStatus && (
          <div className="role-toast-banner" role="alert">
            <span>✅</span>
            <span>{saveStatus}</span>
          </div>
        )}

        <div className="role-layout-grid">
          {/* Role Selection Column */}
          <aside className="role-selector-card">
            <div className="role-card-header">
              <h3>Defined User Roles</h3>
              <button
                type="button"
                className="btn-add-role"
                onClick={() => setShowNewRoleModal(true)}
              >
                + New Role
              </button>
            </div>

            <div className="role-list">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className={`role-item-btn ${selectedRoleId === role.id ? "active" : ""}`}
                  onClick={() => setSelectedRoleId(role.id)}
                >
                  <div className="role-item-main">
                    <span className="role-item-name">{role.name}</span>
                    <span className={`role-badge ${role.badgeColor}`}>
                      {role.userCount} users
                    </span>
                  </div>
                  <p className="role-item-desc">{role.description}</p>
                </div>
              ))}
            </div>
          </aside>

          {/* Permission Matrix Area */}
          <section className="permission-matrix-panel">
            <div className="matrix-top-bar">
              <div>
                <h2>{selectedRole.name}</h2>
                <p className="matrix-role-desc">{selectedRole.description}</p>
              </div>

              <div className="matrix-action-cluster">
                {selectedRole.isSystem ? (
                  <span className="badge-system-locked">🔒 Core System Role</span>
                ) : (
                  <span className="badge-custom-role">✨ Custom Role</span>
                )}
                <button
                  type="button"
                  className="btn-save-matrix"
                  onClick={handleSaveMatrix}
                >
                  💾 Save Role Matrix
                </button>
              </div>
            </div>

            {selectedRole.id === "role-1" && (
              <div className="banner-immutable-info">
                ℹ️ The Platform Administrator retains superuser authority across all modules and cannot be restricted.
              </div>
            )}

            {/* Matrix Table */}
            <div className="matrix-table-wrap">
              <table className="permissions-table">
                <thead>
                  <tr>
                    <th>System Module</th>
                    <th className="th-center">View / Read</th>
                    <th className="th-center">Create / Add</th>
                    <th className="th-center">Edit / Update</th>
                    <th className="th-center">Delete / Purge</th>
                    <th className="th-center">Export Data</th>
                  </tr>
                </thead>
                <tbody>
                  {MODULE_KEYS.map((mod) => {
                    const perms = selectedRole.permissions[mod.key] || {
                      view: false,
                      create: false,
                      edit: false,
                      delete: false,
                      export: false,
                    };

                    return (
                      <tr key={mod.key}>
                        <td className="module-title-cell">
                          <strong>{mod.label}</strong>
                        </td>
                        <td className="th-center">
                          <input
                            type="checkbox"
                            className="perm-checkbox"
                            checked={perms.view}
                            disabled={selectedRole.id === "role-1"}
                            onChange={() => handleTogglePermission(mod.key, "view")}
                            title="View access"
                          />
                        </td>
                        <td className="th-center">
                          <input
                            type="checkbox"
                            className="perm-checkbox"
                            checked={perms.create}
                            disabled={selectedRole.id === "role-1"}
                            onChange={() => handleTogglePermission(mod.key, "create")}
                            title="Create access"
                          />
                        </td>
                        <td className="th-center">
                          <input
                            type="checkbox"
                            className="perm-checkbox"
                            checked={perms.edit}
                            disabled={selectedRole.id === "role-1"}
                            onChange={() => handleTogglePermission(mod.key, "edit")}
                            title="Edit access"
                          />
                        </td>
                        <td className="th-center">
                          <input
                            type="checkbox"
                            className="perm-checkbox danger-checkbox"
                            checked={perms.delete}
                            disabled={selectedRole.id === "role-1"}
                            onChange={() => handleTogglePermission(mod.key, "delete")}
                            title="Delete access"
                          />
                        </td>
                        <td className="th-center">
                          <input
                            type="checkbox"
                            className="perm-checkbox"
                            checked={perms.export}
                            disabled={selectedRole.id === "role-1"}
                            onChange={() => handleTogglePermission(mod.key, "export")}
                            title="Export data"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      {/* New Custom Role Modal */}
      {showNewRoleModal && (
        <div className="role-modal-overlay">
          <div className="role-modal-card">
            <h3>Create Custom User Role</h3>
            <form onSubmit={handleCreateRole}>
              <div className="form-group-modal">
                <label>Role Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Housemaster, Head Librarian"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group-modal">
                <label>Role Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe operational responsibilities..."
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                />
              </div>
              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowNewRoleModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-confirm">
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
