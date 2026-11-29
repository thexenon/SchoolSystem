import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all invoices (scoped to school tenant)
router.get("/invoices", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query(
      `SELECT fi.*, s.full_name as student_name, s.grade_level 
       FROM fee_invoices fi 
       JOIN students s ON fi.student_id = s.id 
       WHERE fi.school_id = $1
       ORDER BY fi.due_date ASC`,
      [schoolId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch invoices", details: err.message });
  }
});

// GET all payments (scoped to school tenant)
router.get("/payments", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query(
      `SELECT fp.*, s.full_name as student_name, s.grade_level 
       FROM fee_payments fp 
       JOIN students s ON fp.student_id = s.id 
       WHERE fp.school_id = $1
       ORDER BY fp.payment_date DESC`,
      [schoolId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch payments", details: err.message });
  }
});

// POST record payment in GH₵ (scoped to school)
router.post("/record-payment", async (req, res) => {
  try {
    const schoolId = req.body.schoolId || req.schoolId || "SCH-001";
    const { invoiceId, studentId, amountPaid, paymentMethod, transactionReference } = req.body;
    const receiptId = `RCP-2026-${Math.floor(Math.random() * 8000 + 1000)}`;

    const query = `
      INSERT INTO fee_payments (
        id, school_id, invoice_id, student_id, amount_paid, currency, payment_method, transaction_reference
      )
      VALUES ($1, $2, $3, $4, $5, 'GH₵', $6, $7)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      receiptId,
      schoolId,
      invoiceId,
      studentId,
      amountPaid,
      paymentMethod,
      transactionReference,
    ]);

    // Update invoice status if fully paid (ensuring school_id matches)
    if (invoiceId) {
      await pool.query("UPDATE fee_invoices SET status = 'Paid' WHERE id = $1 AND school_id = $2", [invoiceId, schoolId]);
    }

    res.status(201).json({ message: "Payment recorded", payment: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to record payment", details: err.message });
  }
});

export default router;
