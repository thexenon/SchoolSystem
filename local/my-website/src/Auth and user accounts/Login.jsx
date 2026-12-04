import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import profile from "../assets/Screenshot From 2026-09-19 18-38-18.png";
import "./header.css";
import SpinningWordsBackground from "../components/SpinningWordsBackground";
import {
  getSchoolAdmins,
  authenticateSchoolAdmin,
} from "../Platform Administration/schoolAdminAuth";
import {
  setAuthSession,
  getAuthSession,
  logoutAllAuth,
  ROLE_LABELS,
  getHomeRouteForSession,
  consumeLockInfo,
} from "./authSession";
import { PORTAL_STUDENTS, saveActiveStudent } from "../Student Portal/studentPortalData";
import { INITIAL_PARENTS, LINKED_CHILDREN, saveActiveParent, saveActiveChildId } from "../Parent and Guardian Portal/parentData";

const THEMES = [
  { id: "indigo", name: "Midnight Indigo", bg: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)", isDark: true },
  { id: "slate", name: "Modern Dark", bg: "linear-gradient(135deg, #18181b 0%, #27272a 50%, #09090b 100%)", isDark: true },
  { id: "emerald", name: "Emerald Forest", bg: "linear-gradient(135deg, #022c22 0%, #064e3b 50%, #0f172a 100%)", isDark: true },
  { id: "light", name: "Soft Cloud", bg: "linear-gradient(135deg, #e0e7ff 0%, #f1f5f9 50%, #e2e8f0 100%)", isDark: false },
];

export const SAMPLE_STUDENTS = [
  { id: "STU-SMIA-002", schoolId: "SCH-001", schoolName: "St. Mary International Academy", name: "Kwame Mensah", email: "k.mensah@student.school.edu", password: "Student@2026", grade: "Grade 11-A (Science)", rollNumber: "11A-04", feesBalance: "GH₵0.00" },
  { id: "STU-SMIA-001", schoolId: "SCH-001", schoolName: "St. Mary International Academy", name: "Elena Rostova", email: "e.rostova@student.school.edu", password: "Student@2026", grade: "Grade 11-A (Advanced)", rollNumber: "11A-01", feesBalance: "GH₵0.00" },
  { id: "STU-OAK-001", schoolId: "SCH-002", schoolName: "Oakridge High School", name: "Kofi Annan Jr.", email: "k.annan.jr@oakridge.edu.gh", password: "Student@2026", grade: "Form 3 Science Alpha", rollNumber: "OAK-3A-01", feesBalance: "GH₵0.00" },
  { id: "STU-GW-001", schoolId: "SCH-003", schoolName: "Greenwood Preparatory", name: "Esi Badu", email: "e.badu@greenwood.edu.gh", password: "Student@2026", grade: "Grade 9 Alpha", rollNumber: "GW-9A-03", feesBalance: "GH₵0.00" },
];

export const SAMPLE_PARENTS = [
  { id: "PAR-2026-001", schoolId: "SCH-001", schoolName: "St. Mary International Academy", name: "Mr. Dmitri Rostov", email: "d.rostov@academyparent.com", password: "Parent@2026", childrenSummary: "Elena Rostova, Dmitri Rostov Jr." },
  { id: "PAR-2026-002", schoolId: "SCH-001", schoolName: "St. Mary International Academy", name: "Nana Osei Serwaa", email: "n.serwaa@academyparent.com", password: "Parent@2026", childrenSummary: "Ama Serwaa" },
  { id: "PAR-OAK-001", schoolId: "SCH-002", schoolName: "Oakridge High School", name: "Mr. Kofi Annan Sr.", email: "k.annan@oakridgeparent.gh", password: "Parent@2026", childrenSummary: "Kofi Annan Jr." },
  { id: "PAR-GW-001", schoolId: "SCH-003", schoolName: "Greenwood Preparatory", name: "Mrs. Efua Badu", email: "efua.badu@gmail.com", password: "Parent@2026", childrenSummary: "Esi Badu" },
];

export const SAMPLE_TEACHERS = [
  { id: "TCH-2026-102", schoolId: "SCH-001", schoolName: "St. Mary International Academy", name: "Mrs. Sarah Jenkins", email: "s.jenkins@faculty.school.edu", password: "Teacher@2026", dept: "Science & Chemistry", title: "Senior Chemistry Faculty" },
  { id: "TCH-GH-101", schoolId: "SCH-001", schoolName: "St. Mary International Academy", name: "Mr. Kofi Annan", email: "k.annan@faculty.school.edu", password: "Teacher@2026", dept: "Physics & Robotics", title: "Head of Physics & Robotics" },
  { id: "STF-OAK-102", schoolId: "SCH-002", schoolName: "Oakridge High School", name: "Mr. Mensah", email: "mensah@oakridge.edu.gh", password: "Teacher@2026", dept: "Oakridge Sciences & Engineering", title: "IB Physics Master" },
  { id: "STF-GW-102", schoolId: "SCH-003", schoolName: "Greenwood Preparatory", name: "Miss Owusu", email: "owusu@greenwood.edu.gh", password: "Teacher@2026", dept: "Greenwood Core Studies", title: "Senior Mathematics Tutor" },
];

function Login({ onNavigate, onSuccess, defaultRole, redirectTo, gateReason }) {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const queryRole = queryParams.get("role");
  const queryRedirect = queryParams.get("redirect");
  const queryLocked = queryParams.get("locked");

  const resolvedDefaultRole = defaultRole || queryRole || "Student";
  const resolvedRedirect = redirectTo || queryRedirect || null;

  const getLockedMessage = (reason) => {
    if (reason === "left") {
      return "🔒 Security Lock: Your session was locked because you left the website or switched away. Please sign in again to unlock.";
    }
    if (reason === "inactive") {
      return "⏱️ Security Lock: Your session was locked due to inactivity. Please sign in again to continue.";
    }
    return null;
  };

  const [activeTheme, setActiveTheme] = useState(THEMES[0]);
  const [role, setRole] = useState(resolvedDefaultRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState(() => {
    const lockMsg = getLockedMessage(queryLocked);
    if (lockMsg) return { message: lockMsg, type: "error" };
    if (gateReason) return { message: gateReason, type: "error" };
    return null;
  });
  const [schoolAdminsList, setSchoolAdminsList] = useState(() => getSchoolAdmins());
  const [existingSession, setExistingSession] = useState(() => getAuthSession());

  useEffect(() => {
    setSchoolAdminsList(getSchoolAdmins());
    setExistingSession(getAuthSession());
    const lockInfo = consumeLockInfo();
    const lockReason = queryLocked || lockInfo?.reason;
    const lockMsg = getLockedMessage(lockReason);
    if (lockMsg) {
      setAlert({ message: lockMsg, type: "error" });
      if (!queryRole && lockInfo?.loginRole) {
        setRole(lockInfo.loginRole);
      }
    }
  }, [location.search, queryLocked, queryRole]);

  useEffect(() => {
    if (defaultRole || queryRole) {
      setRole(defaultRole || queryRole);
    }
  }, [defaultRole, queryRole]);

  const handleThemeChange = (theme) => {
    setActiveTheme(theme);
    document.body.style.background = theme.bg;
  };

  const handleSignOutCurrent = () => {
    logoutAllAuth();
    setExistingSession(null);
    setAlert({ message: "Signed out cleanly. Choose your role and sign in below.", type: "success" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAlert(null);

    if (!email.trim() || !password.trim()) {
      setAlert({ message: "Please fill in all required fields.", type: "error" });
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setAlert({ message: "Passwords do not match!", type: "error" });
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const emailNorm = email.trim().toLowerCase();
      const passNorm = password.trim();
      const userIdentifier = email.split("@")[0];

      if (isRegister) {
        setAlert({
          message: `Account created successfully for ${email} as ${role}! Please sign in.`,
          type: "success",
        });
        setIsRegister(false);
        setPassword("");
        setConfirmPassword("");
        return;
      }

      // 1. Multi-School Platform Super Admin
      const isPlatformAdmin =
        (emailNorm.includes("platform") || emailNorm === "admin@platform.schoolhub.net") &&
        (passNorm === "Platform@2026" || passNorm === "Admin@2026");

      if (isPlatformAdmin || (role === "Administrator" && passNorm === "Platform@2026")) {
        const session = setAuthSession(
          {
            role: "platform_admin",
            userId: "PLAT-BOSS-01",
            fullName: "Multi-School Platform Super Admin",
            email: email.trim(),
            schoolId: "SCH-001",
            schoolName: "St. Mary International Academy",
          },
          rememberMe
        );
        localStorage.setItem("show_daily_quote_popup", "true");
        setAlert({
          message: `👑 Platform Super Admin Authenticated! Redirecting...`,
          type: "success",
        });
        setTimeout(() => {
          if (onSuccess) onSuccess(session);
          else if (onNavigate) onNavigate(resolvedRedirect ? resolvedRedirect.replace(/^\//, "") : "platform-dashboard");
        }, 500);
        return;
      }

      // 2. Student Role Sign In
      if (role === "Student") {
        const matched = SAMPLE_STUDENTS.find(
          (s) => s.email.toLowerCase() === emailNorm || s.id.toLowerCase() === emailNorm
        );

        if (!matched) {
          setAlert({
            message: "Student account not found for this email. Use the Student quick-selector above or check your school email.",
            type: "error",
          });
          return;
        }

        if (passNorm !== matched.password) {
          setAlert({
            message: `Invalid password for ${matched.name}. Demo password is: ${matched.password}`,
            type: "error",
          });
          return;
        }

        const portalMatch = PORTAL_STUDENTS.find((s) => s.id === matched.id);
        const studentObj = portalMatch || {
          id: matched.id,
          schoolId: matched.schoolId,
          fullName: matched.name,
          firstName: matched.name.split(" ")[0],
          lastName: matched.name.split(" ").slice(1).join(" ") || "Student",
          email: matched.email,
          grade: matched.grade,
          section: matched.grade,
          rollNumber: matched.rollNumber,
          campus: `${matched.schoolName} Campus`,
          feesBalance: matched.feesBalance,
          attendancePct: 99,
          gpa: "3.92",
          schoolName: matched.schoolName,
        };

        const session = setAuthSession(
          {
            role: "student",
            userId: studentObj.id,
            fullName: studentObj.fullName,
            email: studentObj.email,
            schoolId: matched.schoolId,
            schoolName: matched.schoolName,
          },
          rememberMe
        );
        localStorage.setItem("active_student_user", JSON.stringify(studentObj));
        saveActiveStudent(studentObj, matched.schoolId);
        localStorage.setItem("show_daily_quote_popup", "true");

        setAlert({
          message: `✓ Verified Student (${matched.schoolName}): Welcome ${studentObj.fullName}! Entering Student Portal...`,
          type: "success",
        });
        setTimeout(() => {
          if (onSuccess) onSuccess(session);
          else if (onNavigate) onNavigate(resolvedRedirect ? resolvedRedirect.replace(/^\//, "") : "student-portal");
        }, 600);
        return;
      }

      // 3. Parent / Guardian Role Sign In
      if (role === "Parent / Guardian") {
        const matchedSample = SAMPLE_PARENTS.find(
          (p) => p.email.toLowerCase() === emailNorm || p.id.toLowerCase() === emailNorm
        );

        if (!matchedSample) {
          setAlert({
            message: "Parent/Guardian account not found. Use the Parent quick-selector above or check your registered guardian email.",
            type: "error",
          });
          return;
        }

        if (passNorm !== matchedSample.password) {
          setAlert({
            message: `Invalid password for ${matchedSample.name}. Demo password is: ${matchedSample.password}`,
            type: "error",
          });
          return;
        }

        const parentRecord =
          INITIAL_PARENTS.find((p) => p.id === matchedSample.id) || {
            id: matchedSample.id,
            schoolId: matchedSample.schoolId,
            fullName: matchedSample.name,
            email: matchedSample.email,
            linkedStudentIds: [],
          };

        const childMatch = LINKED_CHILDREN.find(
          (c) => (c.schoolId || "SCH-001") === matchedSample.schoolId && parentRecord.linkedStudentIds?.includes(c.id)
        );

        const session = setAuthSession(
          {
            role: "parent",
            userId: parentRecord.id,
            fullName: parentRecord.fullName,
            email: parentRecord.email,
            schoolId: matchedSample.schoolId,
            schoolName: matchedSample.schoolName,
          },
          rememberMe
        );
        localStorage.setItem("active_parent_auth_user", JSON.stringify(parentRecord));
        saveActiveParent(parentRecord, matchedSample.schoolId);
        if (childMatch) {
          saveActiveChildId(childMatch.id, matchedSample.schoolId);
        }
        localStorage.setItem("show_daily_quote_popup", "true");

        setAlert({
          message: `✓ Verified Guardian (${matchedSample.schoolName}): Welcome ${parentRecord.fullName}! Entering Parent Portal...`,
          type: "success",
        });
        setTimeout(() => {
          if (onSuccess) onSuccess(session);
          else if (onNavigate) onNavigate(resolvedRedirect ? resolvedRedirect.replace(/^\//, "") : "parent-dashboard");
        }, 600);
        return;
      }

      // 4. Teacher / Faculty Role Sign In
      if (role === "Staff / Teacher") {
        const matched = SAMPLE_TEACHERS.find(
          (t) => t.email.toLowerCase() === emailNorm || t.id.toLowerCase() === emailNorm
        );

        if (!matched) {
          setAlert({
            message: "Faculty account not found. Use the Teacher quick-selector above or check your staff email.",
            type: "error",
          });
          return;
        }

        if (passNorm !== matched.password) {
          setAlert({
            message: `Invalid password for ${matched.name}. Demo password is: ${matched.password}`,
            type: "error",
          });
          return;
        }

        const teacherObj = {
          id: matched.id,
          schoolId: matched.schoolId,
          schoolName: matched.schoolName,
          name: matched.name,
          email: matched.email,
          title: matched.title,
          dept: matched.dept,
          campus: `${matched.schoolName} Campus`,
          classes: ["Grade 11-A", "Grade 10-B", "Grade 12-A"],
          totalStudents: 94,
          periodsToday: 4,
        };

        const session = setAuthSession(
          {
            role: "teacher",
            userId: teacherObj.id,
            fullName: teacherObj.name,
            email: teacherObj.email,
            schoolId: matched.schoolId,
            schoolName: matched.schoolName,
          },
          rememberMe
        );
        localStorage.setItem("active_teacher_user", JSON.stringify(teacherObj));
        localStorage.setItem("show_daily_quote_popup", "true");

        setAlert({
          message: `✓ Verified Faculty (${matched.schoolName}): Welcome ${teacherObj.name}! Entering Teacher Portal...`,
          type: "success",
        });
        setTimeout(() => {
          if (onSuccess) onSuccess(session);
          else if (onNavigate) onNavigate(resolvedRedirect ? resolvedRedirect.replace(/^\//, "") : "teacher-portal");
        }, 600);
        return;
      }

      // 5. School Administrator Role Sign In
      const schoolAuth = authenticateSchoolAdmin(email, password);
      if (schoolAuth.success) {
        const a = schoolAuth.admin;
        const resolvedRole = schoolAuth.isPlatformBoss ? "platform_admin" : "school_admin";
        const session = setAuthSession(
          {
            role: resolvedRole,
            userId: a.id,
            fullName: a.adminName,
            email: a.email,
            schoolId: a.schoolId,
            schoolName: a.schoolName,
          },
          rememberMe
        );
        localStorage.setItem("show_daily_quote_popup", "true");
        setAlert({
          message: `✓ Verified ${ROLE_LABELS[resolvedRole]} for ${a.schoolName} (${a.adminName})! Redirecting...`,
          type: "success",
        });
        setTimeout(() => {
          if (onSuccess) onSuccess(session);
          else if (onNavigate) {
            onNavigate(
              resolvedRedirect
                ? resolvedRedirect.replace(/^\//, "")
                : schoolAuth.isPlatformBoss
                ? "platform-dashboard"
                : "school-dashboard"
            );
          }
        }, 600);
        return;
      }

      const matchedAdmin = schoolAdminsList.find(
        (a) => a.email.toLowerCase() === emailNorm
      );
      if (matchedAdmin) {
        setAlert({
          message: `Authentication failed: Incorrect password for ${matchedAdmin.schoolName}. Password is: ${matchedAdmin.password}`,
          type: "error",
        });
      } else {
        setAlert({
          message: `Authentication failed for ${userIdentifier}: Invalid credentials for ${role}. Select a demo account above or verify your password.`,
          type: "error",
        });
      }
    }, 500);
  };

  const handleForgotPasswordClick = (e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate("forgot-password");
    }
  };

  return (
    <div className={`header-page-container ${activeTheme.isDark ? "theme-dark" : "theme-light"}`}>
      <SpinningWordsBackground speed="slow" />

      <header className="header-card">
        {/* Top bar with theme changer & register toggle */}
        <div className="header-top-bar">
          <div className="theme-selector" title="Change Background Colour">
            <span className="theme-label">Theme:</span>
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`theme-dot ${activeTheme.id === theme.id ? "active" : ""}`}
                style={{ background: theme.bg }}
                onClick={() => handleThemeChange(theme)}
                title={`Switch to ${theme.name}`}
              />
            ))}
          </div>

          <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
            <a
              className="register"
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                if (onNavigate) onNavigate("home");
              }}
            >
              ← SCHOOL HUB
            </a>
            <a
              className="register"
              href="#register"
              onClick={(e) => {
                e.preventDefault();
                setIsRegister(!isRegister);
                setAlert(null);
              }}
            >
              {isRegister ? "ALREADY HAVE AN ACCOUNT? SIGN IN" : "REGISTER HERE"}
            </a>
          </div>
        </div>

        {/* Website & Portal Title */}
        <h1 className="h1">School Management System</h1>

        {/* Active Signed-In Session Notice */}
        {existingSession && (
          <div
            style={{
              background: "rgba(16, 185, 129, 0.14)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              borderRadius: "10px",
              padding: "10px 14px",
              marginBottom: "14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              fontSize: "12px",
              color: "#d1fae5",
            }}
          >
            <div>
              Signed in as <strong>{existingSession.fullName}</strong> ({ROLE_LABELS[existingSession.role]}) •{" "}
              <span style={{ color: "#6ee7b7" }}>{existingSession.schoolName} ({existingSession.schoolId})</span>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate(getHomeRouteForSession(existingSession).replace(/^\//, ""))}
                style={{
                  background: "#10b981",
                  color: "#022c22",
                  border: "none",
                  borderRadius: "6px",
                  padding: "5px 10px",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: "11px",
                }}
              >
                Open My Portal →
              </button>
              <button
                type="button"
                onClick={handleSignOutCurrent}
                style={{
                  background: "rgba(239, 68, 68, 0.2)",
                  color: "#fca5a5",
                  border: "1px solid rgba(239, 68, 68, 0.4)",
                  borderRadius: "6px",
                  padding: "5px 10px",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: "11px",
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Alert Notification */}
        {alert && (
          <div className={`alert-banner ${alert.type}`}>
            <span>{alert.type === "success" ? "✓ " : "⚠ "}</span>
            <span>{alert.message}</span>
            <button
              type="button"
              className="alert-close"
              onClick={() => setAlert(null)}
            >
              ×
            </button>
          </div>
        )}

        {/* Side-by-side header content */}
        <div className="header-content">
          <div className="image-wrapper">
            <img className="img" src={profile} alt="School Portal" />
          </div>

          <nav className="login-nav">
            <form onSubmit={handleSubmit} className="login-form">
              <h2 className="form-heading">
                {isRegister ? "CREATE ACCOUNT" : "SIGN IN"}
              </h2>
              <p className="form-subtext">
                {isRegister
                  ? "Register for your school portal account"
                  : "Sign in as Student, Parent, Teacher, or Admin to access portals within your scope"}
              </p>

              {/* 4 Role Selection Tabs */}
              <div className="role-tabs" style={{ flexWrap: "wrap" }}>
                {["Student", "Parent / Guardian", "Staff / Teacher", "Administrator"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`role-tab ${role === r ? "active" : ""}`}
                    onClick={() => {
                      setRole(r);
                      setEmail("");
                      setPassword("");
                      setAlert(null);
                    }}
                  >
                    {r === "Student"
                      ? "🎓 Student"
                      : r === "Parent / Guardian"
                      ? "👨‍👩‍👧 Parent"
                      : r === "Staff / Teacher"
                      ? "👨‍🏫 Teacher"
                      : "🛡️ Admin"}
                  </button>
                ))}
              </div>

              {/* 1. STUDENT QUICK-SELECTOR */}
              {role === "Student" && !isRegister && (
                <div
                  style={{
                    background: "rgba(14, 165, 233, 0.12)",
                    border: "1px solid rgba(14, 165, 233, 0.35)",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    marginBottom: "16px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#38bdf8", textTransform: "uppercase" }}>
                      🎓 Quick-Select Student (Multi-School)
                    </span>
                    <span style={{ fontSize: "10px", color: "#7dd3fc" }}>
                      Pass: Student@2026
                    </span>
                  </div>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      background: "rgba(15, 23, 42, 0.95)",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                      borderRadius: "6px",
                      color: "#f1f5f9",
                      fontSize: "12px",
                      cursor: "pointer",
                      outline: "none",
                    }}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const s = SAMPLE_STUDENTS.find((item) => item.id === e.target.value);
                      if (s) {
                        setEmail(s.email);
                        setPassword(s.password);
                        setAlert({
                          type: "success",
                          message: `Loaded Student: ${s.name} [${s.schoolName}]! Click 'Sign In' to enter Student Portal.`,
                        });
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      -- Select Student to Auto-fill --
                    </option>
                    {SAMPLE_STUDENTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        [{s.schoolId}] {s.name} — {s.grade} ({s.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* 2. PARENT QUICK-SELECTOR */}
              {role === "Parent / Guardian" && !isRegister && (
                <div
                  style={{
                    background: "rgba(245, 158, 11, 0.12)",
                    border: "1px solid rgba(245, 158, 11, 0.35)",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    marginBottom: "16px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#fbbf24", textTransform: "uppercase" }}>
                      👨‍👩‍👧 Quick-Select Parent / Guardian (Multi-School)
                    </span>
                    <span style={{ fontSize: "10px", color: "#fde68a" }}>
                      Pass: Parent@2026
                    </span>
                  </div>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      background: "rgba(15, 23, 42, 0.95)",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                      borderRadius: "6px",
                      color: "#f1f5f9",
                      fontSize: "12px",
                      cursor: "pointer",
                      outline: "none",
                    }}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const p = SAMPLE_PARENTS.find((item) => item.id === e.target.value);
                      if (p) {
                        setEmail(p.email);
                        setPassword(p.password);
                        setAlert({
                          type: "success",
                          message: `Loaded Parent: ${p.name} [${p.schoolName}] • Wards: ${p.childrenSummary}`,
                        });
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      -- Select Parent / Guardian to Auto-fill --
                    </option>
                    {SAMPLE_PARENTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.schoolId}] {p.name} — Wards: {p.childrenSummary}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* 3. TEACHER QUICK-SELECTOR */}
              {role === "Staff / Teacher" && !isRegister && (
                <div
                  style={{
                    background: "rgba(16, 185, 129, 0.12)",
                    border: "1px solid rgba(16, 185, 129, 0.35)",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    marginBottom: "16px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#34d399", textTransform: "uppercase" }}>
                      👨‍🏫 Quick-Select Teacher / Faculty (Multi-School)
                    </span>
                    <span style={{ fontSize: "10px", color: "#6ee7b7" }}>
                      Pass: Teacher@2026
                    </span>
                  </div>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      background: "rgba(15, 23, 42, 0.95)",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                      borderRadius: "6px",
                      color: "#f1f5f9",
                      fontSize: "12px",
                      cursor: "pointer",
                      outline: "none",
                    }}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const t = SAMPLE_TEACHERS.find((item) => item.id === e.target.value);
                      if (t) {
                        setEmail(t.email);
                        setPassword(t.password);
                        setAlert({
                          type: "success",
                          message: `Loaded Teacher: ${t.name} [${t.schoolName}]! Click 'Sign In' to enter Teacher Portal.`,
                        });
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      -- Select Teacher to Auto-fill --
                    </option>
                    {SAMPLE_TEACHERS.map((t) => (
                      <option key={t.id} value={t.id}>
                        [{t.schoolId}] {t.name} — {t.dept}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* 4. ADMINISTRATOR QUICK-SELECTOR */}
              {role === "Administrator" && !isRegister && (
                <div
                  style={{
                    background: "rgba(99, 102, 241, 0.12)",
                    border: "1px solid rgba(99, 102, 241, 0.3)",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "6px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#c7d2fe",
                        textTransform: "uppercase",
                      }}
                    >
                      🏫 Quick-Select School or Platform Admin
                    </span>
                    <span style={{ fontSize: "10px", color: "#818cf8" }}>
                      Tenant-Scoped
                    </span>
                  </div>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      background: "rgba(15, 23, 42, 0.9)",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                      borderRadius: "6px",
                      color: "#f1f5f9",
                      fontSize: "12px",
                      cursor: "pointer",
                      outline: "none",
                    }}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      if (e.target.value === "PLAT-BOSS") {
                        setEmail("admin@platform.schoolhub.net");
                        setPassword("Platform@2026");
                        setAlert({
                          type: "success",
                          message: "👑 Loaded Platform Super Admin credentials (Multi-School Boss)!",
                        });
                        return;
                      }
                      const admin = schoolAdminsList.find((a) => a.id === e.target.value);
                      if (admin) {
                        setEmail(admin.email);
                        setPassword(admin.password);
                        setAlert({
                          type: "success",
                          message: `Loaded ${admin.schoolName} Admin (${admin.email})!`,
                        });
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      -- Select Admin Account to Auto-fill --
                    </option>
                    <option value="PLAT-BOSS">
                      👑 [PLATFORM BOSS] Multi-School Super Admin (admin@platform.schoolhub.net)
                    </option>
                    {schoolAdminsList.map((a) => (
                      <option key={a.id} value={a.id}>
                        [{a.schoolId}] {a.schoolName} ({a.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Email / Identifier Field */}
              <div className="form-field">
                <label className="form-label">
                  {role === "Student"
                    ? "Student Email or ID"
                    : role === "Parent / Guardian"
                    ? "Guardian Email or ID"
                    : role === "Staff / Teacher"
                    ? "Faculty Email or Staff ID"
                    : "Administrator Email"}
                </label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      role === "Student"
                        ? "e.g. k.mensah@student.school.edu"
                        : role === "Parent / Guardian"
                        ? "e.g. d.rostov@academyparent.com"
                        : role === "Staff / Teacher"
                        ? "e.g. s.jenkins@faculty.school.edu"
                        : "e.g. admin@stmarys.edu"
                    }
                    required
                  />
                </div>
              </div>

              {/* Password Field with Eye Toggle */}
              <div className="form-field">
                <label className="form-label">Password</label>
                <div className="input-wrapper">
                  <input
                    className="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "👁️" : "🙈"}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              {isRegister && (
                <div className="form-field">
                  <label className="form-label">Confirm Password</label>
                  <div className="input-wrapper">
                    <input
                      className="password"
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Remember Me and Forgot Password row */}
              {!isRegister && (
                <div className="checkbox-row">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    Remember my device
                  </label>
                  <a
                    href="#forgot-password"
                    className="forgot-link"
                    onClick={handleForgotPasswordClick}
                  >
                    FORGET PASSWORD?
                  </a>
                </div>
              )}

              {/* Submit Button */}
              <button className="submit" type="submit" disabled={isLoading}>
                {isLoading
                  ? isRegister ? "Creating Account..." : "Signing in..."
                  : isRegister ? "Sign Up" : `Sign In to ${role} Portal`}
              </button>

              {/* Scope Enforcement Notice */}
              <div
                style={{
                  marginTop: "14px",
                  paddingTop: "12px",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  fontSize: "11px",
                  color: "#94a3b8",
                  textAlign: "center",
                  lineHeight: 1.5,
                }}
              >
                🔒 Strict Role & School Isolation: signing in grants access strictly to portals within your role and assigned school.
              </div>

              {/* IT Helpdesk Contact */}
              <div className="helpdesk-footer">
                Need assistance? Contact{" "}
                <a href="mailto:support@school.edu">IT Helpdesk</a>
                <div style={{ marginTop: "10px", fontSize: "12px", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "10px" }}>
                  <a
                    href="#platform"
                    onClick={(e) => {
                      e.preventDefault();
                      if (onNavigate) onNavigate("platform-login");
                    }}
                    style={{ color: "#818cf8", textDecoration: "none", fontWeight: 600 }}
                  >
                    🌐 Multi-School Platform Admin Gateway →
                  </a>
                </div>
              </div>
            </form>
          </nav>
        </div>
      </header>
    </div>
  );
}

export default Login;
