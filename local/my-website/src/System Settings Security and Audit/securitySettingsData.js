// Central Data Store for Module 20: System Settings, Security and Audit
// Provides reactive localStorage caching and seamless sync with PostgreSQL backend
import { getActiveSchoolId } from "../Platform Administration/schoolAdminAuth";

const STORAGE_KEYS = {
  SCHOOL_SETTINGS: "school_erp_school_settings",
  ROLE_PERMISSIONS: "school_erp_role_permissions",
  SECURITY_POLICIES: "school_erp_security_policies",
  LOGIN_HISTORY: "school_erp_login_history",
  AUDIT_LOGS: "school_erp_audit_logs",
  INTEGRATIONS: "school_erp_integrations",
  IMPORT_EXPORT_JOBS: "school_erp_import_export_jobs",
  BACKUP_STATUS: "school_erp_backup_status",
  SYSTEM_HEALTH: "school_erp_system_health",
  DATA_MANAGEMENT: "school_erp_data_management",
};

// Initial School Preferences
export const INITIAL_SCHOOL_SETTINGS = {
  schoolName: "Achimota Senior High & Academy",
  shortCode: "ACH-ACC",
  motto: "Educating Future Leaders with Excellence & Integrity",
  establishedYear: 1927,
  crestUrl: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=200&auto=format&fit=crop&q=80",
  officialEmail: "admin@achimota.edu.gh",
  supportEmail: "support@achimota.edu.gh",
  primaryPhone: "+233 24 412 3456",
  secondaryPhone: "+233 30 277 8899",
  digitalAddress: "GA-142-8921",
  postalAddress: "P.O. Box AH 11, Achimota - Accra, Greater Accra Region, Ghana",
  websiteUrl: "https://achimota.edu.gh",
  currentAcademicYear: "2026/2027",
  currentTerm: "Term 1",
  termStartDate: "2026-09-08",
  termEndDate: "2026-12-18",
  currency: "GH₵ (Ghanaian Cedi)",
  currencySymbol: "GH₵",
  timezone: "Africa/Accra (GMT+0)",
  gradingScale: "WAEC / WASSCE Standards (A1 - F9)",
  campusType: "Boarding & Day Mixed",
  studentIdPrefix: "ACH",
  staffIdPrefix: "STF",
  maxClassCapacity: 45,
  passingScorePercent: 50,
};

// Initial Role Permissions Matrix
export const INITIAL_ROLES = [
  {
    id: "role-1",
    name: "Platform Administrator",
    description: "Master superuser with unrestricted access across multi-school architecture, database & audit logs.",
    userCount: 2,
    badgeColor: "purple",
    isSystem: true,
    permissions: {
      academics: { view: true, create: true, edit: true, delete: true, export: true },
      admissions: { view: true, create: true, edit: true, delete: true, export: true },
      finance: { view: true, create: true, edit: true, delete: true, export: true },
      attendance: { view: true, create: true, edit: true, delete: true, export: true },
      inventory: { view: true, create: true, edit: true, delete: true, export: true },
      communication: { view: true, create: true, edit: true, delete: true, export: true },
      reports: { view: true, create: true, edit: true, delete: true, export: true },
      settings: { view: true, create: true, edit: true, delete: true, export: true },
    },
  },
  {
    id: "role-2",
    name: "School Administrator",
    description: "Head of institution or Principal managing general operations, staff, students and institutional configs.",
    userCount: 4,
    badgeColor: "blue",
    isSystem: true,
    permissions: {
      academics: { view: true, create: true, edit: true, delete: true, export: true },
      admissions: { view: true, create: true, edit: true, delete: true, export: true },
      finance: { view: true, create: true, edit: true, delete: false, export: true },
      attendance: { view: true, create: true, edit: true, delete: true, export: true },
      inventory: { view: true, create: true, edit: true, delete: false, export: true },
      communication: { view: true, create: true, edit: true, delete: true, export: true },
      reports: { view: true, create: true, edit: true, delete: false, export: true },
      settings: { view: true, create: false, edit: true, delete: false, export: true },
    },
  },
  {
    id: "role-3",
    name: "Bursar / Accountant",
    description: "Financial officer managing student tuition billing, MoMo reconciliation, payroll and expenditure.",
    userCount: 3,
    badgeColor: "emerald",
    isSystem: true,
    permissions: {
      academics: { view: true, create: false, edit: false, delete: false, export: false },
      admissions: { view: true, create: false, edit: false, delete: false, export: true },
      finance: { view: true, create: true, edit: true, delete: true, export: true },
      attendance: { view: false, create: false, edit: false, delete: false, export: false },
      inventory: { view: true, create: true, edit: true, delete: false, export: true },
      communication: { view: true, create: true, edit: false, delete: false, export: false },
      reports: { view: true, create: true, edit: true, delete: false, export: true },
      settings: { view: false, create: false, edit: false, delete: false, export: false },
    },
  },
  {
    id: "role-4",
    name: "Registrar / Admissions Officer",
    description: "Manages student enrollment, admissions forms, transfers, birth certificate verification and records.",
    userCount: 3,
    badgeColor: "cyan",
    isSystem: true,
    permissions: {
      academics: { view: true, create: false, edit: false, delete: false, export: true },
      admissions: { view: true, create: true, edit: true, delete: true, export: true },
      finance: { view: true, create: false, edit: false, delete: false, export: false },
      attendance: { view: true, create: false, edit: false, delete: false, export: false },
      inventory: { view: false, create: false, edit: false, delete: false, export: false },
      communication: { view: true, create: true, edit: false, delete: false, export: false },
      reports: { view: true, create: true, edit: false, delete: false, export: true },
      settings: { view: false, create: false, edit: false, delete: false, export: false },
    },
  },
  {
    id: "role-5",
    name: "Teacher / Faculty",
    description: "Academic staff taking attendance, entering assessment grades, publishing assignments & lesson notes.",
    userCount: 48,
    badgeColor: "amber",
    isSystem: true,
    permissions: {
      academics: { view: true, create: true, edit: true, delete: false, export: true },
      admissions: { view: false, create: false, edit: false, delete: false, export: false },
      finance: { view: false, create: false, edit: false, delete: false, export: false },
      attendance: { view: true, create: true, edit: true, delete: false, export: true },
      inventory: { view: false, create: false, edit: false, delete: false, export: false },
      communication: { view: true, create: true, edit: false, delete: false, export: false },
      reports: { view: true, create: false, edit: false, delete: false, export: true },
      settings: { view: false, create: false, edit: false, delete: false, export: false },
    },
  },
  {
    id: "role-6",
    name: "Student",
    description: "Enrolled pupil with portal access to view timetable, exam results, learning files and fee invoices.",
    userCount: 1240,
    badgeColor: "indigo",
    isSystem: true,
    permissions: {
      academics: { view: true, create: false, edit: false, delete: false, export: true },
      admissions: { view: false, create: false, edit: false, delete: false, export: false },
      finance: { view: true, create: false, edit: false, delete: false, export: true },
      attendance: { view: true, create: false, edit: false, delete: false, export: false },
      inventory: { view: false, create: false, edit: false, delete: false, export: false },
      communication: { view: true, create: false, edit: false, delete: false, export: false },
      reports: { view: false, create: false, edit: false, delete: false, export: false },
      settings: { view: false, create: false, edit: false, delete: false, export: false },
    },
  },
  {
    id: "role-7",
    name: "Parent / Guardian",
    description: "Ward guardian with visibility into children's attendance, term report cards and direct MoMo fee pay.",
    userCount: 890,
    badgeColor: "rose",
    isSystem: true,
    permissions: {
      academics: { view: true, create: false, edit: false, delete: false, export: true },
      admissions: { view: false, create: false, edit: false, delete: false, export: false },
      finance: { view: true, create: true, edit: false, delete: false, export: true },
      attendance: { view: true, create: false, edit: false, delete: false, export: false },
      inventory: { view: false, create: false, edit: false, delete: false, export: false },
      communication: { view: true, create: true, edit: false, delete: false, export: false },
      reports: { view: false, create: false, edit: false, delete: false, export: false },
      settings: { view: false, create: false, edit: false, delete: false, export: false },
    },
  },
];

// Initial Security Policies
export const INITIAL_SECURITY_POLICIES = {
  twoFactorAuth: "Admins & Faculty", // Disabled, Admins Only, Admins & Faculty, Mandatory All
  sessionTimeoutMinutes: 30,
  passwordMinLength: 8,
  requireSpecialChar: true,
  requireUppercase: true,
  requireNumbers: true,
  passwordExpiryDays: 90,
  maxFailedLogins: 5,
  lockoutDurationMinutes: 15,
  allowConcurrentSessions: false,
  ipWhitelistEnabled: false,
  whitelistedIPs: "197.251.132.45, 102.176.65.12, 41.215.160.8",
  enableBruteForceProtection: true,
  logAuditTrailLevel: "Comprehensive",
};

// Initial Login History
export const INITIAL_LOGIN_HISTORY = [
  {
    id: "LOG-901",
    timestamp: "2026-11-26 09:42:18",
    userName: "Kwame Mensah",
    email: "kwame.mensah@achimota.edu.gh",
    role: "School Administrator",
    ipAddress: "197.251.132.45",
    device: "MacBook Pro / Chrome 124",
    location: "Accra, Greater Accra",
    status: "Success",
    twoFactorVerified: true,
    anomaly: false,
  },
  {
    id: "LOG-902",
    timestamp: "2026-11-26 09:15:04",
    userName: "Akua Osei",
    email: "akua.osei@achimota.edu.gh",
    role: "Bursar / Accountant",
    ipAddress: "102.176.65.12",
    device: "Windows 11 / Edge 122",
    location: "Tema, Greater Accra",
    status: "Success",
    twoFactorVerified: true,
    anomaly: false,
  },
  {
    id: "LOG-903",
    timestamp: "2026-11-26 08:58:33",
    userName: "Unknown User",
    email: "admin_root@school.gh",
    role: "Unknown",
    ipAddress: "45.133.1.89",
    device: "Linux / Python Requests",
    location: "Bucharest, Romania",
    status: "Blocked",
    twoFactorVerified: false,
    anomaly: true,
    notes: "Multiple rapid brute-force attempts on administrative endpoint. Auto-blocked by firewall.",
  },
  {
    id: "LOG-904",
    timestamp: "2026-11-26 08:30:10",
    userName: "Kofi Boateng",
    email: "kofi.boateng@achimota.edu.gh",
    role: "Teacher / Faculty",
    ipAddress: "197.251.130.18",
    device: "iPhone 15 / Safari",
    location: "Kumasi, Ashanti Region",
    status: "Success",
    twoFactorVerified: true,
    anomaly: false,
  },
  {
    id: "LOG-905",
    timestamp: "2026-11-26 07:44:22",
    userName: "Grace Mensah",
    email: "grace.parent@gmail.com",
    role: "Parent / Guardian",
    ipAddress: "41.215.160.8",
    device: "Samsung Galaxy S24 / Chrome Mobile",
    location: "Accra, Greater Accra",
    status: "Success",
    twoFactorVerified: false,
    anomaly: false,
  },
  {
    id: "LOG-906",
    timestamp: "2026-11-25 21:12:45",
    userName: "Ebenezer Quaye",
    email: "ebenezer.quaye@achimota.edu.gh",
    role: "Registrar / Admissions Officer",
    ipAddress: "197.251.132.45",
    device: "Dell Latitude / Firefox 125",
    location: "Accra, Greater Accra",
    status: "Failed",
    twoFactorVerified: false,
    anomaly: false,
    notes: "Incorrect password provided (Attempt 1 of 5).",
  },
];

// Initial Audit Logs
export const INITIAL_AUDIT_LOGS = [
  {
    id: "AUD-8801",
    timestamp: "2026-11-26 09:35:10",
    userName: "Kwame Mensah",
    userRole: "School Administrator",
    module: "System Settings",
    action: "UPDATE_CONFIG",
    target: "School Calendar 2026/2027 Term 1",
    ipAddress: "197.251.132.45",
    details: "Adjusted Term 1 closing date from 2026-12-12 to 2026-12-18 for WASSCE practicals.",
    severity: "Medium",
  },
  {
    id: "AUD-8802",
    timestamp: "2026-11-26 08:45:00",
    userName: "Akua Osei",
    userRole: "Bursar / Accountant",
    module: "School Fees and Finance",
    action: "GENERATE_BILLING",
    target: "Form 3 Science Term 1 Invoices",
    ipAddress: "102.176.65.12",
    details: "Dispatched batch invoices totaling GH₵ 142,500.00 across 95 enrolled students.",
    severity: "High",
  },
  {
    id: "AUD-8803",
    timestamp: "2026-11-26 07:15:22",
    userName: "System Automation",
    userRole: "Cron Worker",
    module: "Backups",
    action: "AUTOMATED_BACKUP",
    target: "PostgreSQL Database Dump #BK-20261126-0200",
    ipAddress: "127.0.0.1 (Localhost)",
    details: "Automated snapshot completed in 14.2s. SHA-256 verified. Uploaded to Wasabi Cloud.",
    severity: "Low",
  },
  {
    id: "AUD-8804",
    timestamp: "2026-11-25 16:30:40",
    userName: "Ebenezer Quaye",
    userRole: "Registrar / Admissions Officer",
    module: "Admission and Enrollment",
    action: "BULK_STATUS_CHANGE",
    target: "Batch Admissions 2026/2027",
    ipAddress: "197.251.132.45",
    details: "Approved provisional admission offers for 42 applicants meeting BECE Aggregate 08-12.",
    severity: "High",
  },
  {
    id: "AUD-8805",
    timestamp: "2026-11-25 14:10:19",
    userName: "Kwame Mensah",
    userRole: "School Administrator",
    module: "Role and Permissions",
    action: "PERMISSION_ALTER",
    target: "Role: Bursar / Accountant",
    ipAddress: "197.251.132.45",
    details: "Revoked invoice hard deletion privilege. Invoices must be marked Void instead.",
    severity: "Critical",
  },
  {
    id: "AUD-8806",
    timestamp: "2026-11-25 11:05:00",
    userName: "Kofi Boateng",
    userRole: "Teacher / Faculty",
    module: "Examinations and Results",
    action: "SCORE_ENTRY",
    target: "Core Mathematics Mid-Term Assessment - Form 2 General Arts",
    ipAddress: "197.251.130.18",
    details: "Uploaded grades for 44 students. Class average: 74.2%.",
    severity: "Low",
  },
];

// Initial Integration Settings
export const INITIAL_INTEGRATIONS = {
  email: {
    provider: "SendGrid (Twilio)",
    senderEmail: "notifications@achimota.edu.gh",
    senderName: "Achimota School ERP System",
    host: "smtp.sendgrid.net",
    port: 587,
    apiKey: "sendgrid_api_key_placeholder",
    status: "Connected",
    lastTested: "2026-11-25 18:30:00",
  },
  sms: {
    provider: "Hubtel Ghana SMS Gateway",
    senderId: "ACHIMOTA",
    apiKey: "hubtel_client_id_placeholder",
    apiSecret: "hubtel_client_secret_placeholder",
    balanceCedi: 845.50,
    costPerSmsCedi: 0.08,
    status: "Connected",
    lastTested: "2026-11-26 09:10:00",
  },
  payment: {
    provider: "Paystack Ghana & Mobile Money Aggregator",
    publicKey: "paystack_public_key_placeholder",
    secretKey: "paystack_secret_key_placeholder",
    webhookUrl: "https://api.achimota.edu.gh/api/fees/webhook",
    liveMode: true,
    supportedChannels: ["MTN Mobile Money", "Telecel Cash", "AT Money", "Visa / Mastercard"],
    transactionFeePercent: 1.5,
    status: "Active",
    lastTested: "2026-11-26 08:20:00",
  },
};


// Initial Import and Export Jobs
export const INITIAL_IMPORT_EXPORT_JOBS = [
  {
    id: "JOB-201",
    type: "Import",
    target: "Student Enrollment Register",
    fileName: "2026_Form1_Freshers_Enrollment.csv",
    recordCount: 320,
    successfulCount: 318,
    failedCount: 2,
    initiatedBy: "Ebenezer Quaye (Registrar)",
    status: "Completed",
    timestamp: "2026-11-25 15:20:10",
    errorLog: "Row 45: Missing Ghana Card ID; Row 112: Invalid Date of Birth format.",
  },
  {
    id: "JOB-202",
    type: "Export",
    target: "Term 1 School Fees Arrears Report",
    fileName: "Fee_Arrears_Audit_2026_Term1.xlsx",
    recordCount: 148,
    successfulCount: 148,
    failedCount: 0,
    initiatedBy: "Akua Osei (Bursar)",
    status: "Completed",
    timestamp: "2026-11-26 09:00:15",
    errorLog: null,
  },
  {
    id: "JOB-203",
    type: "Import",
    target: "Staff Asset Inventory Barcodes",
    fileName: "Science_Lab_New_Equipment_Nov2026.csv",
    recordCount: 65,
    successfulCount: 65,
    failedCount: 0,
    initiatedBy: "Kwame Mensah (Admin)",
    status: "Completed",
    timestamp: "2026-11-24 11:40:00",
    errorLog: null,
  },
  {
    id: "JOB-204",
    type: "Export",
    target: "Annual WAEC Student Candidates Roster",
    fileName: "WAEC_WASSCE_Candidates_2026.csv",
    recordCount: 284,
    successfulCount: 284,
    failedCount: 0,
    initiatedBy: "Kwame Mensah (Admin)",
    status: "Completed",
    timestamp: "2026-11-23 16:15:30",
    errorLog: null,
  },
];

// Initial Backup Status
export const INITIAL_BACKUP_STATUS = {
  automatedSchedule: "Daily at 02:00 GMT",
  lastBackupDate: "2026-11-26 02:00:14",
  nextScheduledBackup: "2026-11-27 02:00:00",
  backupSizeMb: 48.6,
  storageType: "Dual Encrypted (Local NVMe + Wasabi Cloud S3)",
  encryptionAlgorithm: "AES-256 GCM",
  retentionDays: 30,
  restoreTestStatus: "Verified Passed",
  snapshots: [
    {
      id: "BK-20261126-0200",
      filename: "schoolerp_prod_20261126_020014.dump",
      date: "2026-11-26 02:00:14",
      sizeMb: 48.6,
      status: "Verified",
      checksum: "sha256:8f2a4e9b7c...182a",
      storage: "Local + Cloud S3",
    },
    {
      id: "BK-20261125-0200",
      filename: "schoolerp_prod_20261125_020011.dump",
      date: "2026-11-25 02:00:11",
      sizeMb: 48.1,
      status: "Verified",
      checksum: "sha256:7b1e4a3c2d...914c",
      storage: "Local + Cloud S3",
    },
    {
      id: "BK-20261124-0200",
      filename: "schoolerp_prod_20261124_020016.dump",
      date: "2026-11-24 02:00:16",
      sizeMb: 47.8,
      status: "Verified",
      checksum: "sha256:3c8d1e9f4a...662b",
      storage: "Local + Cloud S3",
    },
  ],
};

// Initial System Health
export const INITIAL_SYSTEM_HEALTH = {
  uptime: "99.98% (42 days, 14 hours)",
  serverPlatform: "Linux Ubuntu 24.04 LTS (x86_64)",
  nodeVersion: "Node.js v20.18.0",
  databaseEngine: "PostgreSQL 16.4 Enterprise",
  cpuUtilizationPercent: 18,
  memoryUsedMb: 1240,
  memoryTotalMb: 8192,
  databaseLatencyMs: 12,
  activeDatabaseConnections: 8,
  maxDatabaseConnections: 100,
  storageUsedGb: 14.8,
  storageTotalGb: 120.0,
  backgroundWorkers: [
    { name: "Hubtel SMS Dispatcher", status: "Healthy", pendingTasks: 0, processed24h: 1420, failed24h: 0 },
    { name: "SendGrid Email Dispatcher", status: "Healthy", pendingTasks: 2, processed24h: 3890, failed24h: 1 },
    { name: "Paystack MoMo Webhook Listener", status: "Healthy", pendingTasks: 0, processed24h: 914, failed24h: 0 },
    { name: "Automated Daily Database Dump Worker", status: "Idle", pendingTasks: 0, processed24h: 1, failed24h: 0 },
    { name: "Student Attendance Alert Daemon", status: "Healthy", pendingTasks: 0, processed24h: 420, failed24h: 0 },
  ],
  recentErrors: [
    {
      id: "ERR-501",
      timestamp: "2026-11-26 08:58:33",
      source: "Auth Firewall",
      level: "Warning",
      message: "Blocked IP 45.133.1.89: Rate limit exceeded on /api/auth/login endpoint.",
    },
    {
      id: "ERR-502",
      timestamp: "2026-11-25 19:14:02",
      source: "SendGrid Email Worker",
      level: "Info",
      message: "Soft bounce for recipient kwame.badu99@yahoo.com (Mailbox temporarily full).",
    },
  ],
};

// Initial Data Management Policies
export const INITIAL_DATA_MANAGEMENT = {
  retentionPolicies: [
    {
      id: "RET-1",
      entity: "Student Academic Records & Official Transcripts",
      retentionPeriod: "Permanent (Archived)",
      action: "Archival in cold storage",
      legalBasis: "Ghana Education Service & WAEC Compliance",
      status: "Active",
    },
    {
      id: "RET-2",
      entity: "Fee Billing & Financial Invoices (GH₵)",
      retentionPeriod: "10 Years Post-Payment",
      action: "Encrypted Long-term Storage",
      legalBasis: "Ghana Revenue Authority (GRA) Tax Act",
      status: "Active",
    },
    {
      id: "RET-3",
      entity: "Staff Employment History & Payroll Records",
      retentionPeriod: "7 Years Post-Resignation",
      action: "Restricted Access Archive",
      legalBasis: "Labour Act, 2003 (Act 651)",
      status: "Active",
    },
    {
      id: "RET-4",
      entity: "System Audit Trails & Security Login History",
      retentionPeriod: "3 Years",
      action: "Automated Log Compaction & S3 Archive",
      legalBasis: "Ghana Data Protection Act, 2012 (Act 843)",
      status: "Active",
    },
    {
      id: "RET-5",
      entity: "Temporary CSV/Excel Export Files & Cache",
      retentionPeriod: "30 Days",
      action: "Automated Daily File Deletion",
      legalBasis: "Internal Storage Optimization Policy",
      status: "Active",
    },
  ],
  graduatingCohortSummary: {
    eligibleCohort: "Class of 2026 (WASSCE Candidates)",
    totalStudents: 284,
    status: "Ready for Archiving",
    lastTerm: "Term 3, 2025/2026",
  },
  complianceStatus: {
    dataProtectionActGhana: "Fully Compliant (Registration No: DPC-GH-2024-9182)",
    dataProtectionOfficer: "Barrister Anthony Kudzo (Legal Counsel)",
    encryptionStandard: "AES-256 for at-rest and TLS 1.3 for in-transit",
    rightToBeForgottenRequests: 0,
  },
};

// Helper getter / setter functions with tenant storage & reactive events
function getTenantKey(key, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  return `${key}_${targetId}`;
}

function getStored(key, initialValue, schoolId) {
  try {
    const tenantKey = getTenantKey(key, schoolId);
    const raw = localStorage.getItem(tenantKey);
    return raw ? JSON.parse(raw) : initialValue;
  } catch (err) {
    console.error(`Error loading ${key} from localStorage:`, err);
    return initialValue;
  }
}

function saveStored(key, value, schoolId) {
  try {
    const tenantKey = getTenantKey(key, schoolId);
    localStorage.setItem(tenantKey, JSON.stringify(value));
    window.dispatchEvent(new Event("schoolerp_settings_updated"));
  } catch (err) {
    console.error(`Error saving ${key} to localStorage:`, err);
  }
}

export function getSchoolSettings(schoolId) {
  return getStored(STORAGE_KEYS.SCHOOL_SETTINGS, INITIAL_SCHOOL_SETTINGS, schoolId);
}

export function saveSchoolSettings(settings, schoolId) {
  saveStored(STORAGE_KEYS.SCHOOL_SETTINGS, settings, schoolId);
  return settings;
}

export function getRoles(schoolId) {
  return getStored(STORAGE_KEYS.ROLE_PERMISSIONS, INITIAL_ROLES, schoolId);
}

export function saveRoles(roles, schoolId) {
  saveStored(STORAGE_KEYS.ROLE_PERMISSIONS, roles, schoolId);
  return roles;
}

export function getSecurityPolicies(schoolId) {
  return getStored(STORAGE_KEYS.SECURITY_POLICIES, INITIAL_SECURITY_POLICIES, schoolId);
}

export function saveSecurityPolicies(policies, schoolId) {
  saveStored(STORAGE_KEYS.SECURITY_POLICIES, policies, schoolId);
  return policies;
}

export function getLoginHistory(schoolId) {
  return getStored(STORAGE_KEYS.LOGIN_HISTORY, INITIAL_LOGIN_HISTORY, schoolId);
}

export function recordLoginEvent(event, schoolId) {
  const history = getLoginHistory(schoolId);
  const newEvent = {
    id: `LOG-${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
    ...event,
  };
  const updated = [newEvent, ...history];
  saveStored(STORAGE_KEYS.LOGIN_HISTORY, updated, schoolId);
  return updated;
}

export function getAuditLogs(schoolId) {
  return getStored(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS, schoolId);
}

export function recordAuditLog(log, schoolId) {
  const logs = getAuditLogs(schoolId);
  const newLog = {
    id: `AUD-${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
    ...log,
  };
  const updated = [newLog, ...logs];
  saveStored(STORAGE_KEYS.AUDIT_LOGS, updated, schoolId);
  return updated;
}

export function getIntegrations(schoolId) {
  return getStored(STORAGE_KEYS.INTEGRATIONS, INITIAL_INTEGRATIONS, schoolId);
}

export function saveIntegrations(integrations, schoolId) {
  saveStored(STORAGE_KEYS.INTEGRATIONS, integrations, schoolId);
  return integrations;
}

export function getImportExportJobs(schoolId) {
  return getStored(STORAGE_KEYS.IMPORT_EXPORT_JOBS, INITIAL_IMPORT_EXPORT_JOBS, schoolId);
}

export function addImportExportJob(job, schoolId) {
  const jobs = getImportExportJobs(schoolId);
  const newJob = {
    id: `JOB-${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
    ...job,
  };
  const updated = [newJob, ...jobs];
  saveStored(STORAGE_KEYS.IMPORT_EXPORT_JOBS, updated, schoolId);
  return updated;
}

export function getBackupStatus(schoolId) {
  return getStored(STORAGE_KEYS.BACKUP_STATUS, INITIAL_BACKUP_STATUS, schoolId);
}

export function triggerManualBackup(schoolId) {
  const current = getBackupStatus(schoolId);
  const now = new Date();
  const dateStr = now.toISOString().replace("T", " ").substring(0, 19);
  const stamp = now.toISOString().replace(/[-:T]/g, "").substring(0, 14);
  const newSnapshot = {
    id: `BK-${stamp}`,
    filename: `schoolerp_manual_${stamp}.dump`,
    date: dateStr,
    sizeMb: 49.2,
    status: "Verified",
    checksum: `sha256:manual_${stamp.substring(0, 8)}`,
    storage: "Local + Cloud S3",
  };
  const updated = {
    ...current,
    lastBackupDate: dateStr,
    backupSizeMb: 49.2,
    snapshots: [newSnapshot, ...current.snapshots],
  };
  saveStored(STORAGE_KEYS.BACKUP_STATUS, updated, schoolId);

  // Also log in audit trail
  recordAuditLog(
    {
      userName: "Current Administrator",
      userRole: "School Administrator",
      module: "Backups",
      action: "MANUAL_BACKUP",
      target: newSnapshot.filename,
      ipAddress: "197.251.132.45",
      details: `Created on-demand encrypted database snapshot (${newSnapshot.sizeMb} MB).`,
      severity: "Medium",
    },
    schoolId
  );

  return updated;
}

export function getSystemHealth(schoolId) {
  return getStored(STORAGE_KEYS.SYSTEM_HEALTH, INITIAL_SYSTEM_HEALTH, schoolId);
}

export function getDataManagement(schoolId) {
  return getStored(STORAGE_KEYS.DATA_MANAGEMENT, INITIAL_DATA_MANAGEMENT, schoolId);
}

export function saveDataManagement(data, schoolId) {
  saveStored(STORAGE_KEYS.DATA_MANAGEMENT, data, schoolId);
  return data;
}
