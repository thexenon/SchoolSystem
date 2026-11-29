import { getActiveSchoolId, isPlatformAdminAuthenticated } from "../Platform Administration/schoolAdminAuth";

const API_BASE_URL = "http://localhost:5000/api";

/**
 * Multi-Tenant Fetch Interceptor
 * Injects tenant X-School-Id and supervisory headers into every request
 */
async function tenantFetch(url, options = {}) {
  const schoolId = getActiveSchoolId();
  const isPlatformBoss = isPlatformAdminAuthenticated();

  const headers = {
    ...(options.headers || {}),
    "X-School-Id": schoolId,
    "X-Platform-Boss": isPlatformBoss ? "true" : "false",
  };

  return fetch(url, { ...options, headers });
}

/**
 * Check if PostgreSQL Backend is online
 */
export async function checkDatabaseHealth() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/health`, { method: "GET" });
    if (!res.ok) throw new Error("Health check failed");
    return await res.json();
  } catch (err) {
    return {
      status: "offline",
      error: err.message,
      database: { connected: false },
    };
  }
}

/**
 * Admissions & Enrollment API
 */
export async function apiGetApplicants() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/admissions`);
    if (!res.ok) throw new Error("Failed to fetch from backend");
    const data = await res.json();
    return { success: true, source: "postgresql", data };
  } catch (err) {
    return { success: false, source: "localStorage", error: err.message };
  }
}

export async function apiSaveApplication(applicantData) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/admissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(applicantData),
    });
    if (!res.ok) throw new Error("Backend save failed");
    return await res.json();
  } catch (err) {
    console.warn("Backend unavailable, persisting locally:", err);
    return null;
  }
}

export async function apiSaveReview(id, reviewScores, status) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/admissions/${id}/review`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewScores, status }),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSaveDecision(id, admissionDecision, status) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/admissions/${id}/decision`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ admissionDecision, status }),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiConfirmEnrollment(id, enrollment) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/admissions/${id}/enroll`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrollment }),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Enrolled Students API
 */
export async function apiGetStudents() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/students`);
    if (!res.ok) throw new Error("Failed to fetch from backend");
    return await res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Finance & Fees API
 */
export async function apiGetInvoices() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/fees/invoices`);
    return await res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Inventory & Asset Management API (Module 17)
 */
export async function apiGetInventoryItems() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/inventory/items`);
    if (!res.ok) throw new Error("Failed to fetch inventory");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSaveInventoryItem(item) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/inventory/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetAssets() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/inventory/assets`);
    if (!res.ok) throw new Error("Failed to fetch assets");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetSuppliers() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/inventory/suppliers`);
    if (!res.ok) throw new Error("Failed to fetch suppliers");
    return await res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Academic Structure API
 */
export async function apiGetClasses() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/academics/classes`);
    if (!res.ok) throw new Error("Failed to fetch classes");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetDepartments() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/academics/departments`);
    if (!res.ok) throw new Error("Failed to fetch departments");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetSubjects() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/academics/subjects`);
    if (!res.ok) throw new Error("Failed to fetch subjects");
    return await res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Timetable Management API
 */
export async function apiGetRooms() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/timetables/rooms`);
    if (!res.ok) throw new Error("Failed to fetch rooms");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetTimetableSlots(classId) {
  try {
    const query = classId ? `?classId=${encodeURIComponent(classId)}` : "";
    const res = await tenantFetch(`${API_BASE_URL}/timetables/slots${query}`);
    if (!res.ok) throw new Error("Failed to fetch timetable slots");
    return await res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Communication and Notifications API (Module 18)
 */
export async function apiGetAnnouncements() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/communication/announcements`);
    if (!res.ok) throw new Error("Failed to fetch announcements");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiCreateAnnouncement(notice) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/communication/announcements`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(notice),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSendMessage(message) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/communication/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSendSMS(smsPayload) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/communication/sms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(smsPayload),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiMarkNotificationRead(id) {
  return { success: true, id };
}

export async function apiGetCommunicationTemplates() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/communication/templates`);
    if (!res.ok) throw new Error("Failed to fetch templates");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetCommunicationHistory() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/communication/history`);
    if (!res.ok) throw new Error("Failed to fetch history");
    return await res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Reports and Analytics API (Module 19)
 */
export async function apiGetEnrollmentReports() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/reports/enrollment`);
    if (!res.ok) throw new Error("Failed to fetch enrollment report");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetFeeReports() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/reports/fees`);
    if (!res.ok) throw new Error("Failed to fetch fee report");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetCustomReports() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/reports/custom`);
    if (!res.ok) throw new Error("Failed to fetch custom reports");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSaveCustomReport(report) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/reports/custom`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetExportJobs() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/reports/exports`);
    if (!res.ok) throw new Error("Failed to fetch export jobs");
    return await res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Module 20: System Settings, Security and Audit API
 */
export async function apiGetSchoolSettings() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/school`);
    if (!res.ok) throw new Error("Failed to fetch school settings");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSaveSchoolSettings(settings) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/school`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetRolePermissions() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/roles`);
    if (!res.ok) throw new Error("Failed to fetch role permissions");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSaveRolePermissions(roles) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/roles`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(roles),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetSecurityPolicies() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/security`);
    if (!res.ok) throw new Error("Failed to fetch security policies");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSaveSecurityPolicies(policies) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/security`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(policies),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetLoginHistory() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/logins`);
    if (!res.ok) throw new Error("Failed to fetch login history");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetAuditTrail() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/audit`);
    if (!res.ok) throw new Error("Failed to fetch audit trail");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiRecordAuditLog(log) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(log),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetImportExportJobs() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/jobs`);
    if (!res.ok) throw new Error("Failed to fetch import export jobs");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiCreateImportExportJob(job) {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(job),
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiGetBackupStatus() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/backups`);
    if (!res.ok) throw new Error("Failed to fetch backups");
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiTriggerBackup() {
  try {
    const res = await tenantFetch(`${API_BASE_URL}/settings/backups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function apiSaveIntegrations(integrations) {
  try {
    return { success: true, integrations };
  } catch (err) {
    return null;
  }
}

export async function apiSaveDataManagement(data) {
  try {
    return { success: true, data };
  } catch (err) {
    return null;
  }
}
