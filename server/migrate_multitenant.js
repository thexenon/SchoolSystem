import pool from "./db.js";

export async function runMultiTenantMigration() {
  console.log("🔄 Running PostgreSQL Multi-Tenant Migration...");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1. Ensure all 6 schools exist
    await client.query(`
      INSERT INTO schools (id, name, code, type, currency, address, phone, email)
      VALUES 
      ('SCH-001', 'St. Mary International Academy', 'SMIA', 'Senior High School', 'GH₵', 'Airport Residential Area, Accra, Ghana', '+233 30 277 8899', 'admin@stmary-academy.edu.gh'),
      ('SCH-002', 'Oakridge High School', 'OHS', 'High School & Secondary', 'GH₵', 'Bay Street & Yorkville, Toronto, Canada', '+1 (416) 555-0199', 'admin@oakridge.edu'),
      ('SCH-003', 'Greenwood Preparatory', 'GWP', 'Preparatory & High School', 'GH₵', 'Barton Springs Road, Austin, TX, USA', '+1 (512) 555-8321', 'admin@greenwood.edu'),
      ('SCH-004', 'Horizon Collegiate Institute', 'HCI', 'Collegiate Institute', 'GH₵', 'Collins Street, Melbourne, Australia', '+61 3 9840 2200', 'admin@horizon.edu'),
      ('SCH-005', 'Beacon Hill Grammar School', 'BHGS', 'Grammar School', 'GH₵', 'Beacon Street, Boston, MA, USA', '+1 (617) 555-4920', 'admin@beaconhill.edu'),
      ('SCH-006', 'St. Jude Technical College', 'SJTC', 'Technical & Vocational College', 'GH₵', 'Grafton Street, Dublin, Ireland', '+353 1 496 0888', 'admin@stjude.ie')
      ON CONFLICT (id) DO UPDATE SET 
        name = EXCLUDED.name,
        code = EXCLUDED.code,
        currency = EXCLUDED.currency;
    `);

    // 2. Add school_id columns to all tenant-scoped tables if they don't already exist
    const tablesToAddSchoolId = [
      "attendance_records",
      "examination_results",
      "fee_payments",
      "student_submissions",
      "suppliers",
      "inventory_items",
      "inventory_assets",
      "stock_movements",
      "purchase_requests",
      "maintenance_records",
      "staff_attendance",
      "parent_enquiries"
    ];

    for (const table of tablesToAddSchoolId) {
      try {
        await client.query(`
          ALTER TABLE ${table} 
          ADD COLUMN IF NOT EXISTS school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE;
        `);
        // Backfill any existing NULL records with default 'SCH-001'
        await client.query(`UPDATE ${table} SET school_id = 'SCH-001' WHERE school_id IS NULL;`);
        console.log(`  ✓ Updated table ${table} with school_id column`);
      } catch (colErr) {
        console.warn(`  ⚠️ Column migration notice for ${table}:`, colErr.message);
      }
    }

    // 3. Create high-speed tenant isolation indexes
    const indexes = [
      "CREATE INDEX IF NOT EXISTS idx_students_school ON students(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_admissions_school ON admissions_applicants(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_attendance_school ON attendance_records(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_exam_results_school ON examination_results(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_fee_invoices_school ON fee_invoices(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_fee_payments_school ON fee_payments(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_inventory_items_school ON inventory_items(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_inventory_assets_school ON inventory_assets(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_suppliers_school ON suppliers(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_classes_school ON classes(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_teachers_school ON teachers(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_departments_school ON departments(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_subjects_school ON subjects(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_rooms_school ON rooms(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_timetable_school ON timetable_slots(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_communication_school ON communication_messages(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_settings_school ON school_system_settings(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_staff_attendance_school ON staff_attendance(school_id);",
      "CREATE INDEX IF NOT EXISTS idx_parent_enquiries_school ON parent_enquiries(school_id);"
    ];

    for (const idxSql of indexes) {
      await client.query(idxSql);
    }
    console.log("  ✓ Multi-tenant indexes created successfully");

    await client.query("COMMIT");
    console.log("✅ Multi-tenant schema migration committed successfully!");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Migration failed:", err.message);
    throw err;
  } finally {
    client.release();
  }
}

if (process.argv[1] && process.argv[1].endsWith("migrate_multitenant.js")) {
  runMultiTenantMigration()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
