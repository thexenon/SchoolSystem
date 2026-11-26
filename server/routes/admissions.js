import express from "express";
import pool from "../db.js";

const router = express.Router();

// GET all applicants (with optional query filter: status, grade, stream)
router.get("/", async (req, res) => {
  try {
    const { status, grade, stream } = req.query;
    let query = "SELECT * FROM admissions_applicants WHERE 1=1";
    const params = [];

    if (status && status !== "All") {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }
    if (grade && grade !== "All") {
      params.push(grade);
      query += ` AND target_grade = $${params.length}`;
    }
    if (stream && stream !== "All") {
      params.push(stream);
      query += ` AND stream = $${params.length}`;
    }

    query += " ORDER BY submission_date DESC, created_at DESC";
    const result = await pool.query(query, params);

    // Map database snake_case columns back to frontend camelCase
    const formatted = result.rows.map((row) => ({
      id: row.id,
      fullName: row.full_name,
      firstName: row.first_name,
      lastName: row.last_name,
      gender: row.gender,
      dob: row.dob,
      nationality: row.nationality,
      nationalId: row.national_id,
      targetGrade: row.target_grade,
      stream: row.stream,
      academicYear: row.academic_year,
      boardingStatus: row.boarding_status,
      previousSchool: row.previous_school,
      entryExamScore: row.entry_exam_score ? parseFloat(row.entry_exam_score) : null,
      beceAggregate: row.bece_aggregate,
      guardianName: row.guardian_name,
      guardianRelation: row.guardian_relation,
      guardianPhone: row.guardian_phone,
      guardianEmail: row.guardian_email,
      address: row.address,
      applicationFeePaid: row.application_fee_paid,
      applicationFeeAmount: row.application_fee_amount,
      feeReceipt: row.fee_receipt,
      submissionDate: row.submission_date,
      status: row.status,
      reviewScores: row.review_scores,
      admissionDecision: row.admission_decision,
      enrollment: row.enrollment,
      documents: row.documents || [],
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching applicants:", err);
    res.status(500).json({ error: "Failed to fetch applicants from database", details: err.message });
  }
});

// GET statistics
router.get("/stats", async (req, res) => {
  try {
    const totalRes = await pool.query("SELECT COUNT(*) FROM admissions_applicants");
    const acceptedRes = await pool.query("SELECT COUNT(*) FROM admissions_applicants WHERE status = 'Accepted'");
    const inReviewRes = await pool.query("SELECT COUNT(*) FROM admissions_applicants WHERE status IN ('Pending Review', 'Under Review')");
    const waitlistedRes = await pool.query("SELECT COUNT(*) FROM admissions_applicants WHERE status = 'Waitlisted'");
    const enrolledRes = await pool.query("SELECT COUNT(*) FROM admissions_applicants WHERE enrollment->>'status' = 'Enrolled'");
    const paidFeesRes = await pool.query("SELECT COUNT(*) FROM admissions_applicants WHERE application_fee_paid = true");

    const total = parseInt(totalRes.rows[0].count, 10);
    const accepted = parseInt(acceptedRes.rows[0].count, 10);
    const underReview = parseInt(inReviewRes.rows[0].count, 10);
    const waitlisted = parseInt(waitlistedRes.rows[0].count, 10);
    const enrolled = parseInt(enrolledRes.rows[0].count, 10);
    const paidFees = parseInt(paidFeesRes.rows[0].count, 10);
    const totalRevenueCedi = paidFees * 250;

    res.json({
      total,
      accepted,
      underReview,
      waitlisted,
      enrolled,
      totalRevenueCedi,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to compute stats", details: err.message });
  }
});

// GET single applicant by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM admissions_applicants WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Applicant not found" });
    }
    const row = result.rows[0];
    res.json({
      id: row.id,
      fullName: row.full_name,
      firstName: row.first_name,
      lastName: row.last_name,
      gender: row.gender,
      dob: row.dob,
      nationality: row.nationality,
      nationalId: row.national_id,
      targetGrade: row.target_grade,
      stream: row.stream,
      academicYear: row.academic_year,
      boardingStatus: row.boarding_status,
      previousSchool: row.previous_school,
      entryExamScore: row.entry_exam_score ? parseFloat(row.entry_exam_score) : null,
      beceAggregate: row.bece_aggregate,
      guardianName: row.guardian_name,
      guardianRelation: row.guardian_relation,
      guardianPhone: row.guardian_phone,
      guardianEmail: row.guardian_email,
      address: row.address,
      applicationFeePaid: row.application_fee_paid,
      applicationFeeAmount: row.application_fee_amount,
      feeReceipt: row.fee_receipt,
      submissionDate: row.submission_date,
      status: row.status,
      reviewScores: row.review_scores,
      admissionDecision: row.admission_decision,
      enrollment: row.enrollment,
      documents: row.documents || [],
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve applicant", details: err.message });
  }
});

// POST new applicant (from ApplicationForm.jsx)
router.post("/", async (req, res) => {
  try {
    const {
      id,
      fullName,
      firstName,
      lastName,
      gender,
      dob,
      nationality,
      nationalId,
      targetGrade,
      stream,
      boardingStatus,
      previousSchool,
      entryExamScore,
      beceAggregate,
      guardianName,
      guardianRelation,
      guardianPhone,
      guardianEmail,
      address,
      documents,
    } = req.body;

    const appId = id || `APP-2026-${Math.floor(Math.random() * 800 + 150)}`;
    const feeReceipt = `RCP-ADM-${Math.floor(Math.random() * 8000 + 1000)}`;

    const query = `
      INSERT INTO admissions_applicants (
        id, school_id, full_name, first_name, last_name, gender, dob, nationality,
        national_id, target_grade, stream, boarding_status, previous_school,
        entry_exam_score, bece_aggregate, guardian_name, guardian_relation,
        guardian_phone, guardian_email, address, application_fee_paid,
        application_fee_amount, fee_receipt, status, documents
      )
      VALUES ($1, 'SCH-001', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, true, 'GH₵250.00', $20, 'Pending Review', $21)
      RETURNING *;
    `;

    const values = [
      appId,
      fullName || `${firstName} ${lastName}`,
      firstName,
      lastName,
      gender,
      dob,
      nationality || "Ghanaian",
      nationalId,
      targetGrade,
      stream,
      boardingStatus,
      previousSchool,
      entryExamScore || 80,
      beceAggregate,
      guardianName,
      guardianRelation,
      guardianPhone,
      guardianEmail,
      address,
      feeReceipt,
      JSON.stringify(documents || []),
    ];

    const result = await pool.query(query, values);
    res.status(201).json({ message: "Application saved to PostgreSQL", applicant: result.rows[0] });
  } catch (err) {
    console.error("Error creating applicant:", err);
    res.status(500).json({ error: "Failed to record application", details: err.message });
  }
});

// PUT review scores (from ApplicationReview.jsx)
router.put("/:id/review", async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewScores, status } = req.body;

    const query = `
      UPDATE admissions_applicants
      SET review_scores = $1, status = COALESCE($2, status)
      WHERE id = $3
      RETURNING *;
    `;
    const result = await pool.query(query, [JSON.stringify(reviewScores), status, id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Applicant not found" });
    }
    res.json({ message: "Review scores recorded in database", applicant: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to save review", details: err.message });
  }
});

// PUT admission decision (from AdmissionDecisions.jsx)
router.put("/:id/decision", async (req, res) => {
  try {
    const { id } = req.params;
    const { admissionDecision, status } = req.body;

    const query = `
      UPDATE admissions_applicants
      SET admission_decision = $1, status = $2
      WHERE id = $3
      RETURNING *;
    `;
    const result = await pool.query(query, [JSON.stringify(admissionDecision), status, id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Applicant not found" });
    }
    res.json({ message: "Admission decision recorded in database", applicant: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to save decision", details: err.message });
  }
});

// POST enrollment confirmation (from EnrollmentConfirmation.jsx)
router.post("/:id/enroll", async (req, res) => {
  try {
    const { id } = req.params;
    const { enrollment } = req.body;

    const applicantRes = await pool.query("SELECT * FROM admissions_applicants WHERE id = $1", [id]);
    if (applicantRes.rows.length === 0) {
      return res.status(404).json({ error: "Applicant not found" });
    }

    const app = applicantRes.rows[0];

    // 1. Update applicant enrollment field
    await pool.query(
      "UPDATE admissions_applicants SET enrollment = $1, status = 'Accepted' WHERE id = $2",
      [JSON.stringify(enrollment), id]
    );

    // 2. Insert as permanent student in students table
    const stuQuery = `
      INSERT INTO students (
        id, school_id, full_name, gender, dob, nationality, grade_level, stream,
        roll_number, residential_address, boarding_status, status
      )
      VALUES ($1, 'SCH-001', $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Active')
      ON CONFLICT (id) DO UPDATE SET status = 'Active'
      RETURNING *;
    `;

    const stuValues = [
      enrollment.generatedStudentId,
      app.full_name,
      app.gender,
      app.dob,
      app.nationality,
      app.target_grade,
      app.stream,
      enrollment.rollNumber,
      app.address,
      app.boarding_status,
    ];

    const studentResult = await pool.query(stuQuery, stuValues);

    res.json({
      message: "Candidate matriculated and inserted into students table",
      student: studentResult.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to matriculate student", details: err.message });
  }
});

export default router;
