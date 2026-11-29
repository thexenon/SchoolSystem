import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all announcements (scoped to tenant school)
router.get("/announcements", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const { category, targetAudience } = req.query;
    let query = "SELECT * FROM school_announcements WHERE school_id = $1";
    const params = [schoolId];

    if (category && category !== "All") {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }
    if (targetAudience && targetAudience !== "All") {
      params.push(targetAudience);
      query += ` AND target_audience = $${params.length}`;
    }

    query += " ORDER BY is_pinned DESC, publish_date DESC";
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch announcements", details: err.message });
  }
});

// POST new announcement (scoped to tenant school)
router.post("/announcements", async (req, res) => {
  try {
    const schoolId = req.body.schoolId || req.schoolId || "SCH-001";
    const { title, content, targetAudience, category, isPinned } = req.body;
    const id = `ANN-2026-${Date.now().toString().slice(-4)}`;

    const query = `
      INSERT INTO school_announcements (id, school_id, title, content, target_audience, category, publish_date, is_pinned)
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE, $7)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      id,
      schoolId,
      title,
      content,
      targetAudience || "All (Students, Parents, Teachers)",
      category || "General",
      !!isPinned,
    ]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to publish announcement", details: err.message });
  }
});

// GET all messages (scoped to tenant school)
router.get("/messages", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query(
      "SELECT * FROM communication_messages WHERE school_id = $1 ORDER BY sent_at DESC LIMIT 50",
      [schoolId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages", details: err.message });
  }
});

// POST send new message (scoped to tenant school)
router.post("/messages", async (req, res) => {
  try {
    const schoolId = req.body.schoolId || req.schoolId || "SCH-001";
    const {
      senderId,
      senderName,
      senderRole,
      recipientType,
      recipientName,
      recipientCount,
      subject,
      body,
      priority,
      channels,
    } = req.body;

    const id = `MSG-2026-${Date.now().toString().slice(-4)}`;

    const query = `
      INSERT INTO communication_messages (
        id, school_id, sender_id, sender_name, sender_role, recipient_type, 
        recipient_name, recipient_count, subject, body, priority, channels, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'Sent')
      RETURNING *;
    `;

    const result = await pool.query(query, [
      id,
      schoolId,
      senderId || "USR-ADM-001",
      senderName || "School Administration",
      senderRole || "Administrator",
      recipientType || "General",
      recipientName,
      recipientCount || 1,
      subject,
      body,
      priority || "Normal",
      JSON.stringify(channels || ["In-App"]),
    ]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to send message", details: err.message });
  }
});

// GET SMS logs (scoped to tenant school)
router.get("/sms", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query(
      "SELECT * FROM sms_notifications WHERE school_id = $1 ORDER BY sent_at DESC LIMIT 50",
      [schoolId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch SMS logs", details: err.message });
  }
});

// POST send SMS (scoped to tenant school)
router.post("/sms", async (req, res) => {
  try {
    const schoolId = req.body.schoolId || req.schoolId || "SCH-001";
    const {
      recipientPhone,
      recipientName,
      studentName,
      messageText,
      characterCount,
      smsUnits,
      costCedi,
    } = req.body;

    const id = `SMS-2026-${Date.now().toString().slice(-4)}`;

    const query = `
      INSERT INTO sms_notifications (
        id, school_id, recipient_phone, recipient_name, student_name,
        message_text, character_count, sms_units, cost_cedi, gateway, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'MTN Ghana / Hubtel Gateway', 'Delivered')
      RETURNING *;
    `;

    const result = await pool.query(query, [
      id,
      schoolId,
      recipientPhone,
      recipientName || "Guardian",
      studentName || null,
      messageText,
      characterCount || messageText.length,
      smsUnits || 1,
      costCedi || 0.08,
    ]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to log SMS", details: err.message });
  }
});

// GET templates (scoped to tenant school)
router.get("/templates", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query(
      "SELECT * FROM notification_templates WHERE school_id = $1 ORDER BY name ASC",
      [schoolId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch templates", details: err.message });
  }
});

// GET history (scoped to tenant school)
router.get("/history", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query(
      "SELECT * FROM communication_logs WHERE school_id = $1 ORDER BY timestamp DESC LIMIT 100",
      [schoolId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch communication history", details: err.message });
  }
});

export default router;
