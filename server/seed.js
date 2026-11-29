import pool from "./db.js";

export async function seedDatabase() {
  console.log("🌱 Seeding multi-tenant school, student, admission, finance, and inventory records into PostgreSQL...");
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Seed All Registered Tenant Schools
    await client.query(`
      INSERT INTO schools (id, name, code, type, currency, address, phone, email)
      VALUES 
      ('SCH-001', 'St. Mary International Academy', 'SMIA', 'Senior High School', 'GH₵', 'Airport Residential Area, Accra, Ghana', '+233 30 277 8899', 'admin@stmary-academy.edu.gh'),
      ('SCH-002', 'Oakridge High School', 'OHS', 'High School & Secondary', 'GH₵', 'Bay Street & Yorkville, Toronto, Canada', '+1 (416) 555-0199', 'admin@oakridge.edu'),
      ('SCH-003', 'Greenwood Preparatory', 'GWP', 'Preparatory & High School', 'GH₵', 'Barton Springs Road, Austin, TX, USA', '+1 (512) 555-8321', 'admin@greenwood.edu'),
      ('SCH-004', 'Horizon Collegiate Institute', 'HCI', 'Collegiate Institute', 'GH₵', 'Collins Street, Melbourne, Australia', '+61 3 9840 2200', 'admin@horizon.edu'),
      ('SCH-005', 'Beacon Hill Grammar School', 'BHGS', 'Grammar School', 'GH₵', 'Beacon Street, Boston, MA, USA', '+1 (617) 555-4920', 'admin@beaconhill.edu'),
      ('SCH-006', 'St. Jude Technical College', 'SJTC', 'Technical & Vocational College', 'GH₵', 'Grafton Street, Dublin, Ireland', '+353 1 496 0888', 'admin@stjude.ie')
      ON CONFLICT (id) DO UPDATE SET 
        name = EXCLUDED.name,
        code = EXCLUDED.code,
        currency = EXCLUDED.currency;
    `);

    // 2. Seed Classes for Multiple Schools
    await client.query(`
      INSERT INTO classes (id, school_id, name, grade_level, stream, academic_year, room)
      VALUES 
      -- St. Mary (SCH-001)
      ('CLS-10A', 'SCH-001', 'Grade 10-A', 'Grade 10', 'General Science', '2026/2027', 'Science Wing Room 101'),
      ('CLS-10B', 'SCH-001', 'Grade 10-B', 'Grade 10', 'Business & Accounting', '2026/2027', 'Main Block Room 204'),
      ('CLS-11A', 'SCH-001', 'Grade 11-A', 'Grade 11', 'General Science', '2026/2027', 'Science Lab 2'),
      ('CLS-12A', 'SCH-001', 'Grade 12-A', 'Grade 12', 'General Science', '2026/2027', 'Senior Lab 3'),
      -- Oakridge (SCH-002)
      ('CLS-OHS-10A', 'SCH-002', 'Grade 10 Advanced AP', 'Grade 10', 'AP Science & Math', '2026/2027', 'Yorkville Hall 301'),
      ('CLS-OHS-11A', 'SCH-002', 'Grade 11 Capstone', 'Grade 11', 'International Baccalaureate', '2026/2027', 'Bay Tower 402'),
      -- Greenwood (SCH-003)
      ('CLS-GWP-09A', 'SCH-003', 'Freshman STEM-A', 'Grade 9', 'Engineering & Robotics', '2026/2027', 'Barton Science Wing 12'),
      ('CLS-GWP-10A', 'SCH-003', 'Sophomore Arts & STEM', 'Grade 10', 'Liberal Arts & Coding', '2026/2027', 'Austin Hall 08')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 3. Seed Students for Multiple Schools
    await client.query(`
      INSERT INTO students (id, school_id, full_name, gender, dob, nationality, class_id, grade_level, stream, roll_number, residential_address, boarding_status, gpa, status)
      VALUES 
      -- St. Mary (SCH-001)
      ('STU-SMIA-042', 'SCH-001', 'Abena Mansa Prempeh', 'Female', '2010-03-15', 'Ghanaian', 'CLS-10A', 'Grade 10', 'General Science', '10A-18', 'Plot 14, Airport Residential Area, Accra', 'Boarding Student', 3.92, 'Active'),
      ('STU-SMIA-043', 'SCH-001', 'Kofi Boateng Frimpong', 'Male', '2009-11-20', 'Ghanaian', 'CLS-11A', 'Grade 11', 'General Science', '11A-04', '22 East Legon Hills, Accra', 'Day Student', 3.88, 'Active'),
      ('STU-SMIA-044', 'SCH-001', 'Miriam Sutherland', 'Female', '2010-07-08', 'Ghanaian', 'CLS-10A', 'Grade 10', 'General Arts', '10A-22', 'Cantonments Crescent, Accra', 'Boarding Student', 3.75, 'Active'),
      -- Oakridge (SCH-002)
      ('STU-OHS-001', 'SCH-002', 'Chloe Tremblay', 'Female', '2010-05-12', 'Canadian', 'CLS-OHS-10A', 'Grade 10', 'AP Science & Math', '10-01', '45 Bloor St W, Toronto, ON', 'Day Student', 3.95, 'Active'),
      ('STU-OHS-002', 'SCH-002', 'Alexander Roy', 'Male', '2009-08-25', 'Canadian', 'CLS-OHS-11A', 'Grade 11', 'International Baccalaureate', '11-04', '120 Queen St E, Toronto, ON', 'Day Student', 3.82, 'Active'),
      ('STU-OHS-003', 'SCH-002', 'Maya Patel', 'Female', '2010-01-30', 'Canadian', 'CLS-OHS-10A', 'Grade 10', 'AP Science & Math', '10-09', '78 Bayview Ave, Toronto, ON', 'Day Student', 3.89, 'Active'),
      -- Greenwood (SCH-003)
      ('STU-GWP-001', 'SCH-003', 'Ethan Walker', 'Male', '2011-04-18', 'American', 'CLS-GWP-09A', 'Grade 9', 'Engineering & Robotics', '09-03', '800 Congress Ave, Austin, TX', 'Day Student', 3.90, 'Active'),
      ('STU-GWP-002', 'SCH-003', 'Sofia Ramirez', 'Female', '2010-10-02', 'American', 'CLS-GWP-10A', 'Grade 10', 'Liberal Arts & Coding', '10-07', '1402 S Congress Ave, Austin, TX', 'Day Student', 3.85, 'Active')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 4. Seed Guardians
    await client.query(`
      INSERT INTO guardians (id, student_id, full_name, relationship, phone, email, residential_address, occupation)
      VALUES 
      ('GRD-001', 'STU-SMIA-042', 'Nana Osei Prempeh', 'Father', '+233 24 551 2290', 'nana.prempeh@ghcorp.com', 'Plot 14, Airport Residential, Accra', 'Chartered Accountant'),
      ('GRD-002', 'STU-SMIA-043', 'Dr. Kwadwo Frimpong', 'Father', '+233 20 882 1100', 'dr.kfrimpong@korlebu.org', '22 East Legon Hills, Accra', 'Chief Surgeon'),
      ('GRD-OHS-001', 'STU-OHS-001', 'Marc Tremblay', 'Father', '+1 (416) 555-7890', 'mtremblay@torontolaw.ca', '45 Bloor St W, Toronto', 'Senior Partner Attorney'),
      ('GRD-GWP-001', 'STU-GWP-001', 'Jessica Walker', 'Mother', '+1 (512) 555-4321', 'jess.walker@austintech.io', '800 Congress Ave, Austin', 'Software VP')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 5. Seed Admissions Applicants for Multiple Schools
    await client.query(`
      INSERT INTO admissions_applicants (
        id, school_id, full_name, first_name, last_name, gender, dob, target_grade, stream, 
        boarding_status, previous_school, entry_exam_score, bece_aggregate, guardian_name, 
        guardian_phone, guardian_email, address, application_fee_paid, application_fee_amount, 
        fee_receipt, status, review_scores, admission_decision, enrollment
      )
      VALUES 
      -- St. Mary (SCH-001)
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
      -- Oakridge (SCH-002)
      (
        'APP-OHS-201', 'SCH-002', 'Liam Bouchard', 'Liam', 'Bouchard', 'Male', '2010-04-14',
        'Grade 10', 'AP Science & Math', 'Day Student', 'Rosedale Junior Academy, Toronto', 92, 5,
        'Helene Bouchard', '+1 (416) 555-3211', 'helene.b@bouchard.ca', '180 Avenue Rd, Toronto',
        true, 'GH₵250.00', 'RCP-OHS-4401', 'Accepted',
        '{"academicScore": 38, "entranceExam": 36, "interviewScore": 19, "compositeRating": 93, "reviewer": "Dr. Jonathan Hayes"}'::jsonb,
        '{"decision": "Accepted", "date": "2026-11-10", "assignedClass": "Grade 10 Advanced AP", "house": "Maple House", "tuitionDeposit": "GH₵2,800.00"}'::jsonb,
        '{"status": "Enrolled", "generatedStudentId": "STU-OHS-004", "rollNumber": "10-15", "tuitionDepositPaid": true}'::jsonb
      ),
      (
        'APP-OHS-202', 'SCH-002', 'Seraphina Lin', 'Seraphina', 'Lin', 'Female', '2010-09-19',
        'Grade 10', 'International Baccalaureate', 'Day Student', 'Toronto French School', 89, 7,
        'Dr. Wei Lin', '+1 (416) 555-9088', 'wei.lin@uhn.ca', '92 Forest Hill Rd, Toronto',
        true, 'GH₵250.00', 'RCP-OHS-4402', 'Pending Review',
        null, null, null
      ),
      -- Greenwood (SCH-003)
      (
        'APP-GWP-301', 'SCH-003', 'Jackson Miller', 'Jackson', 'Miller', 'Male', '2011-02-11',
        'Grade 9', 'Engineering & Robotics', 'Day Student', 'Austin Ridge Academy', 91, 6,
        'Bradley Miller', '+1 (512) 555-7722', 'bmiller@austineng.com', '505 Barton Springs Rd, Austin',
        true, 'GH₵250.00', 'RCP-GWP-5501', 'Accepted',
        '{"academicScore": 37, "entranceExam": 38, "interviewScore": 18, "compositeRating": 93, "reviewer": "Harrison Sterling, M.Ed."}'::jsonb,
        '{"decision": "Accepted", "date": "2026-11-16", "assignedClass": "Freshman STEM-A", "house": "Cedar House", "tuitionDeposit": "GH₵2,400.00"}'::jsonb,
        '{"status": "Enrolled", "generatedStudentId": "STU-GWP-003", "rollNumber": "09-12", "tuitionDepositPaid": true}'::jsonb
      )
      ON CONFLICT (id) DO NOTHING;
    `);

    // 6. Seed Fee Invoices & Payments (GH₵) for Multiple Schools
    await client.query(`
      INSERT INTO fee_invoices (id, school_id, student_id, title, amount, currency, due_date, status, academic_term)
      VALUES 
      -- St. Mary (SCH-001)
      ('INV-2026-001', 'SCH-001', 'STU-SMIA-042', 'Term 1 Tuition & Boarding Fees', 2500.00, 'GH₵', '2026-11-30', 'Paid', 'Term 1 2026/2027'),
      ('INV-2026-002', 'SCH-001', 'STU-SMIA-043', 'Term 1 Day Scholar Tuition', 1800.00, 'GH₵', '2026-11-30', 'Paid', 'Term 1 2026/2027'),
      -- Oakridge (SCH-002)
      ('INV-OHS-001', 'SCH-002', 'STU-OHS-001', 'Term 1 AP Tuition & Technology Levy', 3200.00, 'GH₵', '2026-11-30', 'Paid', 'Term 1 2026/2027'),
      ('INV-OHS-002', 'SCH-002', 'STU-OHS-002', 'Term 1 IB Diploma Tuition & Lab Fees', 3600.00, 'GH₵', '2026-12-15', 'Pending', 'Term 1 2026/2027'),
      -- Greenwood (SCH-003)
      ('INV-GWP-001', 'SCH-003', 'STU-GWP-001', 'Fall Semester STEM & Robotics Kit Levy', 2800.00, 'GH₵', '2026-11-30', 'Paid', 'Term 1 2026/2027')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO fee_payments (id, school_id, invoice_id, student_id, amount_paid, currency, payment_method, transaction_reference)
      VALUES 
      ('RCP-2026-8801', 'SCH-001', 'INV-2026-001', 'STU-SMIA-042', 2500.00, 'GH₵', 'MTN Mobile Money', 'MM-GH-890123-22'),
      ('RCP-2026-8802', 'SCH-001', 'INV-2026-002', 'STU-SMIA-043', 1800.00, 'GH₵', 'Bank Visa Card', 'VIS-ACC-771920-01'),
      ('RCP-OHS-8801', 'SCH-002', 'INV-OHS-001', 'STU-OHS-001', 3200.00, 'GH₵', 'RBC Royal Bank Transfer', 'RBC-TRN-90182-CA'),
      ('RCP-GWP-8801', 'SCH-003', 'INV-GWP-001', 'STU-GWP-001', 2800.00, 'GH₵', 'Stripe Online Checkout', 'STR-ACH-441829-US')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 7. Seed Attendance for Multiple Schools
    await client.query(`
      INSERT INTO attendance_records (school_id, student_id, attendance_date, status, check_in_time, marked_by, remarks)
      VALUES 
      ('SCH-001', 'STU-SMIA-042', '2026-11-26', 'Present', '07:42:00', 'Mrs. Gertrude Addo', 'Prompt arrival'),
      ('SCH-001', 'STU-SMIA-043', '2026-11-26', 'Present', '07:48:00', 'Mrs. Gertrude Addo', 'Morning roll call'),
      ('SCH-002', 'STU-OHS-001', '2026-11-26', 'Present', '08:10:00', 'Dr. Jonathan Hayes', 'AP Physics cohort present'),
      ('SCH-002', 'STU-OHS-002', '2026-11-26', 'Late', '08:35:00', 'Dr. Jonathan Hayes', 'Transit delay on subway Line 1'),
      ('SCH-003', 'STU-GWP-001', '2026-11-26', 'Present', '07:55:00', 'Harrison Sterling', 'Robotics lab homeroom')
      ON CONFLICT (student_id, attendance_date) DO NOTHING;
    `);

    // 8. Seed Examination Results for Multiple Schools
    await client.query(`
      INSERT INTO examination_results (school_id, student_id, subject, exam_term, class_score, exam_score, letter_grade, gpa_points, teacher_remarks, status)
      VALUES 
      ('SCH-001', 'STU-SMIA-042', 'Core Mathematics', 'Term 1 2026/2027', 38.00, 58.00, 'A1', 4.0, 'Exceptional mastery in calculus and geometry.', 'Published'),
      ('SCH-001', 'STU-SMIA-042', 'Integrated Science', 'Term 1 2026/2027', 37.00, 55.00, 'A1', 4.0, 'Outstanding analytical ability.', 'Published'),
      ('SCH-002', 'STU-OHS-001', 'AP Calculus BC', 'Term 1 2026/2027', 40.00, 56.00, 'A1', 4.0, 'Top percentile in AP differential equations.', 'Published'),
      ('SCH-003', 'STU-GWP-001', 'Robotics Engineering 101', 'Term 1 2026/2027', 39.00, 57.00, 'A1', 4.0, 'Designed autonomous sensor steering rig.', 'Published')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 9. Seed Suppliers Scoped by School
    await client.query(`
      INSERT INTO suppliers (id, school_id, name, category, contact_person, phone, email, address, rating, payment_terms, active_contracts, total_spend_cedi, status)
      VALUES
      ('SUP-001', 'SCH-001', 'Accra Stationers & Academic Supplies Ltd', 'Classroom Stationery', 'Kwame Mensah', '+233 24 411 9901', 'orders@accrastationers.com.gh', 'Plot 12, Graphic Road, South Industrial Area, Accra', 4.8, 'Net 30 Days', 3, 48250.00, 'Active'),
      ('SUP-002', 'SCH-001', 'Omega Computer Systems Ghana Ltd', 'IT & Computer Equipment', 'Emmanuel Addo', '+233 30 222 4588', 'corporate@omegagh.com', 'Liberia Road, North Ridge, Accra', 4.9, '50% Advance, Net 30', 2, 142000.00, 'Active'),
      ('SUP-OHS-01', 'SCH-002', 'Toronto Educational Supplies & Media', 'Educational Media', 'Sarah Jenkins', '+1 (416) 555-8910', 'sales@torontoedusupply.ca', '400 University Ave, Toronto', 4.9, 'Net 30 Days', 4, 85000.00, 'Active'),
      ('SUP-GWP-01', 'SCH-003', 'Austin STEM Hardware & Robotics Depot', 'STEM Lab Kits', 'Marcus Brody', '+1 (512) 555-3344', 'sales@austinstem.com', '2100 S Lamar Blvd, Austin, TX', 4.7, 'Net 15 Days', 2, 52000.00, 'Active')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 10. Seed Inventory Items Scoped by School
    await client.query(`
      INSERT INTO inventory_items (id, school_id, name, category, sku, quantity_on_hand, unit_of_measure, reorder_level, unit_cost_cedi, location, supplier_id, supplier_name, status, last_restocked, description)
      VALUES
      ('INV-ITEM-001', 'SCH-001', 'A4 Ream Printing Paper (80gsm Superior)', 'Classroom Stationery', 'STA-A4-80G', 145, 'Reams', 40, 75.00, 'Main Central Store - Bay 3A', 'SUP-001', 'Accra Stationers & Academic Supplies Ltd', 'In Stock', '2026-11-12', 'Premium high-opacity paper for exams.'),
      ('INV-ITEM-002', 'SCH-001', 'Whiteboard Dry-Erase Markers (12-Pack)', 'Classroom Stationery', 'STA-MRK-12PK', 28, 'Boxes', 15, 65.00, 'Main Central Store - Shelf 1B', 'SUP-001', 'Accra Stationers & Academic Supplies Ltd', 'In Stock', '2026-11-05', 'Low-odor markers for classrooms.'),
      ('INV-OHS-001', 'SCH-002', 'Apple iPad Air 10.9-inch 256GB (AP Labs)', 'Tablets & Mobile Devices', 'OHS-IPAD-AIR-26', 45, 'Units', 10, 8500.00, 'Yorkville Tech Lab 2', 'SUP-OHS-01', 'Toronto Educational Supplies & Media', 'In Stock', '2026-11-15', '1:1 Student digital textbook tablets.'),
      ('INV-GWP-001', 'SCH-003', 'Arduino Mega 2560 Robotics Sensor Kits', 'Robotics Hardware', 'GWP-ARD-KIT-01', 30, 'Kits', 8, 1200.00, 'Barton Robotics Lab Cabinet 4', 'SUP-GWP-01', 'Austin STEM Hardware & Robotics Depot', 'In Stock', '2026-11-01', 'Microcontroller kits for freshman engineering.')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 11. Seed Assets Scoped by School
    await client.query(`
      INSERT INTO inventory_assets (id, school_id, asset_tag, name, category, brand_model, serial_number, purchase_date, purchase_cost_cedi, current_value_cedi, location, custodian_name, condition, status, warranty_expiry)
      VALUES
      ('AST-SMIA-101', 'SCH-001', 'SMIA-IT-2026-001', 'Dell OptiPlex 7090 Core i7 Desktop Workstation', 'IT Hardware', 'Dell OptiPlex 7090', 'DL-8829-GH', '2024-09-15', 12500.00, 10200.00, 'Computer Lab A - Desk 01', 'Mr. Yaw Asare', 'Excellent', 'In Use', '2027-09-14'),
      ('AST-OHS-101', 'SCH-002', 'OHS-AV-2026-001', 'Sony Bravia 85-inch 4K Interactive Touch Display', 'Audio-Visual', 'Sony Bravia 85 Pro', 'SNY-9921-CA', '2025-01-10', 24000.00, 21500.00, 'Bay Street Lecture Hall 1', 'Dr. Jonathan Hayes', 'Excellent', 'In Use', '2028-01-09'),
      ('AST-GWP-101', 'SCH-003', 'GWP-FAB-2026-001', 'Prusa Research MK4 3D Rapid Prototyping Printer', 'Fabrication Hardware', 'Prusa MK4', 'PRU-4412-TX', '2025-03-20', 14500.00, 13000.00, 'Barton Innovation MakerSpace', 'Harrison Sterling', 'Excellent', 'In Use', '2027-03-19')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 12. Seed Departments Scoped by School
    await client.query(`
      INSERT INTO departments (id, school_id, name, code, head_of_department, email, phone, location, faculty_count)
      VALUES
      ('DEP-SCI', 'SCH-001', 'Pure & Applied Sciences', 'SCI', 'Dr. Kwame Nkrumah-Boateng', 'science@stmary-academy.edu.gh', '+233 24 555 1101', 'Science Complex West', 12),
      ('DEP-MAT', 'SCH-001', 'Mathematics & Computing', 'MAT', 'Mrs. Grace Annan', 'math@stmary-academy.edu.gh', '+233 24 555 1102', 'Block B - 2nd Floor', 8),
      ('DEP-OHS-AP', 'SCH-002', 'Advanced Placement Academics', 'AP', 'Dr. Jonathan Hayes', 'ap@oakridge.edu', '+1 (416) 555-0199', 'Bay Academic Wing', 15),
      ('DEP-GWP-STM', 'SCH-003', 'STEM & Innovation Center', 'STEM', 'Harrison Sterling', 'stem@greenwood.edu', '+1 (512) 555-8321', 'Barton Maker Center', 10)
      ON CONFLICT (id) DO NOTHING;
    `);

    // 13. Seed Announcements Scoped by School
    await client.query(`
      INSERT INTO school_announcements (id, school_id, title, content, target_audience, category, publish_date, is_pinned)
      VALUES
      ('ANN-2026-001', 'SCH-001', 'Mid-Term Examination Timetable & Revision Guidelines Published', 'The official academic timetable for First Semester Mid-Term Examinations is now available.', 'All (Students, Parents, Teachers)', 'Academic', '2026-11-20', true),
      ('ANN-OHS-001', 'SCH-002', 'Ontario Curriculum AP Capstone Winter Symposium', 'Annual presentation of student AP research theses at Yorkville Campus Auditorium.', 'All (Students, Parents, Teachers)', 'Academic', '2026-11-22', true),
      ('ANN-GWP-001', 'SCH-003', 'Austin Regional STEM & Drone League Invitational', 'Greenwood Robotics team hosts 14 regional schools on Saturday at the Barton Pavilion.', 'All (Students, Parents, Teachers)', 'Extracurricular', '2026-11-25', true)
      ON CONFLICT (id) DO NOTHING;
    `);

    // 14. Seed System Settings for Multiple Schools
    await client.query(`
      INSERT INTO school_system_settings (id, school_id, school_name, short_code, motto, established_year, official_email, primary_phone, digital_address, postal_address, current_academic_year, current_term, currency, currency_symbol, grading_scale)
      VALUES
      ('SET-001', 'SCH-001', 'St. Mary International Academy', 'SMIA', 'Virtus et Scientia - Excellence in Leadership & Faith', 1932, 'admin@stmarys.edu', '+44 20 7946 0912', 'GA-142-8921', 'Airport Residential Area, Accra & Kensington London', '2026/2027', 'Term 1', 'GH₵ (Ghanaian Cedi)', 'GH₵', 'WAEC / WASSCE Standards (A1 - F9)'),
      ('SET-002', 'SCH-002', 'Oakridge High School', 'OHS', 'Per Aspera Ad Astra - Academic Rigor & Innovation', 1968, 'admin@oakridge.edu', '+1 (416) 555-0199', 'ON-M4W-1A1', 'Bay Street & Yorkville, Toronto, Ontario, Canada', '2026/2027', 'Term 1', 'GH₵ (Ghanaian Cedi)', 'GH₵', 'Ontario Secondary School Diploma (OSSD) / AP Standards'),
      ('SET-003', 'SCH-003', 'Greenwood Preparatory', 'GWP', 'Inquire, Innovate, Inspire', 1985, 'admin@greenwood.edu', '+1 (512) 555-8321', 'TX-78704-11', 'Barton Springs Road, Austin, Texas, USA', '2026/2027', 'Term 1', 'GH₵ (Ghanaian Cedi)', 'GH₵', 'SACS STEM & Honors Standards')
      ON CONFLICT (id) DO UPDATE SET
        school_name = EXCLUDED.school_name,
        short_code = EXCLUDED.short_code,
        motto = EXCLUDED.motto;
    `);

    await client.query("COMMIT");
    console.log("✅ PostgreSQL Database successfully seeded with isolated multi-tenant records across St. Mary, Oakridge, and Greenwood!");
    return { success: true };
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Seeding error:", err.message);
    return { success: false, error: err.message };
  } finally {
    client.release();
  }
}

if (process.argv[1] && process.argv[1].endsWith("seed.js")) {
  seedDatabase().then(() => process.exit(0)).catch(() => process.exit(1));
}
