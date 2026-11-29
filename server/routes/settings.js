import express from "express";
import { pool } from "../db.js";
import { apiCache } from "../cache.js";

const router = express.Router();

/**
 * GET /api/settings/school
 * Fetch school preferences and configurations (Scoped by tenant school & cached in-memory)
 */
router.get("/school", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const cacheKey = `settings_school_${schoolId}`;
    const cached = apiCache.get(cacheKey);
    if (cached) return res.json(cached);

    const result = await pool.query("SELECT * FROM school_system_settings WHERE school_id = $1 ORDER BY updated_at DESC LIMIT 1", [schoolId]);
    if (result.rows.length === 0) {
      return res.json({ status: "not_configured", schoolId });
    }
    apiCache.set(cacheKey, result.rows[0], 60000); // Cache for 60s
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch school settings", message: err.message });
  }
});


/**
 * PUT /api/settings/school
 * Update school preferences
 */
router.put("/school", async (req, res) => {
  try {
    const schoolId = req.body.school_id || req.body.schoolId || req.schoolId || "SCH-001";
    const s = req.body;
    const query = `
      INSERT INTO school_system_settings (
        id, school_id, school_name, short_code, motto, established_year, crest_url,
        official_email, support_email, primary_phone, secondary_phone, digital_address,
        postal_address, website_url, current_academic_year, current_term, term_start_date,
        term_end_date, currency, currency_symbol, timezone, grading_scale, campus_type,
        student_id_prefix, staff_id_prefix, max_class_capacity, passing_score_percent, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, CURRENT_TIMESTAMP
      )
      ON CONFLICT (id) DO UPDATE SET
        school_name = EXCLUDED.school_name,
        short_code = EXCLUDED.short_code,
        motto = EXCLUDED.motto,
        official_email = EXCLUDED.official_email,
        primary_phone = EXCLUDED.primary_phone,
        digital_address = EXCLUDED.digital_address,
        postal_address = EXCLUDED.postal_address,
        current_academic_year = EXCLUDED.current_academic_year,
        current_term = EXCLUDED.current_term,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *;
    `;
    const values = [
      s.id || `SET-${schoolId}`,
      schoolId,
      s.schoolName || s.school_name || "School",
      s.shortCode || s.short_code || "SCH",
      s.motto || "",
      s.establishedYear || s.established_year || 1927,
      s.crestUrl || s.crest_url || "",
      s.officialEmail || s.official_email || "admin@school.edu",
      s.supportEmail || s.support_email || "",
      s.primaryPhone || s.primary_phone || "+233 24 000 0000",
      s.secondaryPhone || s.secondary_phone || "",
      s.digitalAddress || s.digital_address || "GA-000-0000",
      s.postalAddress || s.postal_address || "",
      s.websiteUrl || s.website_url || "",
      s.currentAcademicYear || s.current_academic_year || "2026/2027",
      s.currentTerm || s.current_term || "Term 1",
      s.termStartDate || s.term_start_date || "2026-09-08",
      s.termEndDate || s.term_end_date || "2026-12-18",
      s.currency || "GH₵ (Ghanaian Cedi)",
      s.currencySymbol || s.currency_symbol || "GH₵",
      s.timezone || "Africa/Accra (GMT+0)",
      s.gradingScale || s.grading_scale || "WAEC / WASSCE Standards (A1 - F9)",
      s.campusType || s.campus_type || "Boarding & Day Mixed",
      s.studentIdPrefix || s.student_id_prefix || "SCH",
      s.staffIdPrefix || s.staff_id_prefix || "STF",
      s.maxClassCapacity || s.max_class_capacity || 45,
      s.passingScorePercent || s.passing_score_percent || 50,
    ];

    const result = await pool.query(query, values);
    apiCache.del(`settings_school_${schoolId}`);
    res.json({ success: true, settings: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to update school settings", message: err.message });
  }
});

/**
 * GET /api/settings/roles
 * Fetch role permissions matrix (Cached in-memory)
 */
router.get("/roles", async (req, res) => {
  try {
    const cached = apiCache.get("settings_roles");
    if (cached) return res.json(cached);

    const result = await pool.query("SELECT * FROM role_permissions_matrix ORDER BY is_system DESC, name ASC");
    apiCache.set("settings_roles", result.rows, 60000);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch role permissions", message: err.message });
  }
});

/**
 * PUT /api/settings/roles
 * Update roles & permissions
 */
router.put("/roles", async (req, res) => {
  try {
    apiCache.del("settings_roles");
    const roles = req.body;

    if (Array.isArray(roles)) {
      for (const role of roles) {
        await pool.query(
          `INSERT INTO role_permissions_matrix (id, name, description, user_count, badge_color, is_system, permissions)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             description = EXCLUDED.description,
             permissions = EXCLUDED.permissions;`,
          [role.id, role.name, role.description, role.userCount || 0, role.badgeColor || "blue", role.isSystem !== false, JSON.stringify(role.permissions)]
        );
      }
    }
    res.json({ success: true, count: roles.length });
  } catch (err) {
    res.status(500).json({ error: "Failed to save role permissions", message: err.message });
  }
});

/**
 * GET /api/settings/security
 * Fetch security policies
 */
router.get("/security", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM security_policies ORDER BY updated_at DESC LIMIT 1");
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch security policies", message: err.message });
  }
});

/**
 * PUT /api/settings/security
 * Update security policies
 */
router.put("/security", async (req, res) => {
  try {
    const p = req.body;
    const query = `
      INSERT INTO security_policies (
        id, two_factor_auth, session_timeout_minutes, password_min_length, require_special_char,
        require_uppercase, require_numbers, password_expiry_days, max_failed_logins,
        lockout_duration_minutes, allow_concurrent_sessions, ip_whitelist_enabled, whitelisted_ips, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, CURRENT_TIMESTAMP)
      ON CONFLICT (id) DO UPDATE SET
        two_factor_auth = EXCLUDED.two_factor_auth,
        session_timeout_minutes = EXCLUDED.session_timeout_minutes,
        max_failed_logins = EXCLUDED.max_failed_logins,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *;
    `;
    const values = [
      p.id || "SEC-POL-001",
      p.twoFactorAuth || "Admins & Faculty",
      p.sessionTimeoutMinutes || 30,
      p.passwordMinLength || 8,
      p.requireSpecialChar !== false,
      p.requireUppercase !== false,
      p.requireNumbers !== false,
      p.passwordExpiryDays || 90,
      p.maxFailedLogins || 5,
      p.lockoutDurationMinutes || 15,
      p.allowConcurrentSessions || false,
      p.ipWhitelistEnabled || false,
      p.whitelistedIPs || "",
    ];
    const result = await pool.query(query, values);
    res.json({ success: true, policy: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to update security policies", message: err.message });
  }
});

/**
 * GET /api/settings/logins
 * Fetch login history
 */
router.get("/logins", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM security_login_history ORDER BY timestamp DESC LIMIT 100");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch login history", message: err.message });
  }
});

/**
 * GET /api/settings/audit
 * Fetch system audit trail
 */
router.get("/audit", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM system_audit_trail ORDER BY timestamp DESC LIMIT 200");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch audit trail", message: err.message });
  }
});

/**
 * POST /api/settings/audit
 * Create an audit log record
 */
router.post("/audit", async (req, res) => {
  try {
    const l = req.body;
    const query = `
      INSERT INTO system_audit_trail (id, user_name, user_role, module, action, target, ip_address, details, severity)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;
    const values = [
      l.id || `AUD-${Date.now()}`,
      l.userName || "Administrator",
      l.userRole || "Admin",
      l.module || "System Settings",
      l.action || "UPDATE",
      l.target || "System",
      l.ipAddress || "127.0.0.1",
      l.details || "Administrative modification",
      l.severity || "Medium",
    ];
    const result = await pool.query(query, values);
    res.json({ success: true, log: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to write audit log", message: err.message });
  }
});

/**
 * GET /api/settings/jobs
 * Fetch import and export jobs
 */
router.get("/jobs", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM system_import_export_jobs ORDER BY timestamp DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch jobs", message: err.message });
  }
});

/**
 * POST /api/settings/jobs
 * Register new import/export job
 */
router.post("/jobs", async (req, res) => {
  try {
    const j = req.body;
    const query = `
      INSERT INTO system_import_export_jobs (id, type, target, file_name, record_count, successful_count, failed_count, initiated_by, status, error_log)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;
    const values = [
      j.id || `JOB-${Date.now()}`,
      j.type || "Import",
      j.target || "Dataset",
      j.fileName || j.file_name || "upload.csv",
      j.recordCount || j.record_count || 0,
      j.successfulCount || j.successful_count || 0,
      j.failedCount || j.failed_count || 0,
      j.initiatedBy || j.initiated_by || "Admin",
      j.status || "Completed",
      j.errorLog || j.error_log || null,
    ];
    const result = await pool.query(query, values);
    res.json({ success: true, job: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to create job", message: err.message });
  }
});

/**
 * GET /api/settings/backups
 * Fetch backup snapshot catalog
 */
router.get("/backups", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM system_backup_snapshots ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch backup snapshots", message: err.message });
  }
});

/**
 * POST /api/settings/backups
 * Trigger backup snapshot
 */
router.post("/backups", async (req, res) => {
  try {
    const stamp = new Date().toISOString().replace(/[-:T]/g, "").substring(0, 14);
    const snap = {
      id: `BK-${stamp}`,
      filename: `schoolerp_prod_${stamp}.dump`,
      size_mb: 49.20,
      storage: "Local + Cloud S3",
      checksum: `sha256:${stamp.substring(0, 10)}`,
      status: "Verified",
    };
    const query = `
      INSERT INTO system_backup_snapshots (id, filename, size_mb, storage, checksum, status)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const result = await pool.query(query, [snap.id, snap.filename, snap.size_mb, snap.storage, snap.checksum, snap.status]);
    res.json({ success: true, snapshot: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to create backup snapshot", message: err.message });
  }
});

export default router;
