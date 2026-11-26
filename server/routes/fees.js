import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all invoices
router.get("/invoices", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT fi.*, s.full_name as student_name, s.grade_level 
       FROM fee_invoices fi 
       JOIN students s ON fi.student_id = s.id 
       ORDER BY fi.due_date ASC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch invoices", details: err.message });
  }
});

// GET all payments
router.get("/payments", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT fp.*, s.full_name as student_name, s.grade_level 
       FROM fee_payments fp 
       JOIN students s ON fp.student_id = s.id 
       ORDER BY fp.payment_date DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch payments", details: err.message });
  }
});

// POST record payment in GH₵
router.post("/record-payment", async (req, res) => {
  try {
    const { invoiceId, studentId, amountPaid, paymentMethod, transactionReference } = req.body;
    const receiptId = `RCP-2026-${Math.floor(Math.random() * 8000 + 1000)}`;

    const query = `
      INSERT INTO fee_payments (
        id, invoice_id, student_id, amount_paid, currency, payment_method, transaction_reference
      )
      VALUES ($1, $2, $3, $4, 'GH₵', $5, $6)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      receiptId,
      invoiceId,
      studentId,
      amountPaid,
      paymentMethod,
      transactionReference,
    ]);

    // Update invoice status if fully paid
    if (invoiceId) {
      await pool.query("UPDATE fee_invoices SET status = 'Paid' WHERE id = $1", [invoiceId]);
    }

    res.status(201).json({ message: "Payment recorded", payment: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to record payment", details: err.message });
  }
});

export default router;
