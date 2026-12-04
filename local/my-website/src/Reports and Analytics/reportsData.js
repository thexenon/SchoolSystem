// Centralized Data Service for Module 19: Reports and Analytics
// Standardized in Ghanaian Cedi (GH₵)
import { getActiveSchoolId } from "../Platform Administration/schoolAdminAuth";

export const ENROLLMENT_ANALYTICS = {
  academicYear: "2026/2027",
  totalEnrolled: 865,
  capacity: 1000,
  utilizationRate: "86.5%",
  maleCount: 442,
  femaleCount: 423,
  boardingCount: 512,
  dayCount: 353,
  campusBreakdown: [
    { campus: "Kensington Central Campus (Accra)", enrolled: 580, capacity: 650, rate: "89.2%" },
    { campus: "North London Science Wing (Legon)", enrolled: 285, capacity: 350, rate: "81.4%" },
  ],
  levelBreakdown: [
    { level: "Senior High School (SHS 1 - 3)", enrolled: 410, boys: 215, girls: 195, boarding: 310 },
    { level: "Junior High School (JHS 1 - 3)", enrolled: 220, boys: 112, girls: 108, boarding: 110 },
    { level: "Primary Education (Grades 1 - 6)", enrolled: 175, boys: 85, girls: 90, boarding: 65 },
    { level: "Kindergarten & Early Childhood", enrolled: 60, boys: 30, girls: 30, boarding: 27 },
  ],
  classCohorts: [
    { classId: "CLS-10A", name: "Grade 10-A (Science)", stream: "General Science", count: 35, max: 35, status: "Full" },
    { classId: "CLS-10B", name: "Grade 10-B (Business)", stream: "Business & Accounting", count: 32, max: 35, status: "Open" },
    { classId: "CLS-11A", name: "Grade 11-A (Science)", stream: "General Science", count: 38, max: 40, status: "Open" },
    { classId: "CLS-11B", name: "Grade 11-B (Arts)", stream: "General Arts", count: 31, max: 35, status: "Open" },
    { classId: "CLS-12A", name: "Grade 12-A (Senior Science)", stream: "General Science", count: 30, max: 30, status: "Full" },
  ],
};

export const ATTENDANCE_ANALYTICS = {
  term: "Term 1 (2026/2027)",
  studentOverallRate: "96.4%",
  staffOverallRate: "97.8%",
  totalSchoolDays: 52,
  averageDailyAbsences: 8,
  dailyTrend: [
    { day: "Monday", rate: "97.8%", present: 846, absent: 19 },
    { day: "Tuesday", rate: "98.2%", present: 850, absent: 15 },
    { day: "Wednesday", rate: "96.5%", present: 835, absent: 30 },
    { day: "Thursday", rate: "95.9%", present: 830, absent: 35 },
    { day: "Friday", rate: "93.8%", present: 812, absent: 53 },
  ],
  cohortAttendance: [
    { cohort: "Grade 10 Science", rate: "98.5%", excused: 4, unexcused: 1 },
    { cohort: "Grade 10 Business", rate: "95.2%", excused: 8, unexcused: 5 },
    { cohort: "Grade 11 Science", rate: "97.1%", excused: 5, unexcused: 2 },
    { cohort: "Grade 12 Science", rate: "99.0%", excused: 2, unexcused: 0 },
  ],
};

export const ACADEMIC_ANALYTICS = {
  term: "Term 1 Mid-Term (2026/2027)",
  schoolAverageGPA: "3.72",
  passRate: "98.4%",
  totalAssessedStudents: 865,
  gradeDistribution: [
    { grade: "A1 (80 - 100%)", count: 342, percentage: "39.5%", label: "Excellent" },
    { grade: "B2 (70 - 79%)", count: 285, percentage: "32.9%", label: "Very Good" },
    { grade: "B3 (65 - 69%)", count: 142, percentage: "16.4%", label: "Good" },
    { grade: "C4 - C6 (50 - 64%)", count: 82, percentage: "9.5%", label: "Credit" },
    { grade: "D7 - F9 (< 50%)", count: 14, percentage: "1.6%", label: "Needs Support" },
  ],
  subjectPerformances: [
    { subject: "Core Mathematics", averageScore: 82.4, teacher: "Mrs. Grace Annan", passRate: "96.5%" },
    { subject: "Elective Physics", averageScore: 84.8, teacher: "Mr. Isaac Osei", passRate: "98.2%" },
    { subject: "Elective Chemistry", averageScore: 79.5, teacher: "Dr. Kwame Boateng", passRate: "94.0%" },
    { subject: "English Language", averageScore: 86.2, teacher: "Mr. Patrick Mensah", passRate: "99.0%" },
    { subject: "Integrated Science", averageScore: 88.0, teacher: "Mrs. Evelyn Tetteh", passRate: "99.4%" },
  ],
};

export const FEE_COLLECTION_ANALYTICS = {
  term: "Term 1 (2026/2027)",
  currency: "GH₵",
  totalBilledCedi: 1420000.0,
  totalCollectedCedi: 1185500.0,
  collectionRate: "83.5%",
  outstandingCedi: 234500.0,
  discountsGrantedCedi: 35000.0,
  paymentMethodsBreakdown: [
    { method: "MTN Mobile Money (*170#)", amountCedi: 758720.0, share: "64.0%", txCount: 412 },
    { method: "Bank Card (Visa / MasterCard)", amountCedi: 260810.0, share: "22.0%", txCount: 124 },
    { method: "Telecel Cash (*110#)", amountCedi: 165970.0, share: "14.0%", txCount: 96 },
  ],
  monthlyInflow: [
    { month: "September 2026", amountCedi: 620000.0, formatted: "GH₵620,000.00" },
    { month: "October 2026", amountCedi: 385500.0, formatted: "GH₵385,500.00" },
    { month: "November 2026", amountCedi: 180000.0, formatted: "GH₵180,000.00" },
  ],
};

export const OUTSTANDING_FEES_ANALYTICS = {
  totalArrearsCedi: 234500.0,
  totalDebtorsCount: 68,
  agingSummary: [
    { bucket: "0 - 30 Days Due", amountCedi: 142000.0, count: 42, risk: "Low" },
    { bucket: "31 - 60 Days Overdue", amountCedi: 68500.0, count: 19, risk: "Medium" },
    { bucket: "61+ Days Critical Arrears", amountCedi: 24000.0, count: 7, risk: "High" },
  ],
  topDebtorAccounts: [
    {
      invoiceId: "INV-2026-088",
      studentId: "STU-SMIA-065",
      studentName: "Kwesi Appiah Boateng",
      grade: "Grade 11-B",
      guardian: "Mr. Kwaku Boateng",
      phone: "+233 24 991 3344",
      amountDueCedi: 4200.0,
      dueDate: "2026-10-31",
      daysOverdue: 26,
      status: "Reminder Sent",
    },
    {
      invoiceId: "INV-2026-104",
      studentId: "STU-SMIA-091",
      studentName: "Maame Serwaa Akoto",
      grade: "Grade 10-A",
      guardian: "Mrs. Vivian Akoto",
      phone: "+233 20 442 8811",
      amountDueCedi: 3800.0,
      dueDate: "2026-10-15",
      daysOverdue: 42,
      status: "Final Notice Dispatched",
    },
    {
      invoiceId: "INV-2026-118",
      studentId: "STU-SMIA-112",
      studentName: "Emmanuel K. Quaye",
      grade: "Grade 12-A",
      guardian: "Dr. Samuel Quaye",
      phone: "+233 54 881 2299",
      amountDueCedi: 2500.0,
      dueDate: "2026-11-10",
      daysOverdue: 16,
      status: "Payment Promised (MoMo)",
    },
  ],
};

export const STAFF_ANALYTICS = {
  totalStaff: 76,
  teachingFaculty: 52,
  administrativeStaff: 14,
  supportStaff: 10,
  averageTeachingExperience: "8.4 Years",
  qualificationProfile: [
    { level: "Doctorate (PhD / EdD)", count: 4, share: "5.3%" },
    { level: "Master's Degree (MSc / MPhil / MEd)", count: 32, share: "42.1%" },
    { level: "Bachelor's Degree (BSc / BEd / BA)", count: 36, share: "47.4%" },
    { level: "Specialist Diplomas & Certifications", count: 4, share: "5.3%" },
  ],
  departmentBreakdown: [
    { department: "Pure & Applied Sciences", faculty: 14, hod: "Dr. Kwame Boateng", attendanceRate: "98.8%" },
    { department: "Mathematics & Computing", faculty: 10, hod: "Mrs. Grace Annan", attendanceRate: "99.1%" },
    { department: "Humanities & Social Sciences", faculty: 12, hod: "Mr. Patrick Mensah", attendanceRate: "97.5%" },
    { department: "Business & Commercial Studies", faculty: 8, hod: "Mr. Frank Oduro", attendanceRate: "96.8%" },
    { department: "Sports, Athletics & PE", faculty: 4, hod: "Coach Emmanuel Darko", attendanceRate: "99.0%" },
  ],
};

export const ADMISSIONS_ANALYTICS = {
  academicYear: "2026/2027",
  totalApplications: 380,
  acceptedCandidates: 215,
  enrolledStudents: 178,
  acceptanceRate: "56.6%",
  yieldEnrollmentRate: "82.8%",
  totalApplicationFeesCedi: 95000.0,
  beceAggregateAverages: [
    { stream: "General Science", avgAggregate: 7.2, targetIntake: 70, admitted: 70 },
    { stream: "Business Studies", avgAggregate: 9.4, targetIntake: 60, admitted: 54 },
    { stream: "General Arts", avgAggregate: 8.8, targetIntake: 50, admitted: 48 },
  ],
};

export const CUSTOM_SAVED_REPORTS = [
  {
    id: "RPT-CUST-001",
    name: "Term 1 Boarding Student Outstanding Fees Ledger",
    dataset: "Finance & Fees",
    filters: "Status = Unpaid, Boarding = True",
    format: "Excel (.xlsx) & PDF",
    createdDate: "2026-11-20",
    frequency: "Weekly Automated Schedule",
  },
  {
    id: "RPT-CUST-002",
    name: "SHS Science Department Practical Exam Performance",
    dataset: "Academic Examination Results",
    filters: "Department = Pure & Applied Sciences, Grade >= 10",
    format: "CSV & Printable PDF",
    createdDate: "2026-11-18",
    frequency: "End of Term",
  },
  {
    id: "RPT-CUST-003",
    name: "Daily Gate Check-In & Absences Compliance Audit",
    dataset: "Student & Staff Attendance",
    filters: "Gate = All, Status = Absent",
    format: "Daily CSV Export",
    createdDate: "2026-11-10",
    frequency: "Daily Automated 09:00 AM",
  },
];

export const EXPORT_PRESETS = [
  {
    id: "EXP-001",
    title: "Master Student Register 2026/2027",
    category: "Enrollment & Students",
    recordCount: 865,
    sizeApprox: "480 KB",
    formats: ["CSV", "Excel", "PDF"],
    lastExported: "2026-11-25 14:10",
  },
  {
    id: "EXP-002",
    title: "Term 1 Financial Revenue & Cash Flow Statement",
    category: "Finance & Bursary",
    recordCount: 632,
    sizeApprox: "320 KB",
    formats: ["Excel", "PDF"],
    lastExported: "2026-11-26 08:30",
  },
  {
    id: "EXP-003",
    title: "WASSCE & Cambridge Mock Exam Results Ledger",
    category: "Academic Examinations",
    recordCount: 410,
    sizeApprox: "650 KB",
    formats: ["CSV", "Excel", "PDF"],
    lastExported: "2026-11-22 17:45",
  },
  {
    id: "EXP-004",
    title: "Staff Payroll & Faculty Attendance Archive",
    category: "Staff & Human Resources",
    recordCount: 76,
    sizeApprox: "150 KB",
    formats: ["Excel", "PDF"],
    lastExported: "2026-11-24 10:15",
  },
  {
    id: "EXP-005",
    title: "Prospective Applicants & Admissions Scorecard",
    category: "Admissions & Enrollment",
    recordCount: 380,
    sizeApprox: "290 KB",
    formats: ["CSV", "Excel"],
    lastExported: "2026-11-19 12:00",
  },
];

// LocalStorage helpers for saved custom reports - Scoped by active school tenant
const REPORT_STORAGE_KEY = "schoolsystem_custom_reports_db";

export function getStoredCustomReports(schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    const raw = localStorage.getItem(`${REPORT_STORAGE_KEY}_${targetId}`);
    if (raw) return JSON.parse(raw);
    return CUSTOM_SAVED_REPORTS.filter((r) => (r.schoolId || "SCH-001") === targetId);
  } catch (e) {
    return CUSTOM_SAVED_REPORTS.filter((r) => (r.schoolId || "SCH-001") === targetId);
  }
}

export function saveCustomReports(list, schoolId) {
  const targetId = schoolId || getActiveSchoolId();
  try {
    localStorage.setItem(`${REPORT_STORAGE_KEY}_${targetId}`, JSON.stringify(list));
    window.dispatchEvent(new Event("schoolsystem_reports_updated"));
  } catch (e) {
    console.error("Failed to save custom reports", e);
  }
}
