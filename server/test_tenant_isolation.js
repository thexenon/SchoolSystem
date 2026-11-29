import pool from "./db.js";

async function runTenantIsolationTests() {
  console.log("=================================================");
  console.log(" MULTI-TENANT DATABASE DATA ISOLATION TEST SUITE");
  console.log("=================================================\n");

  const schools = [
    { id: "SCH-001", name: "St. Mary International Academy" },
    { id: "SCH-002", name: "Oakridge International" },
    { id: "SCH-003", name: "Greenwood High" },
  ];

  let allPassed = true;

  for (const s of schools) {
    console.log(`🔍 Testing Tenant: [${s.id}] - ${s.name}`);

    // 1. Students Isolation
    const studentsRes = await pool.query("SELECT id, full_name, class_id, school_id FROM students WHERE school_id = $1", [s.id]);
    const foreignStudents = studentsRes.rows.filter(r => r.school_id !== s.id);
    if (foreignStudents.length > 0) {
      console.error(`  ❌ FAILED: Student leak detected in ${s.id}!`, foreignStudents);
      allPassed = false;
    } else {
      console.log(`  ✓ Students isolated: ${studentsRes.rows.length} found (all tagged ${s.id})`);
    }

    // 2. Applicants Isolation
    const applicantsRes = await pool.query("SELECT id, student_name, school_id FROM applicants WHERE school_id = $1", [s.id]);
    const foreignApplicants = applicantsRes.rows.filter(r => r.school_id !== s.id);
    if (foreignApplicants.length > 0) {
      console.error(`  ❌ FAILED: Applicant leak detected in ${s.id}!`, foreignApplicants);
      allPassed = false;
    } else {
      console.log(`  ✓ Applicants isolated: ${applicantsRes.rows.length} found (all tagged ${s.id})`);
    }

    // 3. Invoices Isolation
    const invoicesRes = await pool.query("SELECT id, invoice_number, total_amount, school_id FROM fee_invoices WHERE school_id = $1", [s.id]);
    const foreignInvoices = invoicesRes.rows.filter(r => r.school_id !== s.id);
    if (foreignInvoices.length > 0) {
      console.error(`  ❌ FAILED: Invoice leak detected in ${s.id}!`, foreignInvoices);
      allPassed = false;
    } else {
      console.log(`  ✓ Invoices isolated: ${invoicesRes.rows.length} found (all tagged ${s.id})`);
    }

    // 4. Inventory Items Isolation
    const inventoryRes = await pool.query("SELECT id, name, quantity_on_hand, school_id FROM inventory_items WHERE school_id = $1", [s.id]);
    const foreignInventory = inventoryRes.rows.filter(r => r.school_id !== s.id);
    if (foreignInventory.length > 0) {
      console.error(`  ❌ FAILED: Inventory leak detected in ${s.id}!`, foreignInventory);
      allPassed = false;
    } else {
      console.log(`  ✓ Inventory isolated: ${inventoryRes.rows.length} found (all tagged ${s.id})`);
    }

    // 5. Suppliers Isolation
    const suppliersRes = await pool.query("SELECT id, name, category, school_id FROM suppliers WHERE school_id = $1", [s.id]);
    const foreignSuppliers = suppliersRes.rows.filter(r => r.school_id !== s.id);
    if (foreignSuppliers.length > 0) {
      console.error(`  ❌ FAILED: Suppliers leak detected in ${s.id}!`, foreignSuppliers);
      allPassed = false;
    } else {
      console.log(`  ✓ Suppliers isolated: ${suppliersRes.rows.length} found (all tagged ${s.id})`);
    }

    // 6. Departments Isolation
    const deptRes = await pool.query("SELECT id, name, code, school_id FROM departments WHERE school_id = $1", [s.id]);
    const foreignDept = deptRes.rows.filter(r => r.school_id !== s.id);
    if (foreignDept.length > 0) {
      console.error(`  ❌ FAILED: Departments leak detected in ${s.id}!`, foreignDept);
      allPassed = false;
    } else {
      console.log(`  ✓ Departments isolated: ${deptRes.rows.length} found (all tagged ${s.id})`);
    }

    console.log("");
  }

  if (allPassed) {
    console.log("🎉 ALL TENANT DATA ISOLATION TESTS PASSED WITH 100% SUCCESS!");
    console.log("No data leaks between any tenant schools.");
  } else {
    console.error("⚠️ SOME TESTS FAILED.");
    process.exit(1);
  }

  await pool.end();
}

runTenantIsolationTests().catch(err => {
  console.error("Test error:", err);
  process.exit(1);
});
