process.env.PORT = "5055";
const { default: app } = await import("./index.js");
const { default: pool } = await import("./db.js");

const BASE = "http://127.0.0.1:5055/api";

async function fetchTenant(path, schoolId) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "X-School-Id": schoolId },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${path} for ${schoolId}`);
  }
  return res.json();
}

async function runApiTests() {
  // Wait briefly for server & DB startup
  await new Promise((r) => setTimeout(r, 800));

  const schools = ["SCH-001", "SCH-002", "SCH-003"];
  const endpoints = [
    "/students",
    "/admissions",
    "/fees/invoices",
    "/inventory/items",
    "/inventory/suppliers",
    "/academics/departments",
  ];

  console.log("\n=================================================");
  console.log(" EXPRESS API MULTI-TENANT ISOLATION TEST SUITE");
  console.log("=================================================\n");

  let failed = false;

  for (const ep of endpoints) {
    const idsBySchool = {};
    for (const s of schools) {
      const data = await fetchTenant(ep, s);
      const rows = Array.isArray(data) ? data : data.rows || data.data || [];
      const leaked = rows.filter((r) => r.school_id && r.school_id !== s);
      if (leaked.length > 0) {
        console.error(`❌ LEAK on ${ep} for ${s}:`, leaked);
        failed = true;
      }
      idsBySchool[s] = new Set(rows.map((r) => r.id));
      console.log(`  ✓ GET ${ep} [X-School-Id: ${s}] -> ${rows.length} tenant records`);
    }

    // Verify disjoint sets across schools
    for (let i = 0; i < schools.length; i++) {
      for (let j = i + 1; j < schools.length; j++) {
        const a = schools[i];
        const b = schools[j];
        for (const id of idsBySchool[a]) {
          if (idsBySchool[b].has(id)) {
            console.error(`❌ CROSS-TENANT OVERLAP on ${ep}: ID ${id} returned for both ${a} and ${b}!`);
            failed = true;
          }
        }
      }
    }
  }

  // Test tenant-scoped stats endpoint
  const stats1 = await fetchTenant("/admissions/stats", "SCH-001");
  const stats2 = await fetchTenant("/admissions/stats", "SCH-002");
  console.log(`  ✓ GET /admissions/stats [SCH-001]: total=${stats1.total}, [SCH-002]: total=${stats2.total}`);

  // Test tenant-scoped settings endpoint
  const set1 = await fetchTenant("/settings/school", "SCH-001");
  const set2 = await fetchTenant("/settings/school", "SCH-002");
  console.log(`  ✓ GET /settings/school [SCH-001]: "${set1.schoolName || set1.school_name}", [SCH-002]: "${set2.schoolName || set2.school_name}"`);

  if (failed) {
    console.error("\n⚠️ API TENANT ISOLATION TESTS FAILED!");
    await pool.end();
    process.exit(1);
  }

  console.log("\n🎉 ALL EXPRESS API TENANT ISOLATION TESTS PASSED WITH ZERO CROSS-TENANT LEAKS!");
  await pool.end();
  process.exit(0);
}

runApiTests().catch(async (err) => {
  console.error("API Test Error:", err);
  await pool.end();
  process.exit(1);
});
