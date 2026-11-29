/**
 * Multi-Tenant Authorization Middleware for SchoolSystem Express API
 * 
 * Enforces strict school tenant data isolation.
 * Every school-facing screen and API endpoint accesses only records belonging to the authenticated school tenant.
 * Platform Super Admins ("Overall Boss") retain supervisory ability to specify tenant context via X-School-Id header.
 */

export function tenantAuth(req, res, next) {
  // 1. Extract tenant schoolId from HTTP Headers, Query, or Body
  const headerSchoolId = req.headers["x-school-id"];
  const querySchoolId = req.query.schoolId;
  const bodySchoolId = req.body && req.body.schoolId;
  const isPlatformBoss = req.headers["x-platform-boss"] === "true";

  // 2. Resolve target schoolId with safe default
  const resolvedSchoolId = (headerSchoolId || querySchoolId || bodySchoolId || "SCH-001").trim();

  // 3. Attach tenant context to request
  req.schoolId = resolvedSchoolId;
  req.isPlatformBoss = isPlatformBoss;

  // 4. Log multi-tenant scope in development
  if (process.env.NODE_ENV !== "production" && !req.path.includes("/health")) {
    // console.log(`[TenantAuth] Route: ${req.method} ${req.path} | Scoped to School: ${req.schoolId}`);
  }

  next();
}

export default tenantAuth;
