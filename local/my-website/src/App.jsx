import React, { useState, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { SchoolTenantProvider, useSchoolTenant } from "./context/SchoolTenantContext";
import Homepage from "./homepage";
import {
  Login,
  ForgotPassword,
  ResetPassword,
  UserProfile,
  UserManagement,
  RolesAndPermissions,
  Notifications,
} from "./Auth and user accounts";
import {
  PlatformLogin,
  PlatformDashboard,
  SchoolManagement,
  SchoolDetails,
  SubscriptionManagement,
  PlatformUserManagement,
  PlatformAuditLogs,
} from "./Platform Administration";
import {
  SchoolLogin,
  SchoolDashboard,
  SchoolProfile,
  CampusManagement,
  AcademicYearManagement,
  TermSemesterManagement,
  SchoolCalendar,
  SchoolSettings,
} from "./School Administration";
import {
  StudentList,
  RegisterStudent,
  StudentProfile,
  EditStudent,
  StudentEnrollment,
} from "./Student Management";
import {
  EducationLevels,
  ClassManagement,
  StreamsAndSections,
  SubjectManagement,
  DepartmentManagement,
  ProgrammeManagement,
  CourseManagement,
  ClassAllocation,
  AcademicStructureOverview,
} from "./Academic Structure";
import {
  TakeAttendance,
  AttendanceRegister,
  StudentAttendanceHistory,
  AttendanceCorrection,
  AttendanceReports,
  AbsenceAlerts,
  StaffAttendanceRegister,
} from "./Attendance Management";
import {
  AssessmentSetup,
  ExaminationManagement,
  MarksEntry,
  MarksImport,
  ResultsReview,
  ResultsApproval,
  GradingSystem,
  StudentResults,
  ReportCards,
  ClassPerformance,
  ResultsPublication,
  ResultsCorrection,
} from "./Examinations and Results";
import {
  PeriodManagement,
  TimetableBuilder,
  ClassTimetable,
  TeacherTimetable,
  RoomManagement,
  TimetableConflictChecker,
  SubstituteTeacherManagement,
} from "./Timetable Management";
import {
  FeeCategories,
  FeeStructure,
  StudentInvoices,
  RecordPayment,
  PaymentHistory,
  FeeStatements,
  OutstandingFees,
  DiscountsAndScholarships,
  Receipts,
  RefundsAndReversals,
  OnlinePayment,
  PaymentReconciliation,
  FinancialReports,
} from "./School Fees and Finance";
import {
  ParentDashboard,
  MyChildren,
  ChildProfile,
  ChildAttendance,
  ChildResults,
  ParentFeeStatements,
  ParentFeePayment,
  SchoolAnnouncements,
  ParentSchoolCalendar,
  ContactSchool,
} from "./Parent and Guardian Portal";
import {
  StudentDashboard,
  MyProfile,
  MyTimetable,
  MyAttendance,
  MyResults,
  MyAssignments,
  LearningMaterials,
  StudentCalendar,
  MyFees,
  StudentNotifications,
  StudentPortal,
} from "./Student Portal";
import TeacherPortal from "./Teacher Portal/TeacherPortal";
import {
  AssignmentList,
  CreateAssignment,
  AssignmentDetails,
  StudentSubmissions,
  SubmissionReview,
  GradingAndFeedback,
  LearningResources,
} from "./Assignments and Learning Materials";
import {
  AdmissionsDashboard,
  ApplicationForm,
  ApplicantList,
  ApplicantProfile,
  ApplicationReview,
  AdmissionDecisions,
  AdmissionLetters,
  EnrollmentConfirmation,
  AdmissionsReports,
} from "./Admission and Enrollment";
import {
  InventoryDashboard,
  InventoryList,
  AddEditItem,
  StockMovements,
  SupplierManagement,
  PurchaseRequests,
  AssetRegister,
  MaintenanceRecords,
  InventoryReports,
} from "./Inventory and Asset Management";
import {
  Announcements,
  ComposeMessage,
  NotificationCentre,
  EmailNotifications,
  SMSNotifications,
  NotificationTemplates,
  CommunicationHistory,
} from "./Communication and Notifications";
import {
  EnrollmentReports,
  AttendanceReports as AttendanceAnalyticsReports,
  AcademicReports,
  FeeCollectionReports,
  OutstandingFeesReports,
  StaffReports,
  AdmissionsReports as AdmissionsAnalyticsReports,
  CustomReportBuilder,
  ExportCentre,
} from "./Reports and Analytics";
import {
  SchoolSettings as SystemSchoolSettings,
  RolePermissionSettings,
  SecuritySettings,
  LoginHistory,
  AuditLogs,
  IntegrationSettings,
  ImportExportJobs,
  BackupStatus,
  SystemHealth,
  DataManagement,
} from "./System Settings Security and Audit";
import {
  isSchoolAdminAuthenticated,
  logoutSchoolAdmin,
} from "./Platform Administration/schoolAdminAuth";
import {
  checkRoleAccess,
  logoutAllAuth,
  ROLE_LABELS,
  getHomeRouteForSession,
  getAuthSession,
  lockSession,
  recordSessionActivity,
  getSessionIdleRemainingMs,
  INACTIVITY_TIMEOUT_MS,
  INACTIVITY_WARNING_MS,
  ROLE_TO_LOGIN_TAB,
} from "./Auth and user accounts/authSession";


function ScreenWrapper({ Component }) {
  const navigate = useNavigate();
  return <Component onNavigate={(screen) => navigate(`/${screen}`)} />;
}

function AccessDeniedView({ session, allowedRoles, navigate }) {
  const homeRoute = getHomeRouteForSession(session);
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        color: "#f8fafc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "540px",
          width: "100%",
          background: "#1e293b",
          border: "1px solid rgba(239, 68, 68, 0.4)",
          borderRadius: "16px",
          padding: "32px",
          textAlign: "center",
          boxShadow: "0 20px 45px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ fontSize: "44px", marginBottom: "12px" }}>🚫</div>
        <h2 style={{ margin: "0 0 8px", fontSize: "22px", color: "#fca5a5" }}>
          Access Outside Your Authorized Scope
        </h2>
        <p style={{ margin: "0 0 20px", fontSize: "14px", color: "#cbd5e1", lineHeight: 1.6 }}>
          You are currently signed in as <strong>{session.fullName}</strong> (
          <span style={{ color: "#38bdf8" }}>{ROLE_LABELS[session.role] || session.role}</span>) at{" "}
          <strong>{session.schoolName}</strong>.
          <br />
          This portal requires:{" "}
          <strong>{(allowedRoles || []).map((r) => ROLE_LABELS[r] || r).join(" or ")}</strong>.
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => navigate(homeRoute)}
            style={{
              background: "#4f46e5",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              padding: "10px 18px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Go to My Authorized Portal →
          </button>
          <button
            type="button"
            onClick={() => {
              logoutAllAuth();
              navigate("/login");
            }}
            style={{
              background: "rgba(239, 68, 68, 0.18)",
              color: "#fca5a5",
              border: "1px solid rgba(239, 68, 68, 0.4)",
              borderRadius: "8px",
              padding: "10px 18px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Sign Out & Switch Account
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * RoleProtected: Strict Role & School-Scoped Route Guard
 * Requires authentication first, and verifies the signed-in role is within allowedRoles.
 */
function RoleProtected({
  Component,
  allowedRoles = [],
  defaultRole = "Student",
  studentComponent: StudentComp,
}) {
  const navigate = useNavigate();
  const [, setTick] = useState(0);
  const { authenticated, authorized, session } = checkRoleAccess(allowedRoles);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener("authSessionChanged", refresh);
    return () => window.removeEventListener("authSessionChanged", refresh);
  }, []);

  if (!authenticated) {
    return (
      <Login
        defaultRole={defaultRole}
        gateReason={`Sign in required: Please authenticate as ${(allowedRoles || [])
          .map((r) => ROLE_LABELS[r] || r)
          .join(" / ")} to access this portal.`}
        onSuccess={() => setTick((t) => t + 1)}
        onNavigate={(screen) => navigate(`/${screen}`)}
      />
    );
  }

  if (!authorized) {
    return <AccessDeniedView session={session} allowedRoles={allowedRoles} navigate={navigate} />;
  }

  const TargetComponent =
    StudentComp && session.role === "student" ? StudentComp : Component;

  return (
    <TargetComponent
      onNavigate={(screen) => navigate(`/${screen}`)}
      onLogout={() => {
        logoutAllAuth();
        navigate("/login");
      }}
    />
  );
}

/**
 * PlatformProtected: Multi-School Platform Super Admin Authentication Guard
 */
function PlatformProtected({ Component }) {
  const navigate = useNavigate();
  const [, setTick] = useState(0);
  const { authenticated, authorized, session } = checkRoleAccess(["platform_admin"]);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener("authSessionChanged", refresh);
    return () => window.removeEventListener("authSessionChanged", refresh);
  }, []);

  if (!authenticated) {
    return (
      <PlatformLogin
        onSuccess={() => setTick((t) => t + 1)}
        onNavigate={(screen) => navigate(`/${screen}`)}
      />
    );
  }

  if (!authorized) {
    return <AccessDeniedView session={session} allowedRoles={["platform_admin"]} navigate={navigate} />;
  }

  return (
    <Component
      onNavigate={(screen) => navigate(`/${screen}`)}
      onLogout={() => {
        logoutAllAuth();
        navigate("/platform-login");
      }}
    />
  );
}

function PlatformLoginWrapper() {
  const navigate = useNavigate();
  return (
    <PlatformLogin
      onSuccess={() => navigate("/platform-dashboard")}
      onNavigate={(screen) => navigate(`/${screen}`)}
    />
  );
}

/**
 * SchoolProtected: School Administration & Management Authentication Guard
 * Requires school_admin or platform_admin role.
 */
function SchoolProtected({ Component }) {
  const navigate = useNavigate();
  const [, setTick] = useState(0);
  const { authenticated, authorized, session } = checkRoleAccess([
    "school_admin",
    "platform_admin",
  ]);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener("authSessionChanged", refresh);
    return () => window.removeEventListener("authSessionChanged", refresh);
  }, []);

  if (!authenticated && !isSchoolAdminAuthenticated()) {
    return (
      <SchoolLogin
        onSuccess={() => setTick((t) => t + 1)}
        onNavigate={(screen) => navigate(`/${screen}`)}
      />
    );
  }

  if (authenticated && !authorized) {
    return (
      <AccessDeniedView
        session={session}
        allowedRoles={["school_admin", "platform_admin"]}
        navigate={navigate}
      />
    );
  }

  return (
    <Component
      onNavigate={(screen) => navigate(`/${screen}`)}
      onLogout={() => {
        logoutSchoolAdmin();
        logoutAllAuth();
        navigate("/school-login");
      }}
    />
  );
}

function SchoolLoginWrapper() {
  const navigate = useNavigate();
  return (
    <SchoolLogin
      onSuccess={() => navigate("/school-dashboard")}
      onNavigate={(screen) => navigate(`/${screen}`)}
    />
  );
}

function TenantScopedRoutes() {
  const tenant = useSchoolTenant();
  const activeSchoolKey = tenant?.currentSchoolId || "SCH-001";

  const ALL_AUTHENTICATED = ["student", "parent", "teacher", "school_admin", "platform_admin"];
  const ADMIN_ROLES = ["school_admin", "platform_admin"];
  const TEACHER_AND_ADMIN = ["teacher", "school_admin", "platform_admin"];
  const STUDENT_AND_ADMIN = ["student", "school_admin", "platform_admin"];
  const PARENT_AND_ADMIN = ["parent", "school_admin", "platform_admin"];

  return (
    <Routes key={activeSchoolKey}>
      <Route path="/" element={<Homepage />} />
        <Route path="/home" element={<Homepage />} />
        <Route path="/login" element={<ScreenWrapper Component={Login} />} />
        <Route path="/forgot-password" element={<ScreenWrapper Component={ForgotPassword} />} />
        <Route path="/reset-password" element={<ScreenWrapper Component={ResetPassword} />} />
        <Route path="/user-profile" element={<RoleProtected Component={UserProfile} allowedRoles={ALL_AUTHENTICATED} defaultRole="Student" />} />
        <Route path="/user-management" element={<RoleProtected Component={UserManagement} allowedRoles={ADMIN_ROLES} defaultRole="Administrator" />} />
        <Route path="/roles-and-permissions" element={<RoleProtected Component={RolesAndPermissions} allowedRoles={ADMIN_ROLES} defaultRole="Administrator" />} />
        <Route path="/notifications" element={<RoleProtected Component={Notifications} allowedRoles={ALL_AUTHENTICATED} defaultRole="Student" />} />

        {/* Platform Administration (Multi-School Management) - Password Protected (Overall Boss) */}
        <Route path="/platform-login" element={<PlatformLoginWrapper />} />
        <Route path="/platform-dashboard" element={<PlatformProtected Component={PlatformDashboard} />} />
        <Route path="/school-management" element={<PlatformProtected Component={SchoolManagement} />} />
        <Route path="/school-details" element={<PlatformProtected Component={SchoolDetails} />} />
        <Route path="/subscription-management" element={<PlatformProtected Component={SubscriptionManagement} />} />
        <Route path="/platform-user-management" element={<PlatformProtected Component={PlatformUserManagement} />} />
        <Route path="/platform-audit-logs" element={<PlatformProtected Component={PlatformAuditLogs} />} />

        {/* School Administration Module - School Admin / Boss Only */}
        <Route path="/school-login" element={<SchoolLoginWrapper />} />
        <Route path="/school-dashboard" element={<SchoolProtected Component={SchoolDashboard} />} />
        <Route path="/school-profile" element={<SchoolProtected Component={SchoolProfile} />} />
        <Route path="/campus-management" element={<SchoolProtected Component={CampusManagement} />} />
        <Route path="/academic-year-management" element={<SchoolProtected Component={AcademicYearManagement} />} />
        <Route path="/term-semester-management" element={<SchoolProtected Component={TermSemesterManagement} />} />
        <Route path="/school-calendar" element={<SchoolProtected Component={SchoolCalendar} />} />
        <Route path="/school-settings" element={<SchoolProtected Component={SchoolSettings} />} />

        {/* Student Management Module (and shared /student-profile for Student self-view) */}
        <Route path="/student-list" element={<SchoolProtected Component={StudentList} />} />
        <Route path="/register-student" element={<SchoolProtected Component={RegisterStudent} />} />
        <Route
          path="/student-profile"
          element={
            <RoleProtected
              Component={StudentProfile}
              studentComponent={MyProfile}
              allowedRoles={STUDENT_AND_ADMIN}
              defaultRole="Student"
            />
          }
        />
        <Route path="/edit-student" element={<SchoolProtected Component={EditStudent} />} />
        <Route path="/student-enrollment" element={<SchoolProtected Component={StudentEnrollment} />} />

        {/* Module 6: Classes, Subjects and Academic Structure (Admin Only) */}
        <Route path="/education-levels" element={<SchoolProtected Component={EducationLevels} />} />
        <Route path="/class-management" element={<SchoolProtected Component={ClassManagement} />} />
        <Route path="/streams-and-sections" element={<SchoolProtected Component={StreamsAndSections} />} />
        <Route path="/subject-management" element={<SchoolProtected Component={SubjectManagement} />} />
        <Route path="/department-management" element={<SchoolProtected Component={DepartmentManagement} />} />
        <Route path="/programme-management" element={<SchoolProtected Component={ProgrammeManagement} />} />
        <Route path="/course-management" element={<SchoolProtected Component={CourseManagement} />} />
        <Route path="/class-allocation" element={<SchoolProtected Component={ClassAllocation} />} />
        <Route path="/academic-structure-overview" element={<SchoolProtected Component={AcademicStructureOverview} />} />

        {/* Module 7: Attendance Management (Teachers + School Admin) */}
        <Route path="/take-attendance" element={<RoleProtected Component={TakeAttendance} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/attendance-register" element={<RoleProtected Component={AttendanceRegister} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/student-attendance-history" element={<RoleProtected Component={StudentAttendanceHistory} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/attendance-correction" element={<RoleProtected Component={AttendanceCorrection} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/attendance-reports" element={<SchoolProtected Component={AttendanceReports} />} />
        <Route path="/absence-alerts" element={<RoleProtected Component={AbsenceAlerts} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/staff-attendance-register" element={<SchoolProtected Component={StaffAttendanceRegister} />} />

        {/* Module 8: Examinations and Results */}
        <Route path="/assessment-setup" element={<SchoolProtected Component={AssessmentSetup} />} />
        <Route path="/examination-management" element={<SchoolProtected Component={ExaminationManagement} />} />
        <Route path="/marks-entry" element={<RoleProtected Component={MarksEntry} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/marks-import" element={<RoleProtected Component={MarksImport} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/results-review" element={<SchoolProtected Component={ResultsReview} />} />
        <Route path="/results-approval" element={<SchoolProtected Component={ResultsApproval} />} />
        <Route path="/grading-system" element={<SchoolProtected Component={GradingSystem} />} />
        <Route
          path="/student-results"
          element={
            <RoleProtected
              Component={StudentResults}
              studentComponent={MyResults}
              allowedRoles={["student", "teacher", "school_admin", "platform_admin"]}
              defaultRole="Student"
            />
          }
        />
        <Route path="/report-cards" element={<RoleProtected Component={ReportCards} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/class-performance" element={<RoleProtected Component={ClassPerformance} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/results-publication" element={<SchoolProtected Component={ResultsPublication} />} />
        <Route path="/results-correction" element={<SchoolProtected Component={ResultsCorrection} />} />

        {/* Module 9: Timetable Management */}
        <Route path="/period-management" element={<SchoolProtected Component={PeriodManagement} />} />
        <Route path="/timetable-builder" element={<SchoolProtected Component={TimetableBuilder} />} />
        <Route path="/class-timetable" element={<RoleProtected Component={ClassTimetable} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/teacher-timetable" element={<RoleProtected Component={TeacherTimetable} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/room-management" element={<SchoolProtected Component={RoomManagement} />} />
        <Route path="/timetable-conflict-checker" element={<SchoolProtected Component={TimetableConflictChecker} />} />
        <Route path="/substitute-teacher-management" element={<SchoolProtected Component={SubstituteTeacherManagement} />} />

        {/* Module 10: School Fees and Finance */}
        <Route path="/fee-categories" element={<SchoolProtected Component={FeeCategories} />} />
        <Route path="/fee-structure" element={<SchoolProtected Component={FeeStructure} />} />
        <Route path="/student-invoices" element={<SchoolProtected Component={StudentInvoices} />} />
        <Route path="/record-payment" element={<SchoolProtected Component={RecordPayment} />} />
        <Route path="/payment-history" element={<SchoolProtected Component={PaymentHistory} />} />
        <Route path="/fee-statements" element={<SchoolProtected Component={FeeStatements} />} />
        <Route path="/outstanding-fees" element={<SchoolProtected Component={OutstandingFees} />} />
        <Route path="/discounts-and-scholarships" element={<SchoolProtected Component={DiscountsAndScholarships} />} />
        <Route path="/receipts" element={<SchoolProtected Component={Receipts} />} />
        <Route path="/refunds-and-reversals" element={<SchoolProtected Component={RefundsAndReversals} />} />
        <Route path="/online-payment" element={<RoleProtected Component={OnlinePayment} allowedRoles={["student", "parent", "school_admin", "platform_admin"]} defaultRole="Parent / Guardian" />} />
        <Route path="/payment-reconciliation" element={<SchoolProtected Component={PaymentReconciliation} />} />
        <Route path="/financial-reports" element={<SchoolProtected Component={FinancialReports} />} />

        {/* Module 12: Student Portal (Strictly Student or School/Platform Admin) */}
        <Route path="/student-portal" element={<RoleProtected Component={StudentDashboard} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />
        <Route path="/student-dashboard" element={<RoleProtected Component={StudentDashboard} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />
        <Route path="/student-timetable" element={<RoleProtected Component={MyTimetable} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />
        <Route path="/student-attendance" element={<RoleProtected Component={MyAttendance} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />
        <Route path="/student-assignments" element={<RoleProtected Component={MyAssignments} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />
        <Route path="/student-materials" element={<RoleProtected Component={LearningMaterials} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />
        <Route path="/student-calendar" element={<RoleProtected Component={StudentCalendar} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />
        <Route path="/student-fees" element={<RoleProtected Component={MyFees} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />
        <Route path="/student-notifications" element={<RoleProtected Component={StudentNotifications} allowedRoles={STUDENT_AND_ADMIN} defaultRole="Student" />} />

        {/* Dedicated Teacher Workstation Portal (Strictly Teacher or School/Platform Admin) */}
        <Route path="/teacher-portal" element={<RoleProtected Component={TeacherPortal} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />

        {/* Module 11: Parent and Guardian Portal (Strictly Parent or School/Platform Admin) */}
        <Route path="/parent-dashboard" element={<RoleProtected Component={ParentDashboard} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/my-children" element={<RoleProtected Component={MyChildren} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/child-profile" element={<RoleProtected Component={ChildProfile} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/child-attendance" element={<RoleProtected Component={ChildAttendance} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/child-results" element={<RoleProtected Component={ChildResults} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/parent-fee-statements" element={<RoleProtected Component={ParentFeeStatements} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/parent-fee-payment" element={<RoleProtected Component={ParentFeePayment} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/school-announcements" element={<RoleProtected Component={SchoolAnnouncements} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/parent-calendar" element={<RoleProtected Component={ParentSchoolCalendar} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />
        <Route path="/contact-school" element={<RoleProtected Component={ContactSchool} allowedRoles={PARENT_AND_ADMIN} defaultRole="Parent / Guardian" />} />

        {/* Module 13: Assignments and Learning Materials */}
        <Route path="/assignment-list" element={<RoleProtected Component={AssignmentList} allowedRoles={["teacher", "student", "school_admin", "platform_admin"]} defaultRole="Staff / Teacher" />} />
        <Route path="/create-assignment" element={<RoleProtected Component={CreateAssignment} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/assignment-details" element={<RoleProtected Component={AssignmentDetails} allowedRoles={["teacher", "student", "school_admin", "platform_admin"]} defaultRole="Staff / Teacher" />} />
        <Route path="/student-submissions" element={<RoleProtected Component={StudentSubmissions} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/submission-review" element={<RoleProtected Component={SubmissionReview} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/grading-feedback" element={<RoleProtected Component={GradingAndFeedback} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/learning-resources" element={<RoleProtected Component={LearningResources} allowedRoles={["teacher", "student", "school_admin", "platform_admin"]} defaultRole="Staff / Teacher" />} />

        {/* Module 14: Admission and Enrollment (School Admin / Boss) */}
        <Route path="/admissions-dashboard" element={<SchoolProtected Component={AdmissionsDashboard} />} />
        <Route path="/application-form" element={<SchoolProtected Component={ApplicationForm} />} />
        <Route path="/applicant-list" element={<SchoolProtected Component={ApplicantList} />} />
        <Route path="/applicant-profile" element={<SchoolProtected Component={ApplicantProfile} />} />
        <Route path="/application-review" element={<SchoolProtected Component={ApplicationReview} />} />
        <Route path="/admission-decisions" element={<SchoolProtected Component={AdmissionDecisions} />} />
        <Route path="/admission-letters" element={<SchoolProtected Component={AdmissionLetters} />} />
        <Route path="/enrollment-confirmation" element={<SchoolProtected Component={EnrollmentConfirmation} />} />
        <Route path="/admissions-reports" element={<SchoolProtected Component={AdmissionsReports} />} />

        {/* Module 17: Inventory and Asset Management (School Admin / Boss) */}
        <Route path="/inventory-dashboard" element={<SchoolProtected Component={InventoryDashboard} />} />
        <Route path="/inventory-list" element={<SchoolProtected Component={InventoryList} />} />
        <Route path="/inventory-item-edit" element={<SchoolProtected Component={AddEditItem} />} />
        <Route path="/stock-movements" element={<SchoolProtected Component={StockMovements} />} />
        <Route path="/supplier-management" element={<SchoolProtected Component={SupplierManagement} />} />
        <Route path="/purchase-requests" element={<SchoolProtected Component={PurchaseRequests} />} />
        <Route path="/asset-register" element={<SchoolProtected Component={AssetRegister} />} />
        <Route path="/maintenance-records" element={<SchoolProtected Component={MaintenanceRecords} />} />
        <Route path="/inventory-reports" element={<SchoolProtected Component={InventoryReports} />} />

        {/* Module 18: Communication and Notifications */}
        <Route path="/announcements" element={<RoleProtected Component={Announcements} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/compose-message" element={<RoleProtected Component={ComposeMessage} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/notification-centre" element={<RoleProtected Component={NotificationCentre} allowedRoles={TEACHER_AND_ADMIN} defaultRole="Staff / Teacher" />} />
        <Route path="/email-notifications" element={<SchoolProtected Component={EmailNotifications} />} />
        <Route path="/sms-notifications" element={<SchoolProtected Component={SMSNotifications} />} />
        <Route path="/notification-templates" element={<SchoolProtected Component={NotificationTemplates} />} />
        <Route path="/communication-history" element={<SchoolProtected Component={CommunicationHistory} />} />

        {/* Module 19: Reports and Analytics (School Admin / Boss) */}
        <Route path="/enrollment-reports" element={<SchoolProtected Component={EnrollmentReports} />} />
        <Route path="/attendance-analytics-reports" element={<SchoolProtected Component={AttendanceAnalyticsReports} />} />
        <Route path="/academic-reports" element={<SchoolProtected Component={AcademicReports} />} />
        <Route path="/fee-collection-reports" element={<SchoolProtected Component={FeeCollectionReports} />} />
        <Route path="/outstanding-fees-reports" element={<SchoolProtected Component={OutstandingFeesReports} />} />
        <Route path="/staff-reports" element={<SchoolProtected Component={StaffReports} />} />
        <Route path="/admissions-analytics-reports" element={<SchoolProtected Component={AdmissionsAnalyticsReports} />} />
        <Route path="/custom-report-builder" element={<SchoolProtected Component={CustomReportBuilder} />} />
        <Route path="/export-centre" element={<SchoolProtected Component={ExportCentre} />} />

        {/* Module 20: System Settings, Security and Audit (School Admin / Boss) */}
        <Route path="/system-school-settings" element={<SchoolProtected Component={SystemSchoolSettings} />} />
        <Route path="/role-permission-settings" element={<SchoolProtected Component={RolePermissionSettings} />} />
        <Route path="/security-settings" element={<SchoolProtected Component={SecuritySettings} />} />
        <Route path="/login-history" element={<SchoolProtected Component={LoginHistory} />} />
        <Route path="/audit-logs" element={<SchoolProtected Component={AuditLogs} />} />
        <Route path="/integration-settings" element={<SchoolProtected Component={IntegrationSettings} />} />
        <Route path="/import-export-jobs" element={<SchoolProtected Component={ImportExportJobs} />} />
        <Route path="/backup-status" element={<SchoolProtected Component={BackupStatus} />} />
        <Route path="/system-health" element={<SchoolProtected Component={SystemHealth} />} />
        <Route path="/data-management" element={<SchoolProtected Component={DataManagement} />} />
      </Routes>
  );
}

/**
 * SessionSecurityMonitor:
 * Automatically locks the active authenticated session and returns to /login
 * when the user leaves the website (tab hidden / pagehide) or becomes inactive.
 */
function SessionSecurityMonitor() {
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(() => getAuthSession());
  const [warningSeconds, setWarningSeconds] = useState(null);
  const latestPathRef = useRef(`${location.pathname}${location.search}`);
  const lastThrottleRef = useRef(0);

  useEffect(() => {
    latestPathRef.current = `${location.pathname}${location.search}`;
  }, [location.pathname, location.search]);

  useEffect(() => {
    const syncSession = () => setSession(getAuthSession());
    window.addEventListener("authSessionChanged", syncSession);
    window.addEventListener("authSessionLocked", syncSession);
    window.addEventListener("storage", syncSession);
    return () => {
      window.removeEventListener("authSessionChanged", syncSession);
      window.removeEventListener("authSessionLocked", syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setWarningSeconds(null);
      return;
    }

    recordSessionActivity();

    const triggerLock = (reason) => {
      const active = getAuthSession();
      if (!active) return;

      const currentPath = latestPathRef.current;
      const isAuthPage =
        currentPath.startsWith("/login") ||
        currentPath.startsWith("/school-login") ||
        currentPath.startsWith("/platform-login");

      const lockInfo = lockSession(reason, isAuthPage ? null : currentPath);
      setSession(null);
      setWarningSeconds(null);

      const loginRole = lockInfo.loginRole || ROLE_TO_LOGIN_TAB[active.role] || "Student";
      const params = new URLSearchParams();
      params.set("locked", reason);
      params.set("role", loginRole);
      if (lockInfo.redirectPath && !lockInfo.redirectPath.startsWith("/login")) {
        params.set("redirect", lockInfo.redirectPath);
      }
      navigate(`/login?${params.toString()}`, { replace: true });
    };

    const handleActivity = () => {
      const now = Date.now();
      if (now - lastThrottleRef.current < 800) return;
      lastThrottleRef.current = now;
      recordSessionActivity(now);
      setWarningSeconds((prev) => (prev !== null ? null : prev));
    };

    const activityEvents = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "click",
      "pointerdown",
    ];
    activityEvents.forEach((evt) =>
      window.addEventListener(evt, handleActivity, { passive: true })
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        triggerLock("left");
      }
    };

    const handlePageHide = () => {
      const active = getAuthSession();
      if (active) {
        lockSession("left", latestPathRef.current);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    const idleInterval = setInterval(() => {
      const active = getAuthSession();
      if (!active) {
        triggerLock("inactive");
        return;
      }

      const remaining = getSessionIdleRemainingMs(INACTIVITY_TIMEOUT_MS);
      if (remaining <= 0) {
        triggerLock("inactive");
      } else if (remaining <= INACTIVITY_WARNING_MS) {
        setWarningSeconds(Math.ceil(remaining / 1000));
      } else {
        setWarningSeconds((prev) => (prev !== null ? null : prev));
      }
    }, 1000);

    return () => {
      clearInterval(idleInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      activityEvents.forEach((evt) =>
        window.removeEventListener(evt, handleActivity)
      );
    };
  }, [session?.userId, session?.role, navigate]);

  if (!session || warningSeconds === null) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        zIndex: 99999,
        maxWidth: "380px",
        background: "rgba(15, 23, 42, 0.96)",
        border: "1px solid rgba(245, 158, 11, 0.65)",
        borderRadius: "14px",
        padding: "14px 18px",
        color: "#fef3c7",
        boxShadow: "0 14px 36px rgba(0, 0, 0, 0.55)",
        backdropFilter: "blur(12px)",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ fontWeight: 700, fontSize: "13.5px", marginBottom: "6px" }}>
        ⏱️ Inactivity Auto-Lock in {warningSeconds}s
      </div>
      <div style={{ fontSize: "12.5px", color: "#cbd5e1", marginBottom: "10px", lineHeight: 1.45 }}>
        Your portal will lock and return to the login screen due to inactivity.
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          type="button"
          onClick={() => {
            recordSessionActivity();
            setWarningSeconds(null);
          }}
          style={{
            flex: 1,
            background: "#4f46e5",
            color: "#ffffff",
            border: "none",
            borderRadius: "8px",
            padding: "7px 12px",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Stay Signed In
        </button>
        <button
          type="button"
          onClick={() => {
            lockSession("inactive", latestPathRef.current);
            setSession(null);
            setWarningSeconds(null);
            navigate("/login?locked=inactive", { replace: true });
          }}
          style={{
            background: "rgba(239, 68, 68, 0.2)",
            color: "#fca5a5",
            border: "1px solid rgba(239, 68, 68, 0.45)",
            borderRadius: "8px",
            padding: "7px 12px",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Lock Now
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <SchoolTenantProvider>
        <SessionSecurityMonitor />
        <TenantScopedRoutes />
      </SchoolTenantProvider>
    </BrowserRouter>
  );
}

export default App;