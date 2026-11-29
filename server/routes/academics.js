import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all classes (scoped to tenant school)
router.get("/classes", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query("SELECT * FROM classes WHERE school_id = $1 ORDER BY grade_level ASC, name ASC", [schoolId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch classes", details: err.message });
  }
});

// GET all departments (scoped to tenant school)
router.get("/departments", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query("SELECT * FROM departments WHERE school_id = $1 ORDER BY name ASC", [schoolId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch departments", details: err.message });
  }
});

// GET all subjects (scoped to tenant school)
router.get("/subjects", async (req, res) => {
  try {
    const schoolId = req.schoolId || "SCH-001";
    const result = await pool.query("SELECT * FROM subjects WHERE school_id = $1 ORDER BY name ASC", [schoolId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch subjects", details: err.message });
  }
});

export default router;
