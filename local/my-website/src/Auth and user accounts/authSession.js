// Centralized Role & School-Scoped Session Auth Service
import {
  switchActiveSchool,
  getActiveSchoolAdmin,
  isPlatformAdminAuthenticated,
  isSchoolAdminAuthenticated,
} from "../Platform Administration/schoolAdminAuth.js";

const SESSION_KEY = "active_auth_session";
const TAB_ALIVE_KEY = "auth_tab_active";
const LAST_ACTIVITY_KEY = "auth_last_activity";
const LOCK_INFO_KEY = "auth_lock_info";

// Auto-lock after 2 minutes of inactivity (warn at 15 seconds remaining)
export const INACTIVITY_TIMEOUT_MS = 2 * 60 * 1000;
export const INACTIVITY_WARNING_MS = 15 * 1000;

export const ROLE_LABELS = {
  platform_admin: "Platform Super Admin",
  school_admin: "School Administrator",
  teacher: "Teacher / Faculty",
  student: "Student",
  parent: "Parent / Guardian",
};

export const ROLE_TO_LOGIN_TAB = {
  platform_admin: "Administrator",
  school_admin: "Administrator",
  teacher: "Staff / Teacher",
  student: "Student",
  parent: "Parent / Guardian",
};

export const ROLE_HOME_ROUTES = {
  platform_admin: "/platform-dashboard",
  school_admin: "/school-dashboard",
  teacher: "/teacher-portal",
  student: "/student-dashboard",
  parent: "/parent-dashboard",
};

/**
 * Retrieve the currently authenticated session, or null if not logged in,
 * tab was closed/reopened, or inactivity threshold was exceeded.
 */
export function getAuthSession() {
  try {
    // If tab-scoped alive marker is missing, any leftover storage is from a closed/left visit
    if (typeof sessionStorage !== "undefined" && sessionStorage.getItem(TAB_ALIVE_KEY) !== "1") {
      clearAuthFlagsOnly();
      return null;
    }

    // Enforce inactivity expiry even if timer callbacks were throttled in background
    if (isSessionExpired()) {
      clearAuthFlagsOnly();
      return null;
    }

    const raw =
      sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.role) return parsed;
    }

    // Backwards-compatible reconstruction from legacy auth keys
    if (isPlatformAdminAuthenticated()) {
      const admin = getActiveSchoolAdmin();
      return {
        role: "platform_admin",
        userId: "PLAT-BOSS-01",
        fullName: "Multi-School Platform Super Admin",
        email: "admin@platform.schoolhub.net",
        schoolId: admin?.schoolId || "SCH-001",
        schoolName: admin?.schoolName || "St. Mary International Academy",
      };
    }

    if (isSchoolAdminAuthenticated()) {
      const admin = getActiveSchoolAdmin();
      return {
        role: "school_admin",
        userId: admin?.id || "SADM-001",
        fullName: admin?.adminName || "School Administrator",
        email: admin?.email || "admin@stmarys.edu",
        schoolId: admin?.schoolId || "SCH-001",
        schoolName: admin?.schoolName || "St. Mary International Academy",
      };
    }

    if (
      localStorage.getItem("teacher_auth") === "true" ||
      sessionStorage.getItem("teacher_portal_unlocked") === "true"
    ) {
      const tRaw = localStorage.getItem("active_teacher_user");
      const t = tRaw ? JSON.parse(tRaw) : null;
      const admin = getActiveSchoolAdmin();
      return {
        role: "teacher",
        userId: t?.id || "TCH-2026-102",
        fullName: t?.name || "Faculty Member",
        email: t?.email || "teacher@school.edu",
        schoolId: t?.schoolId || admin?.schoolId || "SCH-001",
        schoolName: t?.schoolName || admin?.schoolName || "St. Mary International Academy",
      };
    }

    if (localStorage.getItem("student_auth") === "true") {
      const sRaw = localStorage.getItem("active_student_user");
      const s = sRaw ? JSON.parse(sRaw) : null;
      const admin = getActiveSchoolAdmin();
      return {
        role: "student",
        userId: s?.id || "STU-SMIA-002",
        fullName: s?.fullName || "Student",
        email: s?.email || "student@school.edu",
        schoolId: s?.schoolId || admin?.schoolId || "SCH-001",
        schoolName: s?.schoolName || admin?.schoolName || "St. Mary International Academy",
      };
    }

    if (localStorage.getItem("parent_auth") === "true") {
      const pRaw = localStorage.getItem("active_parent_auth_user");
      const p = pRaw ? JSON.parse(pRaw) : null;
      const admin = getActiveSchoolAdmin();
      return {
        role: "parent",
        userId: p?.id || "PAR-2026-001",
        fullName: p?.fullName || "Parent / Guardian",
        email: p?.email || "parent@academyparent.com",
        schoolId: p?.schoolId || admin?.schoolId || "SCH-001",
        schoolName: p?.schoolName || admin?.schoolName || "St. Mary International Academy",
      };
    }

    return null;
  } catch {
    return null;
  }
}

export function recordSessionActivity(timestamp = Date.now()) {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(LAST_ACTIVITY_KEY, String(timestamp));
    }
  } catch {
    // Ignore storage errors
  }
}

export function getLastActivityTimestamp() {
  try {
    if (typeof sessionStorage === "undefined") return Date.now();
    const raw = sessionStorage.getItem(LAST_ACTIVITY_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function isSessionExpired(maxIdleMs = INACTIVITY_TIMEOUT_MS) {
  const last = getLastActivityTimestamp();
  if (last === null) return false;
  return Date.now() - last >= maxIdleMs;
}

export function getSessionIdleRemainingMs(maxIdleMs = INACTIVITY_TIMEOUT_MS) {
  const last = getLastActivityTimestamp();
  if (last === null) return maxIdleMs;
  return Math.max(0, maxIdleMs - (Date.now() - last));
}

/**
 * Establish a role-scoped, school-scoped authenticated session.
 */
export function setAuthSession(sessionData, remember = false) {
  const {
    role,
    userId,
    fullName,
    email,
    schoolId = "SCH-001",
    schoolName,
  } = sessionData;

  // Clear conflicting auth flags first so privilege never leaks across roles
  clearAuthFlagsOnly();

  const isBoss = role === "platform_admin";
  const isAdmin = role === "school_admin" || isBoss;

  // Bind tenant school context WITHOUT elevating non-admins to school_admin_auth
  const activeAdmin = switchActiveSchool(schoolId, isAdmin);
  const resolvedSchoolName = schoolName || activeAdmin?.schoolName || "St. Mary International Academy";

  const session = {
    role,
    userId,
    fullName,
    email,
    schoolId: activeAdmin?.schoolId || schoolId,
    schoolName: resolvedSchoolName,
    authenticatedAt: new Date().toISOString(),
  };

  // Mark this active tab as alive and initialize activity timestamp
  sessionStorage.setItem(TAB_ALIVE_KEY, "1");
  sessionStorage.removeItem(LOCK_INFO_KEY);
  recordSessionActivity();

  // Keep session tab-scoped so closing/reopening the site always requires login
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  if (remember) {
    // Even if user toggles remember, keep tab-alive check authoritative
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  if (role === "platform_admin") {
    sessionStorage.setItem("platform_admin_auth", "true");
    sessionStorage.setItem("school_admin_auth", "true");
  } else if (role === "school_admin") {
    sessionStorage.setItem("school_admin_auth", "true");
  } else if (role === "teacher") {
    localStorage.setItem("teacher_auth", "true");
    sessionStorage.setItem("teacher_portal_unlocked", "true");
  } else if (role === "student") {
    localStorage.setItem("student_auth", "true");
  } else if (role === "parent") {
    localStorage.setItem("parent_auth", "true");
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("authSessionChanged", { detail: session }));
  }

  return session;
}

function clearAuthFlagsOnly() {
  const keys = [
    SESSION_KEY,
    TAB_ALIVE_KEY,
    LAST_ACTIVITY_KEY,
    "platform_admin_auth",
    "platform_admin_user",
    "school_admin_auth",
    "teacher_auth",
    "teacher_portal_unlocked",
    "student_auth",
    "parent_auth",
    "active_parent_auth_user",
  ];
  for (const k of keys) {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  }
}

/**
 * Full sign out across all portals and roles.
 */
export function logoutAllAuth() {
  clearAuthFlagsOnly();
  localStorage.removeItem("active_teacher_user");
  localStorage.removeItem("active_student_user");
  localStorage.removeItem("active_school_admin");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("authSessionChanged", { detail: null }));
  }
}

/**
 * Lock the active session (e.g. on inactivity or leaving the website),
 * clear all credentials, and emit a lock event with previous role & path.
 */
export function lockSession(reason = "inactive", redirectPath = null) {
  const previousSession = getAuthSession();
  const lockInfo = {
    reason,
    role: previousSession?.role || null,
    loginRole: previousSession?.role ? ROLE_TO_LOGIN_TAB[previousSession.role] || "Student" : "Student",
    redirectPath:
      redirectPath && !redirectPath.startsWith("/login")
        ? redirectPath
        : previousSession?.role
        ? ROLE_HOME_ROUTES[previousSession.role] || "/"
        : null,
    lockedAt: new Date().toISOString(),
  };

  try {
    sessionStorage.setItem(LOCK_INFO_KEY, JSON.stringify(lockInfo));
  } catch {
    // Ignore storage errors
  }

  logoutAllAuth();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("authSessionLocked", { detail: lockInfo }));
  }

  return lockInfo;
}

export function consumeLockInfo() {
  try {
    if (typeof sessionStorage === "undefined") return null;
    const raw = sessionStorage.getItem(LOCK_INFO_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(LOCK_INFO_KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Check if current user is authorized for the given allowedRoles array.
 */
export function checkRoleAccess(allowedRoles = []) {
  const session = getAuthSession();
  if (!session) {
    return { authenticated: false, authorized: false, session: null };
  }

  if (!allowedRoles || allowedRoles.length === 0) {
    return { authenticated: true, authorized: true, session };
  }

  // Platform Super Admin has global authority; School Admin has all school-level portal authority
  if (session.role === "platform_admin") {
    return { authenticated: true, authorized: true, session };
  }

  const authorized = allowedRoles.includes(session.role);
  return { authenticated: true, authorized, session };
}

export function getHomeRouteForSession(session) {
  if (!session) return "/login";
  return ROLE_HOME_ROUTES[session.role] || "/";
}
