import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all rooms (scoped to tenant school)
router.get("/rooms", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query("SELECT * FROM rooms WHERE school_id = $1 ORDER BY room_number ASC", [schoolId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch rooms", details: err.message });
  }
});

// GET timetable slots for a class or day (scoped to tenant school)
router.get("/slots", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const { classId, day } = req.query;
    let query = "SELECT * FROM timetable_slots WHERE school_id = $1";
    const params = [schoolId];

    if (classId) {
      params.push(classId);
      query += ` AND class_id = $${params.length}`;
    }
    if (day) {
      params.push(day);
      query += ` AND day_of_week = $${params.length}`;
    }

    query += " ORDER BY day_of_week, period_number ASC";
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch timetable slots", details: err.message });
  }
});

export default router;
