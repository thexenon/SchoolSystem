import pool from "./db.js";

export async function seedDatabase() {
  console.log("🌱 Seeding initial school, student, and admission records into PostgreSQL...");
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Seed School
    await client.query(`
      INSERT INTO schools (id, name, code, type, currency, address, phone, email)
      VALUES 
      ('SCH-001', 'St. Mary International Academy', 'SMIA-ACC', 'Senior High School', 'GH₵', 'Airport Residential Area, Accra, Ghana', '+233 30 277 8899', 'admin@stmary-academy.edu.gh')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 2. Seed Classes
    await client.query(`
      INSERT INTO classes (id, school_id, name, grade_level, stream, academic_year, room)
      VALUES 
      ('CLS-10A', 'SCH-001', 'Grade 10-A', 'Grade 10', 'General Science', '2026/2027', 'Science Wing Room 101'),
      ('CLS-10B', 'SCH-001', 'Grade 10-B', 'Grade 10', 'Business & Accounting', '2026/2027', 'Main Block Room 204'),
      ('CLS-11A', 'SCH-001', 'Grade 11-A', 'Grade 11', 'General Science', '2026/2027', 'Science Lab 2'),
      ('CLS-12A', 'SCH-001', 'Grade 12-A', 'Grade 12', 'General Science', '2026/2027', 'Senior Lab 3')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 3. Seed Students
    await client.query(`
      INSERT INTO students (id, school_id, full_name, gender, dob, nationality, class_id, grade_level, stream, roll_number, residential_address, boarding_status, gpa, status)
      VALUES 
      ('STU-SMIA-042', 'SCH-001', 'Abena Mansa Prempeh', 'Female', '2010-03-15', 'Ghanaian', 'CLS-10A', 'Grade 10', 'General Science', '10A-18', 'Plot 14, Airport Residential Area, Accra', 'Boarding Student', 3.92, 'Active'),
      ('STU-SMIA-043', 'SCH-001', 'Kofi Boateng Frimpong', 'Male', '2009-11-20', 'Ghanaian', 'CLS-11A', 'Grade 11', 'General Science', '11A-04', '22 East Legon Hills, Accra', 'Day Student', 3.88, 'Active'),
      ('STU-SMIA-044', 'SCH-001', 'Miriam Sutherland', 'Female', '2010-07-08', 'Ghanaian', 'CLS-10A', 'Grade 10', 'General Arts', '10A-22', 'Cantonments Crescent, Accra', 'Boarding Student', 3.75, 'Active')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 4. Seed Guardians
    await client.query(`
      INSERT INTO guardians (id, student_id, full_name, relationship, phone, email, residential_address, occupation)
      VALUES 
      ('GRD-001', 'STU-SMIA-042', 'Nana Osei Prempeh', 'Father', '+233 24 551 2290', 'nana.prempeh@ghcorp.com', 'Plot 14, Airport Residential, Accra', 'Chartered Accountant'),
      ('GRD-002', 'STU-SMIA-043', 'Dr. Kwadwo Frimpong', 'Father', '+233 20 882 1100', 'dr.kfrimpong@korlebu.org', '22 East Legon Hills, Accra', 'Chief Surgeon')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 5. Seed Admissions Applicants
    await client.query(`
      INSERT INTO admissions_applicants (
        id, school_id, full_name, first_name, last_name, gender, dob, target_grade, stream, 
        boarding_status, previous_school, entry_exam_score, bece_aggregate, guardian_name, 
        guardian_phone, guardian_email, address, application_fee_paid, application_fee_amount, 
        fee_receipt, status, review_scores, admission_decision, enrollment
      )
      VALUES 
      (
        'APP-2026-101', 'SCH-001', 'Abena Mansa Prempeh', 'Abena', 'Prempeh', 'Female', '2010-03-15',
        'Grade 10', 'General Science', 'Boarding Student', 'Achimota Basic School, Accra', 88, 7,
        'Nana Osei Prempeh', '+233 24 551 2290', 'nana.prempeh@ghcorp.com', 'Airport Residential, Accra',
        true, 'GH₵250.00', 'RCP-ADM-8810', 'Accepted',
        '{"academicScore": 36, "entranceExam": 37, "interviewScore": 19, "compositeRating": 92, "reviewer": "Mrs. Gertrude Addo"}'::jsonb,
        '{"decision": "Accepted", "date": "2026-11-12", "assignedClass": "Grade 10-A", "house": "St. Patrick", "tuitionDeposit": "GH₵2,500.00"}'::jsonb,
        '{"status": "Enrolled", "generatedStudentId": "STU-SMIA-042", "rollNumber": "10A-18", "tuitionDepositPaid": true}'::jsonb
      ),
      (
        'APP-2026-102', 'SCH-001', 'Kofi Boateng Frimpong', 'Kofi', 'Frimpong', 'Male', '2009-11-20',
        'Grade 11', 'General Science', 'Day Student', 'Presbyterian Boys Secondary School', 94, 6,
        'Dr. Kwadwo Frimpong', '+233 20 882 1100', 'dr.kfrimpong@korlebu.org', 'East Legon Hills, Accra',
        true, 'GH₵250.00', 'RCP-ADM-8811', 'Accepted',
        '{"academicScore": 39, "entranceExam": 38, "interviewScore": 20, "compositeRating": 97, "reviewer": "Admissions Committee"}'::jsonb,
        '{"decision": "Accepted", "date": "2026-11-14", "assignedClass": "Grade 11-A", "house": "St. Augustine", "tuitionDeposit": "GH₵2,500.00"}'::jsonb,
        '{"status": "Enrolled", "generatedStudentId": "STU-SMIA-043", "rollNumber": "11A-04", "tuitionDepositPaid": true}'::jsonb
      ),
      (
        'APP-2026-103', 'SCH-001', 'Miriam Sutherland', 'Miriam', 'Sutherland', 'Female', '2010-07-08',
        'Grade 10', 'General Arts & Literature', 'Boarding Student', 'Ghana International School', 85, 9,
        'Ambassador David Sutherland', '+233 24 991 3344', 'sutherland@diplomat.gh', 'Cantonments, Accra',
        true, 'GH₵250.00', 'RCP-ADM-8812', 'Accepted',
        '{"academicScore": 34, "entranceExam": 35, "interviewScore": 18, "compositeRating": 87, "reviewer": "Mrs. Gertrude Addo"}'::jsonb,
        '{"decision": "Accepted", "date": "2026-11-15", "assignedClass": "Grade 10-A", "house": "St. Teresa", "tuitionDeposit": "GH₵2,500.00"}'::jsonb,
        '{"status": "Enrolled", "generatedStudentId": "STU-SMIA-044", "rollNumber": "10A-22", "tuitionDepositPaid": true}'::jsonb
      ),
      (
        'APP-2026-104', 'SCH-001', 'Kwesi Darko', 'Kwesi', 'Darko', 'Male', '2010-01-14',
        'Grade 10', 'General Science', 'Boarding Student', 'Morning Star School, Cantonments', 78, 11,
        'Ebenezer Darko', '+233 27 774 5500', 'ebenezer.darko@bankgh.com', 'Dzorwulu, Accra',
        true, 'GH₵250.00', 'RCP-ADM-8813', 'Under Review',
        null, null, null
      ),
      (
        'APP-2026-105', 'SCH-001', 'Derrick Tagoe', 'Derrick', 'Tagoe', 'Male', '2010-09-03',
        'Grade 10', 'Business & Accounting', 'Day Student', 'St. Theresa Minor Seminary', 72, 14,
        'Vida Tagoe', '+233 24 330 8877', 'vida.tagoe@ghanaoil.com', 'Osu Ringway Estate, Accra',
        true, 'GH₵250.00', 'RCP-ADM-8814', 'Waitlisted',
        '{"academicScore": 26, "entranceExam": 27, "interviewScore": 15, "compositeRating": 68, "reviewer": "Mr. Harrison Sterling"}'::jsonb,
        '{"decision": "Waitlisted", "date": "2026-11-18", "assignedClass": "Pending Seat", "house": "Unassigned"}'::jsonb,
        null
      )
      ON CONFLICT (id) DO NOTHING;
    `);

    // 6. Seed Fee Invoices & Payments (in GH₵)
    await client.query(`
      INSERT INTO fee_invoices (id, school_id, student_id, title, amount, currency, due_date, status, academic_term)
      VALUES 
      ('INV-2026-001', 'SCH-001', 'STU-SMIA-042', 'Term 1 Tuition & Boarding Fees', 2500.00, 'GH₵', '2026-11-30', 'Paid', 'Term 1 2026/2027'),
      ('INV-2026-002', 'SCH-001', 'STU-SMIA-043', 'Term 1 Day Scholar Tuition', 1800.00, 'GH₵', '2026-11-30', 'Paid', 'Term 1 2026/2027')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO fee_payments (id, invoice_id, student_id, amount_paid, currency, payment_method, transaction_reference)
      VALUES 
      ('RCP-2026-8801', 'INV-2026-001', 'STU-SMIA-042', 2500.00, 'GH₵', 'MTN Mobile Money', 'MM-GH-890123-22'),
      ('RCP-2026-8802', 'INV-2026-002', 'STU-SMIA-043', 1800.00, 'GH₵', 'Bank Visa Card', 'VIS-ACC-771920-01')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 7. Seed Suppliers
    await client.query(`
      INSERT INTO suppliers (id, name, category, contact_person, phone, email, address, rating, payment_terms, active_contracts, total_spend_cedi, status)
      VALUES
      ('SUP-001', 'Accra Stationers & Academic Supplies Ltd', 'Classroom Stationery', 'Kwame Mensah', '+233 24 411 9901', 'orders@accrastationers.com.gh', 'Plot 12, Graphic Road, South Industrial Area, Accra', 4.8, 'Net 30 Days', 3, 48250.00, 'Active'),
      ('SUP-002', 'Omega Computer Systems Ghana Ltd', 'IT & Computer Equipment', 'Emmanuel Addo', '+233 30 222 4588', 'corporate@omegagh.com', 'Liberia Road, North Ridge, Accra', 4.9, '50% Advance, Net 30', 2, 142000.00, 'Active'),
      ('SUP-003', 'Tema Scientific & Lab Supplies', 'Science & Lab Equipment', 'Dr. Araba Quartey', '+233 20 812 3445', 'info@temascientific.com.gh', 'Harbour Commercial Area, Community 1, Tema', 4.7, 'Net 15 Days', 1, 36800.00, 'Active')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 8. Seed Inventory Items
    await client.query(`
      INSERT INTO inventory_items (id, name, category, sku, quantity_on_hand, unit_of_measure, reorder_level, unit_cost_cedi, location, supplier_id, supplier_name, status, last_restocked, description)
      VALUES
      ('INV-ITEM-001', 'A4 Ream Printing Paper (80gsm Superior)', 'Classroom Stationery', 'STA-A4-80G', 145, 'Reams', 40, 75.00, 'Main Central Store - Bay 3A', 'SUP-001', 'Accra Stationers & Academic Supplies Ltd', 'In Stock', '2026-11-12', 'Premium high-opacity paper for exams and report cards.'),
      ('INV-ITEM-002', 'Whiteboard Dry-Erase Markers (Assorted 12-Pack)', 'Classroom Stationery', 'STA-MRK-12PK', 28, 'Boxes', 15, 65.00, 'Main Central Store - Shelf 1B', 'SUP-001', 'Accra Stationers & Academic Supplies Ltd', 'In Stock', '2026-11-05', 'Low-odor dry erase markers for classrooms.'),
      ('INV-ITEM-003', 'Borosilicate Chemistry Beakers (Set of 6)', 'Science & Lab Equipment', 'LAB-BEK-SET6', 18, 'Sets', 10, 320.00, 'Chemistry Lab Prep Room - Cabinet C', 'SUP-003', 'Tema Scientific & Lab Supplies', 'In Stock', '2026-10-24', 'Heat-resistant borosilicate glassware for science practicals.')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 9. Seed Assets
    await client.query(`
      INSERT INTO inventory_assets (id, asset_tag, name, category, brand_model, serial_number, purchase_date, purchase_cost_cedi, current_value_cedi, location, custodian_name, condition, status, warranty_expiry)
      VALUES
      ('AST-SMIA-101', 'SMIA-IT-2026-001', 'Dell OptiPlex 7090 Core i7 Desktop Workstation', 'IT Hardware', 'Dell OptiPlex 7090', 'DL-8829-GH', '2024-09-15', 12500.00, 10200.00, 'Computer Lab A - Desk 01', 'Mr. Yaw Asare (Head of ICT)', 'Excellent', 'In Use', '2027-09-14'),
      ('AST-SMIA-102', 'SMIA-IT-2026-002', 'Epson EB-2250U 5000 Lumens Full HD Projector', 'Audio-Visual Equipment', 'Epson EB-2250U', 'EP-3901-AU', '2025-02-10', 8800.00, 7400.00, 'Main Assembly Hall - Ceiling Mount', 'Mr. Emmanuel Darko (AV Technician)', 'Good', 'In Use', '2027-02-09'),
      ('AST-SMIA-103', 'SMIA-SCI-2026-020', 'Olympus CX23 Binocular Compound Microscope', 'Science & Lab Equipment', 'Olympus CX23', 'OLY-6612-GH', '2024-05-18', 6400.00, 5200.00, 'Biology Lab 1 - Cabinet 2', 'Mrs. Evelyn Tetteh (Lab Technician)', 'Good', 'In Use', '2026-05-17')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 10. Seed Departments & Subjects
    await client.query(`
      INSERT INTO departments (id, school_id, name, code, head_of_department, email, phone, location, faculty_count)
      VALUES
      ('DEP-SCI', 'SCH-001', 'Pure & Applied Sciences', 'SCI', 'Dr. Kwame Nkrumah-Boateng', 'science@stmary-academy.edu.gh', '+233 24 555 1101', 'Science Complex West', 12),
      ('DEP-MAT', 'SCH-001', 'Mathematics & Computing', 'MAT', 'Mrs. Grace Annan', 'math@stmary-academy.edu.gh', '+233 24 555 1102', 'Block B - 2nd Floor', 8),
      ('DEP-HUM', 'SCH-001', 'Humanities & Social Sciences', 'HUM', 'Mr. Patrick Mensah', 'humanities@stmary-academy.edu.gh', '+233 24 555 1103', 'Arts Wing - Ground Floor', 10)
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO subjects (id, school_id, department_id, name, code, is_elective, credits, description)
      VALUES
      ('SUB-EMATH', 'SCH-001', 'DEP-MAT', 'Core Mathematics', 'MATH-C', false, 4, 'Standardized SHS WASSCE Core Mathematics syllabus'),
      ('SUB-ENG', 'SCH-001', 'DEP-HUM', 'English Language', 'ENG-C', false, 4, 'Comprehensive English grammar, comprehension and essay literature'),
      ('SUB-INT-SCI', 'SCH-001', 'DEP-SCI', 'Integrated Science', 'SCI-C', false, 4, 'Combined physics, chemistry, biology and agricultural science foundation'),
      ('SUB-PHY', 'SCH-001', 'DEP-SCI', 'Elective Physics', 'PHY-E', true, 3, 'Advanced Newtonian physics, electromagnetism, and modern mechanics'),
      ('SUB-CHEM', 'SCH-001', 'DEP-SCI', 'Elective Chemistry', 'CHEM-E', true, 3, 'Inorganic, physical, and organic laboratory chemistry'),
      ('SUB-BIO', 'SCH-001', 'DEP-SCI', 'Elective Biology', 'BIO-E', true, 3, 'Cellular biology, genetics, ecology, and human anatomy')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 11. Seed Rooms & Timetable
    await client.query(`
      INSERT INTO rooms (id, school_id, room_number, name, building, capacity, type)
      VALUES
      ('RM-101', 'SCH-001', 'Room 101', 'Grade 10 Science Homeroom', 'Main Block', 35, 'Standard Classroom'),
      ('RM-LAB-SCI', 'SCH-001', 'Lab 1', 'Advanced Chemistry Lab', 'Science Wing', 30, 'Laboratory'),
      ('RM-LAB-ICT', 'SCH-001', 'Lab ICT', 'Computing & Multimedia Lab', 'Library Complex', 40, 'Computer Lab')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO timetable_slots (id, school_id, class_id, subject_name, teacher_name, day_of_week, period_number, start_time, end_time, room)
      VALUES
      ('SLOT-001', 'SCH-001', 'CLS-10A', 'Core Mathematics', 'Mrs. Grace Annan', 'Monday', 1, '08:00', '08:50', 'Room 101'),
      ('SLOT-002', 'SCH-001', 'CLS-10A', 'Elective Physics', 'Mr. Isaac Osei', 'Monday', 2, '08:50', '09:40', 'Science Wing Lab 1'),
      ('SLOT-003', 'SCH-001', 'CLS-10A', 'English Language', 'Mr. Patrick Mensah', 'Tuesday', 1, '08:00', '08:50', 'Room 101')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 12. Seed Communication Announcements & Messages (Module 18)
    await client.query(`
      INSERT INTO school_announcements (id, school_id, title, content, target_audience, category, publish_date, is_pinned)
      VALUES
      ('ANN-2026-001', 'SCH-001', 'Mid-Term Examination Timetable & Revision Guidelines Published', 'The official academic timetable for the First Semester Mid-Term Examinations is now available.', 'All (Students, Parents, Teachers)', 'Academic', '2026-11-20', true),
      ('ANN-2026-002', 'SCH-001', 'Annual Inter-House Athletics & Sports Festival 2026', 'Inter-House Track and Field Competition scheduled for Friday, December 4th at El-Wak Stadium.', 'All (Students, Parents, Teachers)', 'Extracurricular', '2026-11-22', true)
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO communication_messages (id, school_id, sender_id, sender_name, sender_role, recipient_type, recipient_name, recipient_count, subject, body, priority, channels, status)
      VALUES
      ('MSG-2026-041', 'SCH-001', 'USR-TCH-002', 'Mrs. Grace Annan', 'Teacher', 'Class Group', 'Grade 10 Science (Grade 10-A)', 35, 'Calculus & Quadratic Functions Homework Clarification', 'Please note question 4b requires the quadratic formula.', 'Normal', '["In-App", "Email"]', 'Sent'),
      ('MSG-2026-042', 'SCH-001', 'USR-ADM-001', 'Vice Principal Academic Affairs', 'Administrator', 'Individual Parent', 'Nana Osei Prempeh', 1, 'Commendation: Outstanding Performance in Inter-School Debate', 'Abena Mansa Prempeh led the St. Mary debate delegation to victory.', 'High', '["In-App", "Email", "SMS"]', 'Delivered')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO sms_notifications (id, school_id, recipient_phone, recipient_name, message_text, character_count, sms_units, cost_cedi, gateway, status)
      VALUES
      ('SMS-2026-901', 'SCH-001', '+233 24 551 2290', 'Nana Osei Prempeh', 'ST. MARY ACADEMY: Abena Mansa arrived safely and checked in at 07:42 AM.', 72, 1, 0.08, 'MTN Ghana / Hubtel Gateway', 'Delivered'),
      ('SMS-2026-902', 'SCH-001', '+233 20 882 1100', 'Dr. Kwadwo Frimpong', 'ST. MARY BURSARY: Official Receipt #RCP-2026-8802. GH₵1,800.00 received via Visa card for Kofi Boateng.', 105, 1, 0.08, 'Telecel Ghana Gateway', 'Delivered')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO notification_templates (id, school_id, name, category, channel, subject, body, variables, is_active)
      VALUES
      ('TMP-001', 'SCH-001', 'Tuition Fee Due Reminder', 'Finance', 'SMS & Email', 'St. Mary Academy: Tuition Fee Due Reminder for {{student_name}}', 'Dear {{guardian_name}}, the Term {{term}} fee balance of {{amount_due}} for {{student_name}} is due on {{due_date}}.', '["{{guardian_name}}", "{{student_name}}", "{{term}}", "{{amount_due}}", "{{due_date}}"]', true),
      ('TMP-002', 'SCH-001', 'Student Absence Alert', 'Attendance', 'SMS', 'St. Mary Academy: Absence Notification', 'ST. MARY ALERT: {{student_name}} was marked absent today {{attendance_date}}.', '["{{student_name}}", "{{attendance_date}}"]', true)
      ON CONFLICT (id) DO NOTHING;
    `);

    // 13. Seed Reports and Analytics (Module 19)
    await client.query(`
      INSERT INTO saved_custom_reports (id, school_id, name, dataset, filters, format, frequency, created_by)
      VALUES
      ('RPT-CUST-001', 'SCH-001', 'Term 1 Boarding Student Outstanding Fees Ledger', 'Finance & Fees', 'Status = Unpaid, Boarding = True', 'Excel (.xlsx) & PDF', 'Weekly Automated Schedule', 'Mr. Kwadwo Agyeman (Bursar)'),
      ('RPT-CUST-002', 'SCH-001', 'SHS Science Department Practical Exam Performance', 'Academic Examination Results', 'Department = Pure & Applied Sciences, Grade >= 10', 'CSV & Printable PDF', 'End of Term', 'Dr. Kwame Nkrumah-Boateng')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO export_jobs (id, school_id, title, format, record_count, file_size, user_name, status)
      VALUES
      ('JOB-2026-901', 'SCH-001', 'Master Student Register 2026/2027', 'CSV', 865, '480 KB', 'Admin (Principal)', 'Completed'),
      ('JOB-2026-902', 'SCH-001', 'Term 1 Financial Revenue & Cash Flow Statement', 'Excel (.xlsx)', 632, '320 KB', 'Bursary Accounts', 'Completed')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO analytics_snapshots (id, school_id, academic_year, term, metric_type, snapshot_data)
      VALUES
      ('SNAP-2026-001', 'SCH-001', '2026/2027', 'Term 1', 'Enrollment Summary', '{"totalEnrolled": 865, "capacity": 1000, "utilizationRate": "86.5%", "male": 442, "female": 423}'),
      ('SNAP-2026-002', 'SCH-001', '2026/2027', 'Term 1', 'Fee Revenue Summary', '{"billedCedi": 1420000.0, "collectedCedi": 1185500.0, "collectionRate": "83.5%", "outstandingCedi": 234500.0}')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 14. Seed System Settings, Security and Audit (Module 20)
    await client.query(`
      INSERT INTO school_system_settings (id, school_id, school_name, short_code, motto, established_year, official_email, primary_phone, digital_address, postal_address, current_academic_year, current_term, currency, currency_symbol, grading_scale)
      VALUES
      ('SET-001', 'SCH-001', 'Achimota Senior High & Academy', 'ACH-ACC', 'Educating Future Leaders with Excellence & Integrity', 1927, 'admin@achimota.edu.gh', '+233 24 412 3456', 'GA-142-8921', 'P.O. Box AH 11, Achimota - Accra, Greater Accra Region, Ghana', '2026/2027', 'Term 1', 'GH₵ (Ghanaian Cedi)', 'GH₵', 'WAEC / WASSCE Standards (A1 - F9)')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO role_permissions_matrix (id, name, description, user_count, badge_color, is_system, permissions)
      VALUES
      ('role-1', 'Platform Administrator', 'Master superuser with unrestricted access across all school databases.', 2, 'purple', true, '{"academics":{"view":true,"create":true,"edit":true,"delete":true,"export":true},"finance":{"view":true,"create":true,"edit":true,"delete":true,"export":true},"settings":{"view":true,"create":true,"edit":true,"delete":true,"export":true}}'),
      ('role-2', 'School Administrator', 'Head of institution managing daily school operations, faculty and admissions.', 4, 'blue', true, '{"academics":{"view":true,"create":true,"edit":true,"delete":true,"export":true},"finance":{"view":true,"create":true,"edit":true,"delete":false,"export":true},"settings":{"view":true,"create":false,"edit":true,"delete":false,"export":true}}'),
      ('role-3', 'Bursar / Accountant', 'Financial officer managing student tuition billing, MoMo reconciliation and payroll.', 3, 'emerald', true, '{"academics":{"view":true,"create":false,"edit":false,"delete":false,"export":false},"finance":{"view":true,"create":true,"edit":true,"delete":true,"export":true},"settings":{"view":false,"create":false,"edit":false,"delete":false,"export":false}}')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO security_policies (id, two_factor_auth, session_timeout_minutes, password_min_length, require_special_char, password_expiry_days, max_failed_logins, lockout_duration_minutes)
      VALUES
      ('SEC-POL-001', 'Admins & Faculty', 30, 8, true, 90, 5, 15)
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO security_login_history (id, user_name, email, role, ip_address, device, location, status, two_factor_verified, anomaly, notes)
      VALUES
      ('LOG-901', 'Kwame Mensah', 'kwame.mensah@achimota.edu.gh', 'School Administrator', '197.251.132.45', 'MacBook Pro / Chrome 124', 'Accra, Greater Accra', 'Success', true, false, NULL),
      ('LOG-902', 'Akua Osei', 'akua.osei@achimota.edu.gh', 'Bursar / Accountant', '102.176.65.12', 'Windows 11 / Edge 122', 'Tema, Greater Accra', 'Success', true, false, NULL),
      ('LOG-903', 'Unknown Attacker', 'admin_root@school.gh', 'Unknown', '45.133.1.89', 'Linux / Python Requests', 'Bucharest, Romania', 'Blocked', false, true, 'Firewall auto-blocked automated brute-force attack.')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO system_audit_trail (id, user_name, user_role, module, action, target, ip_address, details, severity)
      VALUES
      ('AUD-8801', 'Kwame Mensah', 'School Administrator', 'System Settings', 'UPDATE_CONFIG', 'School Calendar 2026/2027 Term 1', '197.251.132.45', 'Adjusted Term 1 closing date for WASSCE practical examinations.', 'Medium'),
      ('AUD-8802', 'Akua Osei', 'Bursar / Accountant', 'School Fees and Finance', 'GENERATE_BILLING', 'Form 3 Science Term 1 Invoices', '102.176.65.12', 'Dispatched batch invoices totaling GH₵ 142,500.00 across 95 enrolled students.', 'High'),
      ('AUD-8803', 'System Automation', 'Cron Worker', 'Backups', 'AUTOMATED_BACKUP', 'PostgreSQL Database Dump #BK-20261126-0200', '127.0.0.1 (Localhost)', 'Automated snapshot completed in 14.2s. SHA-256 verified. Uploaded to Wasabi Cloud.', 'Low')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO system_api_integrations (id, category, provider, credentials, status)
      VALUES
      ('INT-001', 'email', 'SendGrid (Twilio)', '{"senderEmail":"notifications@achimota.edu.gh","host":"smtp.sendgrid.net","port":587}', 'Connected'),
      ('INT-002', 'sms', 'Hubtel Ghana SMS Gateway', '{"senderId":"ACHIMOTA","balanceCedi":845.50,"costPerSmsCedi":0.08}', 'Connected'),
      ('INT-003', 'payment', 'Paystack Ghana & Mobile Money Aggregator', '{"liveMode":true,"supportedChannels":["MTN Mobile Money","Telecel Cash","Visa/Mastercard"]}', 'Active')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO system_import_export_jobs (id, type, target, file_name, record_count, successful_count, failed_count, initiated_by, status, error_log)
      VALUES
      ('JOB-201', 'Import', 'Student Enrollment Register', '2026_Form1_Freshers_Enrollment.csv', 320, 318, 2, 'Ebenezer Quaye (Registrar)', 'Completed', 'Row 45: Missing Ghana Card; Row 112: Invalid Date of Birth.'),
      ('JOB-202', 'Export', 'Term 1 School Fees Arrears Report', 'Fee_Arrears_Audit_2026_Term1.xlsx', 148, 148, 0, 'Akua Osei (Bursar)', 'Completed', NULL)
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO system_backup_snapshots (id, filename, size_mb, storage, checksum, status)
      VALUES
      ('BK-20261126-0200', 'schoolerp_prod_20261126_020014.dump', 48.60, 'Local + Cloud S3', 'sha256:8f2a4e9b7c182a', 'Verified'),
      ('BK-20261125-0200', 'schoolerp_prod_20261125_020011.dump', 48.10, 'Local + Cloud S3', 'sha256:7b1e4a3c2d914c', 'Verified')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO system_data_retention_rules (id, entity, retention_period, action, legal_basis, status)
      VALUES
      ('RET-1', 'Student Academic Records & Official Transcripts', 'Permanent (Archived)', 'Archival in cold storage', 'Ghana Education Service & WAEC Compliance', 'Active'),
      ('RET-2', 'Fee Billing & Financial Invoices (GH₵)', '10 Years Post-Payment', 'Encrypted Long-term Storage', 'Ghana Revenue Authority (GRA) Tax Act', 'Active'),
      ('RET-3', 'System Audit Trails & Security Login History', '3 Years', 'Automated Log Compaction & S3 Archive', 'Ghana Data Protection Act, 2012 (Act 843)', 'Active')
      ON CONFLICT (id) DO NOTHING;
    `);

    await client.query("COMMIT");
    console.log("✅ PostgreSQL Database seeded with real school, student, admission, inventory, academic, timetable, communication, reports, and settings data!");
    return { success: true };
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Seeding error:", err.message);
    return { success: false, error: err.message };
  } finally {
    client.release();
  }
}

if (process.argv[1] === (await import("url")).fileURLToPath(import.meta.url)) {
  seedDatabase().then(() => process.exit(0)).catch(() => process.exit(1));
}
