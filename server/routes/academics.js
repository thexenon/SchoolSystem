import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all classes
router.get("/classes", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM classes ORDER BY grade_level ASC, name ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch classes", details: err.message });
  }
});

// GET all departments
router.get("/departments", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM departments ORDER BY name ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch departments", details: err.message });
  }
});

// GET all subjects
router.get("/subjects", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM subjects ORDER BY name ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch subjects", details: err.message });
  }
});

export default router;
