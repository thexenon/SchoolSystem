-- PostgreSQL Database Schema for SchoolSystem ERP
-- Supports Multi-School Administration, All 14 Core Portals & Ghanaian Cedi (GH₵)

-- 1. Schools (Multi-School Platform Tenants)
CREATE TABLE IF NOT EXISTS schools (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(50) DEFAULT 'Secondary School',
    currency VARCHAR(10) DEFAULT 'GH₵',
    address TEXT,
    phone VARCHAR(50),
    email VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Users (Authentication & Role Based Access)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE SET NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- 'platform_admin', 'school_admin', 'teacher', 'student', 'parent'
    full_name VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Academic Classes & Divisions
CREATE TABLE IF NOT EXISTS classes (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- e.g. "Grade 10-A"
    grade_level VARCHAR(50) NOT NULL,
    stream VARCHAR(100), -- 'General Science', 'Business', 'General Arts'
    academic_year VARCHAR(50) DEFAULT '2026/2027',
    room VARCHAR(50),
    capacity INT DEFAULT 35
);

-- 4. Teachers & Academic Faculty
CREATE TABLE IF NOT EXISTS teachers (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    full_name VARCHAR(255) NOT NULL,
    title VARCHAR(100),
    department VARCHAR(150),
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(50),
    campus VARCHAR(100) DEFAULT 'Kensington Central Campus',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Students Register
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(50) PRIMARY KEY, -- e.g. 'STU-SMIA-042'
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    full_name VARCHAR(255) NOT NULL,
    gender VARCHAR(20),
    dob DATE,
    nationality VARCHAR(100) DEFAULT 'Ghanaian',
    national_id VARCHAR(100),
    class_id VARCHAR(50) REFERENCES classes(id) ON DELETE SET NULL,
    grade_level VARCHAR(50),
    stream VARCHAR(100),
    roll_number VARCHAR(50),
    residential_address TEXT,
    boarding_status VARCHAR(50) DEFAULT 'Day Student',
    gpa NUMERIC(4,2) DEFAULT 3.85,
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Guardians & Parents
CREATE TABLE IF NOT EXISTS guardians (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) REFERENCES students(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    relationship VARCHAR(50) DEFAULT 'Parent',
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(150),
    residential_address TEXT,
    occupation VARCHAR(150),
    is_primary BOOLEAN DEFAULT true
);

-- 7. Admissions & Prospective Candidates (Module: Admission and Enrollment)
CREATE TABLE IF NOT EXISTS admissions_applicants (
    id VARCHAR(50) PRIMARY KEY, -- 'APP-2026-101'
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    gender VARCHAR(20),
    dob DATE,
    nationality VARCHAR(100) DEFAULT 'Ghanaian',
    national_id VARCHAR(100),
    target_grade VARCHAR(50) NOT NULL,
    stream VARCHAR(100) NOT NULL,
    academic_year VARCHAR(50) DEFAULT '2026/2027',
    boarding_status VARCHAR(50) DEFAULT 'Boarding Student',
    previous_school VARCHAR(255),
    entry_exam_score NUMERIC(5,2),
    bece_aggregate INT,
    guardian_name VARCHAR(255) NOT NULL,
    guardian_relation VARCHAR(50),
    guardian_phone VARCHAR(50) NOT NULL,
    guardian_email VARCHAR(150),
    address TEXT,
    application_fee_paid BOOLEAN DEFAULT true,
    application_fee_amount VARCHAR(50) DEFAULT 'GH₵250.00',
    fee_receipt VARCHAR(50),
    submission_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(50) DEFAULT 'Pending Review', -- 'Pending Review', 'Under Review', 'Accepted', 'Waitlisted', 'Rejected'
    review_scores JSONB, -- { academicScore, entranceExam, interviewScore, compositeRating, comments }
    admission_decision JSONB, -- { decision, date, assignedClass, house, reportingDate, tuitionDeposit }
    enrollment JSONB, -- { status, generatedStudentId, rollNumber, tuitionDepositPaid }
    documents JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Attendance Records
CREATE TABLE IF NOT EXISTS attendance_records (
    id SERIAL PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    student_id VARCHAR(50) REFERENCES students(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL, -- 'Present', 'Late', 'Absent', 'Excused'
    check_in_time TIME,
    marked_by VARCHAR(100),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_student_daily_attendance UNIQUE (student_id, attendance_date)
);

-- 9. Examination Results & Marks
CREATE TABLE IF NOT EXISTS examination_results (
    id SERIAL PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    student_id VARCHAR(50) REFERENCES students(id) ON DELETE CASCADE,
    subject VARCHAR(100) NOT NULL,
    exam_term VARCHAR(50) NOT NULL, -- 'Term 1 2026/2027'
    class_score NUMERIC(5,2) DEFAULT 0, -- out of 30 or 40
    exam_score NUMERIC(5,2) DEFAULT 0,  -- out of 70 or 60
    total_score NUMERIC(5,2) GENERATED ALWAYS AS (class_score + exam_score) STORED,
    letter_grade VARCHAR(5),
    gpa_points NUMERIC(3,2),
    teacher_remarks TEXT,
    status VARCHAR(50) DEFAULT 'Published',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. School Fees & Finance (Ghanaian Cedi GH₵)
CREATE TABLE IF NOT EXISTS fee_invoices (
    id VARCHAR(50) PRIMARY KEY, -- 'INV-2026-001'
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    student_id VARCHAR(50) REFERENCES students(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'GH₵',
    due_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Paid', 'Partial', 'Pending', 'Overdue'
    academic_term VARCHAR(50) DEFAULT 'Term 1 2026/2027',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fee_payments (
    id VARCHAR(50) PRIMARY KEY, -- 'RCP-2026-8801'
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    invoice_id VARCHAR(50) REFERENCES fee_invoices(id) ON DELETE SET NULL,
    student_id VARCHAR(50) REFERENCES students(id) ON DELETE CASCADE,
    amount_paid NUMERIC(10,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'GH₵',
    payment_method VARCHAR(50) NOT NULL, -- 'MTN Mobile Money', 'Telecel Cash', 'Bank Card'
    transaction_reference VARCHAR(100),
    payment_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    received_by VARCHAR(100) DEFAULT 'School Bursary Accounts'
);

-- 11. Assignments & Learning Materials
CREATE TABLE IF NOT EXISTS assignments (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    teacher_id VARCHAR(50) REFERENCES teachers(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    class_name VARCHAR(100) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    description TEXT,
    total_marks INT DEFAULT 100,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_submissions (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    assignment_id VARCHAR(50) REFERENCES assignments(id) ON DELETE CASCADE,
    student_id VARCHAR(50) REFERENCES students(id) ON DELETE CASCADE,
    submission_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    file_attachment VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Submitted', -- 'Submitted', 'Graded', 'Returned'
    score NUMERIC(5,2),
    feedback TEXT,
    graded_by VARCHAR(100)
);

-- 12. Inventory and Asset Management (Module 17)
CREATE TABLE IF NOT EXISTS suppliers (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    contact_person VARCHAR(150),
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(150),
    address TEXT,
    rating NUMERIC(3,2) DEFAULT 4.5,
    payment_terms VARCHAR(100) DEFAULT 'Net 30 Days',
    active_contracts INT DEFAULT 1,
    total_spend_cedi NUMERIC(12,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_items (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    quantity_on_hand INT NOT NULL DEFAULT 0,
    unit_of_measure VARCHAR(50) DEFAULT 'Units',
    reorder_level INT NOT NULL DEFAULT 10,
    unit_cost_cedi NUMERIC(10,2) NOT NULL DEFAULT 0,
    location VARCHAR(150),
    supplier_id VARCHAR(50) REFERENCES suppliers(id) ON DELETE SET NULL,
    supplier_name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'In Stock',
    last_restocked DATE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_assets (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    asset_tag VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    brand_model VARCHAR(150),
    serial_number VARCHAR(150),
    purchase_date DATE,
    purchase_cost_cedi NUMERIC(12,2) NOT NULL,
    current_value_cedi NUMERIC(12,2) NOT NULL,
    location VARCHAR(150),
    custodian_name VARCHAR(150),
    condition VARCHAR(50) DEFAULT 'Good',
    status VARCHAR(50) DEFAULT 'In Use',
    warranty_expiry DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stock_movements (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    item_id VARCHAR(50) REFERENCES inventory_items(id) ON DELETE CASCADE,
    item_name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    quantity INT NOT NULL,
    unit_cost_cedi NUMERIC(10,2),
    total_cost_cedi NUMERIC(12,2),
    department VARCHAR(100),
    requested_by VARCHAR(150),
    authorized_by VARCHAR(150),
    reference VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS purchase_requests (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    department VARCHAR(100) NOT NULL,
    requester VARCHAR(150) NOT NULL,
    date_requested DATE NOT NULL,
    urgency VARCHAR(50) DEFAULT 'Medium',
    status VARCHAR(50) DEFAULT 'Pending Review',
    total_estimated_cost_cedi NUMERIC(12,2) NOT NULL,
    justification TEXT,
    items JSONB,
    approval_chain JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS maintenance_records (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    asset_id VARCHAR(50) REFERENCES inventory_assets(id) ON DELETE CASCADE,
    asset_tag VARCHAR(100) NOT NULL,
    asset_name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    technician VARCHAR(150) NOT NULL,
    cost_cedi NUMERIC(10,2) NOT NULL,
    date_logged DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'Scheduled',
    completed_date DATE,
    parts_replaced TEXT,
    next_service_due DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. Academic Structure
CREATE TABLE IF NOT EXISTS departments (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50) NOT NULL,
    head_of_department VARCHAR(150),
    email VARCHAR(150),
    phone VARCHAR(50),
    location VARCHAR(150),
    faculty_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subjects (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    department_id VARCHAR(50) REFERENCES departments(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50) NOT NULL,
    grade_levels JSONB,
    is_elective BOOLEAN DEFAULT false,
    credits INT DEFAULT 3,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. Timetable Management
CREATE TABLE IF NOT EXISTS rooms (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    room_number VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    building VARCHAR(100) NOT NULL,
    capacity INT DEFAULT 35,
    type VARCHAR(50) DEFAULT 'Standard Classroom',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS timetable_slots (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    class_id VARCHAR(50) REFERENCES classes(id) ON DELETE CASCADE,
    subject_name VARCHAR(100) NOT NULL,
    teacher_name VARCHAR(150) NOT NULL,
    day_of_week VARCHAR(20) NOT NULL,
    period_number INT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. Staff & Faculty Attendance
CREATE TABLE IF NOT EXISTS staff_attendance (
    id SERIAL PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    staff_id VARCHAR(50) NOT NULL,
    staff_name VARCHAR(150) NOT NULL,
    role VARCHAR(50) DEFAULT 'Teacher',
    date DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    check_in_time TIME,
    check_out_time TIME,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_staff_daily_attendance UNIQUE (staff_id, date)
);

-- 16. Parent Communications & School Announcements
CREATE TABLE IF NOT EXISTS school_announcements (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    target_audience VARCHAR(100) DEFAULT 'All (Students, Parents, Faculty)',
    category VARCHAR(50) DEFAULT 'General',
    publish_date DATE DEFAULT CURRENT_DATE,
    is_pinned BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS school_calendar_events (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    end_date DATE,
    category VARCHAR(50) DEFAULT 'Academic',
    location VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS parent_enquiries (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    parent_id VARCHAR(50) NOT NULL,
    parent_name VARCHAR(150) NOT NULL,
    student_name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    date_submitted DATE DEFAULT CURRENT_DATE,
    status VARCHAR(50) DEFAULT 'Open',
    response TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. Multi-School Platform Administration
CREATE TABLE IF NOT EXISTS school_subscriptions (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    plan_name VARCHAR(100) NOT NULL,
    renewal_date DATE NOT NULL,
    billing_status VARCHAR(50) DEFAULT 'Active',
    amount_cedi NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS platform_audit_logs (
    id SERIAL PRIMARY KEY,
    admin_user VARCHAR(150) NOT NULL,
    action VARCHAR(255) NOT NULL,
    target_school VARCHAR(150),
    ip_address VARCHAR(50),
    details JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 18. Communication and Notifications (Module 18)
CREATE TABLE IF NOT EXISTS communication_messages (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    sender_id VARCHAR(50),
    sender_name VARCHAR(150) NOT NULL,
    sender_role VARCHAR(50) DEFAULT 'Administrator',
    recipient_type VARCHAR(100) NOT NULL,
    recipient_name VARCHAR(255) NOT NULL,
    recipient_count INT DEFAULT 1,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    priority VARCHAR(50) DEFAULT 'Normal',
    channels JSONB,
    status VARCHAR(50) DEFAULT 'Sent',
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS email_notifications (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    recipient_email VARCHAR(150) NOT NULL,
    recipient_name VARCHAR(150) NOT NULL,
    student_name VARCHAR(150),
    subject VARCHAR(255) NOT NULL,
    template VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Delivered',
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    delivered_at TIMESTAMP WITH TIME ZONE,
    open_status VARCHAR(100) DEFAULT 'Delivered (Unopened)',
    clicks INT DEFAULT 0,
    type VARCHAR(100) DEFAULT 'Automated System Email',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sms_notifications (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    recipient_phone VARCHAR(50) NOT NULL,
    recipient_name VARCHAR(150),
    student_name VARCHAR(150),
    message_text TEXT NOT NULL,
    character_count INT NOT NULL,
    sms_units INT DEFAULT 1,
    cost_cedi NUMERIC(8,2) DEFAULT 0.08,
    gateway VARCHAR(100) DEFAULT 'MTN Ghana / Hubtel Gateway',
    status VARCHAR(50) DEFAULT 'Delivered',
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notification_templates (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    channel VARCHAR(100) NOT NULL,
    subject VARCHAR(255),
    body TEXT NOT NULL,
    variables JSONB,
    is_active BOOLEAN DEFAULT true,
    last_used VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS communication_logs (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    channel VARCHAR(100) NOT NULL,
    recipient VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    sender VARCHAR(150) NOT NULL,
    status VARCHAR(50) DEFAULT 'Delivered',
    cost_cedi NUMERIC(8,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 19. Reports and Analytics (Module 19)
CREATE TABLE IF NOT EXISTS saved_custom_reports (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    dataset VARCHAR(150) NOT NULL,
    filters TEXT,
    format VARCHAR(100) DEFAULT 'Data Table & CSV Export',
    frequency VARCHAR(100) DEFAULT 'Manual On-Demand',
    created_by VARCHAR(150) DEFAULT 'School Administrator',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS export_jobs (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    format VARCHAR(50) NOT NULL,
    record_count INT DEFAULT 0,
    file_size VARCHAR(50),
    user_name VARCHAR(150) DEFAULT 'Administrator',
    status VARCHAR(50) DEFAULT 'Completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS analytics_snapshots (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    academic_year VARCHAR(50) DEFAULT '2026/2027',
    term VARCHAR(50) DEFAULT 'Term 1',
    metric_type VARCHAR(100) NOT NULL,
    snapshot_data JSONB NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 20. System Settings, Security and Audit (Module 20)
CREATE TABLE IF NOT EXISTS school_system_settings (
    id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
    school_name VARCHAR(255) NOT NULL,
    short_code VARCHAR(50) NOT NULL,
    motto TEXT,
    established_year INT DEFAULT 1927,
    crest_url TEXT,
    official_email VARCHAR(150),
    support_email VARCHAR(150),
    primary_phone VARCHAR(50),
    secondary_phone VARCHAR(50),
    digital_address VARCHAR(50),
    postal_address TEXT,
    website_url VARCHAR(255),
    current_academic_year VARCHAR(50) DEFAULT '2026/2027',
    current_term VARCHAR(50) DEFAULT 'Term 1',
    term_start_date DATE,
    term_end_date DATE,
    currency VARCHAR(50) DEFAULT 'GH₵ (Ghanaian Cedi)',
    currency_symbol VARCHAR(10) DEFAULT 'GH₵',
    timezone VARCHAR(50) DEFAULT 'Africa/Accra (GMT+0)',
    grading_scale VARCHAR(100) DEFAULT 'WAEC / WASSCE Standards (A1 - F9)',
    campus_type VARCHAR(100) DEFAULT 'Boarding & Day Mixed',
    student_id_prefix VARCHAR(20) DEFAULT 'ACH',
    staff_id_prefix VARCHAR(20) DEFAULT 'STF',
    max_class_capacity INT DEFAULT 45,
    passing_score_percent INT DEFAULT 50,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS role_permissions_matrix (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    user_count INT DEFAULT 0,
    badge_color VARCHAR(50) DEFAULT 'blue',
    is_system BOOLEAN DEFAULT true,
    permissions JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS security_policies (
    id VARCHAR(50) PRIMARY KEY,
    two_factor_auth VARCHAR(50) DEFAULT 'Admins & Faculty',
    session_timeout_minutes INT DEFAULT 30,
    password_min_length INT DEFAULT 8,
    require_special_char BOOLEAN DEFAULT true,
    require_uppercase BOOLEAN DEFAULT true,
    require_numbers BOOLEAN DEFAULT true,
    password_expiry_days INT DEFAULT 90,
    max_failed_logins INT DEFAULT 5,
    lockout_duration_minutes INT DEFAULT 15,
    allow_concurrent_sessions BOOLEAN DEFAULT false,
    ip_whitelist_enabled BOOLEAN DEFAULT false,
    whitelisted_ips TEXT,
    enable_brute_force_protection BOOLEAN DEFAULT true,
    log_audit_trail_level VARCHAR(50) DEFAULT 'Comprehensive',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS security_login_history (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    role VARCHAR(100) NOT NULL,
    ip_address VARCHAR(50) NOT NULL,
    device VARCHAR(150),
    location VARCHAR(150),
    status VARCHAR(50) DEFAULT 'Success',
    two_factor_verified BOOLEAN DEFAULT false,
    anomaly BOOLEAN DEFAULT false,
    notes TEXT
);

CREATE TABLE IF NOT EXISTS system_audit_trail (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_name VARCHAR(150) NOT NULL,
    user_role VARCHAR(100) NOT NULL,
    module VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    target VARCHAR(255) NOT NULL,
    ip_address VARCHAR(50) NOT NULL,
    details TEXT NOT NULL,
    severity VARCHAR(50) DEFAULT 'Medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS system_api_integrations (
    id VARCHAR(50) PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    provider VARCHAR(150) NOT NULL,
    credentials JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'Active',
    last_tested TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS system_import_export_jobs (
    id VARCHAR(50) PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    target VARCHAR(150) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    record_count INT DEFAULT 0,
    successful_count INT DEFAULT 0,
    failed_count INT DEFAULT 0,
    initiated_by VARCHAR(150) NOT NULL,
    status VARCHAR(50) DEFAULT 'Completed',
    error_log TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS system_backup_snapshots (
    id VARCHAR(50) PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    size_mb NUMERIC(8,2) NOT NULL,
    storage VARCHAR(100) DEFAULT 'Local + Cloud S3',
    checksum VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Verified',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS system_data_retention_rules (
    id VARCHAR(50) PRIMARY KEY,
    entity VARCHAR(255) NOT NULL,
    retention_period VARCHAR(150) NOT NULL,
    action VARCHAR(150) NOT NULL,
    legal_basis VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'Active'
);

-- Indexing for high-performance querying
CREATE INDEX IF NOT EXISTS idx_students_class ON students(class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(attendance_date);
CREATE INDEX IF NOT EXISTS idx_applicants_status ON admissions_applicants(status);
CREATE INDEX IF NOT EXISTS idx_invoices_student ON fee_invoices(student_id);
CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory_items(category);
CREATE INDEX IF NOT EXISTS idx_assets_tag ON inventory_assets(asset_tag);
CREATE INDEX IF NOT EXISTS idx_movements_item ON stock_movements(item_id);
CREATE INDEX IF NOT EXISTS idx_timetable_class ON timetable_slots(class_id);
CREATE INDEX IF NOT EXISTS idx_announcements_school ON school_announcements(school_id);
CREATE INDEX IF NOT EXISTS idx_comm_messages_sender ON communication_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_sms_phone ON sms_notifications(recipient_phone);
CREATE INDEX IF NOT EXISTS idx_email_recipient ON email_notifications(recipient_email);
CREATE INDEX IF NOT EXISTS idx_custom_reports_school ON saved_custom_reports(school_id);
CREATE INDEX IF NOT EXISTS idx_export_jobs_school ON export_jobs(school_id);
CREATE INDEX IF NOT EXISTS idx_audit_module ON system_audit_trail(module);
CREATE INDEX IF NOT EXISTS idx_audit_severity ON system_audit_trail(severity);
CREATE INDEX IF NOT EXISTS idx_login_history_email ON security_login_history(email);
CREATE INDEX IF NOT EXISTS idx_login_history_ip ON security_login_history(ip_address);

-- Multi-Tenant Isolation Indexes (High-Speed Filtering by Tenant School)
CREATE INDEX IF NOT EXISTS idx_students_school ON students(school_id);
CREATE INDEX IF NOT EXISTS idx_attendance_school ON attendance_records(school_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_school ON examination_results(school_id);
CREATE INDEX IF NOT EXISTS idx_fee_invoices_school ON fee_invoices(school_id);
CREATE INDEX IF NOT EXISTS idx_fee_payments_school ON fee_payments(school_id);
CREATE INDEX IF NOT EXISTS idx_inventory_items_school ON inventory_items(school_id);
CREATE INDEX IF NOT EXISTS idx_inventory_assets_school ON inventory_assets(school_id);
CREATE INDEX IF NOT EXISTS idx_suppliers_school ON suppliers(school_id);
CREATE INDEX IF NOT EXISTS idx_classes_school ON classes(school_id);
CREATE INDEX IF NOT EXISTS idx_teachers_school ON teachers(school_id);
CREATE INDEX IF NOT EXISTS idx_departments_school ON departments(school_id);
CREATE INDEX IF NOT EXISTS idx_subjects_school ON subjects(school_id);
CREATE INDEX IF NOT EXISTS idx_rooms_school ON rooms(school_id);
CREATE INDEX IF NOT EXISTS idx_timetable_school ON timetable_slots(school_id);
CREATE INDEX IF NOT EXISTS idx_communication_school ON communication_messages(school_id);
CREATE INDEX IF NOT EXISTS idx_settings_school ON school_system_settings(school_id);
CREATE INDEX IF NOT EXISTS idx_staff_attendance_school ON staff_attendance(school_id);
CREATE INDEX IF NOT EXISTS idx_parent_enquiries_school ON parent_enquiries(school_id);





