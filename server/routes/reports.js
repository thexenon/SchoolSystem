import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET enrollment report summary (scoped to tenant school)
router.get("/enrollment", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const studentsRes = await pool.query(
      "SELECT count(*) as total, gender, boarding_status FROM students WHERE school_id = $1 GROUP BY gender, boarding_status",
      [schoolId]
    );
    const classesRes = await pool.query(
      `SELECT c.id, c.name, c.stream, count(s.id) as current_students, c.capacity 
       FROM classes c 
       LEFT JOIN students s ON c.id = s.class_id AND s.school_id = $1 
       WHERE c.school_id = $1 
       GROUP BY c.id, c.name, c.stream, c.capacity`,
      [schoolId]
    );

    const totalStudents = studentsRes.rows.reduce((sum, r) => sum + parseInt(r.total, 10), 0);
    const totalCapacity = classesRes.rows.reduce((sum, c) => sum + (c.capacity || 35), 0) || 100;
    const utilizationRate = `${((totalStudents / totalCapacity) * 100).toFixed(1)}%`;

    res.json({
      status: "success",
      schoolId,
      totalEnrolled: totalStudents,
      capacity: totalCapacity,
      utilizationRate,
      studentAggregates: studentsRes.rows,
      classCohorts: classesRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch enrollment report", details: err.message });
  }
});

// GET fee collection analytics (scoped to tenant school)
router.get("/fees", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const invoicesRes = await pool.query(
      "SELECT status, sum(amount) as total_amount, count(*) as count FROM fee_invoices WHERE school_id = $1 GROUP BY status",
      [schoolId]
    );
    const paymentsRes = await pool.query(
      "SELECT payment_method, sum(amount_paid) as total_collected, count(*) as tx_count FROM fee_payments WHERE school_id = $1 GROUP BY payment_method",
      [schoolId]
    );

    const totalBilled = invoicesRes.rows.reduce((sum, r) => sum + parseFloat(r.total_amount || 0), 0);
    const totalCollected = paymentsRes.rows.reduce((sum, r) => sum + parseFloat(r.total_collected || 0), 0);
    const outstanding = Math.max(0, totalBilled - totalCollected);
    const collectionRate = totalBilled > 0 ? `${((totalCollected / totalBilled) * 100).toFixed(1)}%` : "100.0%";

    res.json({
      status: "success",
      schoolId,
      currency: "GH₵",
      totalBilledCedi: totalBilled,
      totalCollectedCedi: totalCollected,
      collectionRate,
      outstandingCedi: outstanding,
      invoicesSummary: invoicesRes.rows,
      paymentsSummary: paymentsRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch fee collection report", details: err.message });
  }
});

// GET saved custom reports (scoped to tenant school)
router.get("/custom", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query(
      "SELECT * FROM saved_custom_reports WHERE school_id = $1 ORDER BY created_at DESC",
      [schoolId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch custom reports", details: err.message });
  }
});

// POST save custom report (scoped to tenant school)
router.post("/custom", async (req, res) => {
  try {
    const schoolId = req.body.schoolId || req.schoolId || "SCH-001";
    const { name, dataset, filters, format, frequency, createdBy } = req.body;
    const id = `RPT-CUST-${Date.now().toString().slice(-4)}`;

    const query = `
      INSERT INTO saved_custom_reports (
        id, school_id, name, dataset, filters, format, frequency, created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      id,
      schoolId,
      name,
      dataset,
      filters || "None",
      format || "CSV",
      frequency || "On-Demand",
      createdBy || "Administrator",
    ]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to save custom report", details: err.message });
  }
});

// GET export jobs history (scoped to tenant school)
router.get("/exports", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query(
      "SELECT * FROM export_jobs WHERE school_id = $1 ORDER BY created_at DESC LIMIT 50",
      [schoolId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch export jobs", details: err.message });
  }
});

// POST log an export job (scoped to tenant school)
router.post("/exports", async (req, res) => {
  try {
    const schoolId = req.body.schoolId || req.schoolId || "SCH-001";
    const { title, format, recordCount, fileSize, userName } = req.body;
    const id = `JOB-2026-${Date.now().toString().slice(-3)}`;

    const query = `
      INSERT INTO export_jobs (
        id, school_id, title, format, record_count, file_size, user_name, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'Completed')
      RETURNING *;
    `;

    const result = await pool.query(query, [
      id,
      schoolId,
      title,
      format,
      recordCount || 0,
      fileSize || "300 KB",
      userName || "Administrator",
    ]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to log export job", details: err.message });
  }
});

export default router;
