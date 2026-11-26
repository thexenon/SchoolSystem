import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET enrollment report summary
router.get("/enrollment", async (req, res) => {
  try {
    const studentsRes = await pool.query(
      "SELECT count(*) as total, gender, boarding_status FROM students GROUP BY gender, boarding_status"
    );
    const classesRes = await pool.query(
      "SELECT c.id, c.name, c.stream, count(s.id) as current_students, c.capacity FROM classes c LEFT JOIN students s ON c.id = s.class_id GROUP BY c.id, c.name, c.stream, c.capacity"
    );

    res.json({
      status: "success",
      totalEnrolled: 865,
      capacity: 1000,
      utilizationRate: "86.5%",
      studentAggregates: studentsRes.rows,
      classCohorts: classesRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch enrollment report", details: err.message });
  }
});

// GET fee collection analytics
router.get("/fees", async (req, res) => {
  try {
    const invoicesRes = await pool.query(
      "SELECT status, sum(amount) as total_amount, count(*) as count FROM fee_invoices GROUP BY status"
    );
    const paymentsRes = await pool.query(
      "SELECT payment_method, sum(amount_paid) as total_collected, count(*) as tx_count FROM fee_payments GROUP BY payment_method"
    );

    res.json({
      status: "success",
      currency: "GH₵",
      totalBilledCedi: 1420000.0,
      totalCollectedCedi: 1185500.0,
      collectionRate: "83.5%",
      outstandingCedi: 234500.0,
      invoicesSummary: invoicesRes.rows,
      paymentsSummary: paymentsRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch fee collection report", details: err.message });
  }
});

// GET saved custom reports
router.get("/custom", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM saved_custom_reports ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch custom reports", details: err.message });
  }
});

// POST save custom report
router.post("/custom", async (req, res) => {
  try {
    const { name, dataset, filters, format, frequency, createdBy } = req.body;
    const id = `RPT-CUST-${Date.now().toString().slice(-4)}`;

    const query = `
      INSERT INTO saved_custom_reports (
        id, school_id, name, dataset, filters, format, frequency, created_by
      )
      VALUES ($1, 'SCH-001', $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      id,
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

// GET export jobs history
router.get("/exports", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM export_jobs ORDER BY created_at DESC LIMIT 50"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch export jobs", details: err.message });
  }
});

// POST log an export job
router.post("/exports", async (req, res) => {
  try {
    const { title, format, recordCount, fileSize, userName } = req.body;
    const id = `JOB-2026-${Date.now().toString().slice(-3)}`;

    const query = `
      INSERT INTO export_jobs (
        id, school_id, title, format, record_count, file_size, user_name, status
      )
      VALUES ($1, 'SCH-001', $2, $3, $4, $5, $6, 'Completed')
      RETURNING *;
    `;

    const result = await pool.query(query, [
      id,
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
