import React, { createContext, useContext, useState, useEffect } from "react";
import {
  getActiveSchoolAdmin,
  getSchoolAdmins,
  switchActiveSchool,
  isPlatformAdminAuthenticated,
  getActiveSchoolId,
  getActiveSchoolName,
} from "../Platform Administration/schoolAdminAuth";

const SchoolTenantContext = createContext(null);

export function SchoolTenantProvider({ children }) {
  const [activeAdmin, setActiveAdmin] = useState(() => getActiveSchoolAdmin());
  const [allSchools, setAllSchools] = useState(() => getSchoolAdmins());
  const [isPlatformBoss, setIsPlatformBoss] = useState(() => isPlatformAdminAuthenticated());

  const currentSchoolId = activeAdmin?.schoolId || "SCH-001";
  const currentSchoolName = activeAdmin?.schoolName || "St. Mary International Academy";
  const currentSchoolCode = activeAdmin?.schoolCode || "SMIA";

  const refreshState = () => {
    setActiveAdmin(getActiveSchoolAdmin());
    setAllSchools(getSchoolAdmins());
    setIsPlatformBoss(isPlatformAdminAuthenticated());
  };

  useEffect(() => {
    // Listen for custom event when active school is switched anywhere
    const handleSchoolChanged = (e) => {
      if (e.detail) {
        setActiveAdmin(e.detail);
      } else {
        refreshState();
      }
    };

    window.addEventListener("activeSchoolChanged", handleSchoolChanged);
    window.addEventListener("storage", refreshState);

    return () => {
      window.removeEventListener("activeSchoolChanged", handleSchoolChanged);
      window.removeEventListener("storage", refreshState);
    };
  }, []);

  const handleSwitchSchool = (schoolId) => {
    const updated = switchActiveSchool(schoolId);
    if (updated) {
      setActiveAdmin(updated);
    }
    return updated;
  };

  const value = {
    activeAdmin,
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
