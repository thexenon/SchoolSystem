import React, { createContext, useContext, useState, useEffect } from "react";
import {
  getActiveSchoolAdmin,
  getSchoolAdmins,
  switchActiveSchool,
  isPlatformAdminAuthenticated,
} from "../Platform Administration/schoolAdminAuth";
import { getAuthSession } from "../Auth and user accounts/authSession";

const SchoolTenantContext = createContext(null);

export function SchoolTenantProvider({ children }) {
  const [activeAdmin, setActiveAdmin] = useState(() => getActiveSchoolAdmin());
  const [allSchools, setAllSchools] = useState(() => getSchoolAdmins());
  const [isPlatformBoss, setIsPlatformBoss] = useState(() => isPlatformAdminAuthenticated());
  const [authSession, setAuthSession] = useState(() => getAuthSession());

  const currentSchoolId = authSession?.schoolId || activeAdmin?.schoolId || "SCH-001";
  const currentSchoolName = authSession?.schoolName || activeAdmin?.schoolName || "St. Mary International Academy";
  const currentSchoolCode = activeAdmin?.schoolCode || "SMIA";

  const refreshState = () => {
    setActiveAdmin(getActiveSchoolAdmin());
    setAllSchools(getSchoolAdmins());
    setIsPlatformBoss(isPlatformAdminAuthenticated());
    setAuthSession(getAuthSession());
  };

  useEffect(() => {
    // Listen for custom event when active school or auth session changes anywhere
    const handleSchoolChanged = (e) => {
      if (e.detail) {
        setActiveAdmin(e.detail);
      } else {
        refreshState();
      }
    };

    window.addEventListener("activeSchoolChanged", handleSchoolChanged);
    window.addEventListener("authSessionChanged", refreshState);
    window.addEventListener("storage", refreshState);

    return () => {
      window.removeEventListener("activeSchoolChanged", handleSchoolChanged);
      window.removeEventListener("authSessionChanged", refreshState);
      window.removeEventListener("storage", refreshState);
    };
  }, []);

  const handleSwitchSchool = (schoolId) => {
    const updated = switchActiveSchool(schoolId, isPlatformBoss);
    if (updated) {
      setActiveAdmin(updated);
    }
    return updated;
  };

  const value = {
    activeAdmin,
    authSession,
    currentSchoolId,
    currentSchoolName,
    currentSchoolCode,
    isPlatformBoss,
    allSchools,
    switchSchool: handleSwitchSchool,
    refreshState,
  };

  return (
    <SchoolTenantContext.Provider value={value}>
      {children}
    </SchoolTenantContext.Provider>
  );
}

export function useSchoolTenant() {
  const ctx = useContext(SchoolTenantContext);
  if (!ctx) {
    // Graceful fallback for components rendered outside provider
    const admin = getActiveSchoolAdmin();
    return {
      activeAdmin: admin,
      currentSchoolId: admin?.schoolId || "SCH-001",
      currentSchoolName: admin?.schoolName || "St. Mary International Academy",
      currentSchoolCode: admin?.schoolCode || "SMIA",
      isPlatformBoss: isPlatformAdminAuthenticated(),
      allSchools: getSchoolAdmins(),
      switchSchool: switchActiveSchool,
      refreshState: () => {},
    };
  }
  return ctx;
}

export default SchoolTenantContext;
