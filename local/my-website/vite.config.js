import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Production Optimized High-Concurrency Configuration
// Splits bundles into modular browser-cacheable chunks to prevent bandwidth choking
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (
              id.includes("react") ||
              id.includes("react-dom") ||
              id.includes("react-router")
            ) {
              return "vendor-react";
            }
            return "vendor-others";
          }
          if (id.includes("src/Academic Structure")) return "mod-academics";
          if (id.includes("src/Admission and Enrollment")) return "mod-admissions";
          if (id.includes("src/Attendance Management")) return "mod-attendance";
          if (id.includes("src/Examinations and Results")) return "mod-examinations";
          if (id.includes("src/School Fees and Finance")) return "mod-finance";
          if (id.includes("src/Inventory and Asset Management")) return "mod-inventory";
          if (id.includes("src/Communication and Notifications")) return "mod-communication";
          if (id.includes("src/Reports and Analytics")) return "mod-reports";
          if (id.includes("src/System Settings Security and Audit")) return "mod-system-settings";
          if (id.includes("src/Student Portal")) return "mod-student-portal";
          if (id.includes("src/Parent and Guardian Portal")) return "mod-parent-portal";
          if (id.includes("src/Teacher Portal") || id.includes("src/Teacher and Staff Management")) return "mod-teacher-portal";
          if (id.includes("src/School Administration")) return "mod-school-admin";
          if (id.includes("src/Platform Administration")) return "mod-platform-admin";
          if (id.includes("src/Assignments and Learning Materials")) return "mod-assignments";
        },
      },
    },
  },
});
