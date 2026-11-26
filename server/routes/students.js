import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all students
router.get("/", async (req, res) => {
  try {
    const { grade, stream, status } = req.query;
    let query = "SELECT s.*, g.full_name as guardian_name, g.phone as guardian_phone FROM students s LEFT JOIN guardians g ON s.id = g.student_id WHERE 1=1";
    const params = [];

    if (grade && grade !== "All") {
      params.push(grade);
      query += ` AND s.grade_level = $${params.length}`;
    }
    if (stream && stream !== "All") {
      params.push(stream);
      query += ` AND s.stream = $${params.length}`;
    }
    if (status && status !== "All") {
      params.push(status);
      query += ` AND s.status = $${params.length}`;
    }

    query += " ORDER BY s.grade_level ASC, s.full_name ASC";
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch students", details: err.message });
  }
});

// GET student by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT s.*, g.full_name as guardian_name, g.phone as guardian_phone, g.email as guardian_email 
       FROM students s 
       LEFT JOIN guardians g ON s.id = g.student_id 
       WHERE s.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch student profile", details: err.message });
  }
});

// POST new student
router.post("/", async (req, res) => {
  try {
    const {
      id,
      fullName,
      gender,
      dob,
      nationality,
      gradeLevel,
      stream,
      rollNumber,
      residentialAddress,
      boardingStatus,
    } = req.body;

    const query = `
      INSERT INTO students (
        id, school_id, full_name, gender, dob, nationality, grade_level, stream, roll_number, residential_address, boarding_status
      )
      VALUES ($1, 'SCH-001', $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;

    const values = [
      id || `STU-SMIA-${Math.floor(Math.random() * 800 + 100)}`,
      fullName,
      gender,
      dob,
      nationality || "Ghanaian",
      gradeLevel,
      stream,
      rollNumber,
      residentialAddress,
      boardingStatus || "Day Student",
    ];

    const result = await pool.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to create student", details: err.message });
  }
});

export default router;
