import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool, testConnection } from "./db.js";
import admissionsRoutes from "./routes/admissions.js";
import studentsRoutes from "./routes/students.js";
import feesRoutes from "./routes/fees.js";
import inventoryRoutes from "./routes/inventory.js";
import academicsRoutes from "./routes/academics.js";
import timetablesRoutes from "./routes/timetables.js";
import communicationRoutes from "./routes/communication.js";
import reportsRoutes from "./routes/reports.js";
import settingsRoutes from "./routes/settings.js";
import tenantAuth from "./middleware/tenantAuth.js";
import compression from "compression";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// High-Concurrency Scaling & Hardening Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression()); // Gzip/Brotli compress all JSON responses
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Rate Limiting to mitigate volumetric traffic spikes & DDoS attacks
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3000, // 3000 requests per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Rate limit exceeded. System is under high traffic protection." },
});
app.use("/api", apiLimiter);
app.use("/api", tenantAuth);


// Health Check & Database Status Endpoint
app.get("/api/health", async (req, res) => {
  const dbStatus = await testConnection();
  res.json({
    status: "ok",
    service: "SchoolSystem ERP Backend",
    timestamp: new Date().toISOString(),
    database: dbStatus,
  });
});

// Mount Module Route Handlers
app.use("/api/admissions", admissionsRoutes);
app.use("/api/students", studentsRoutes);
app.use("/api/fees", feesRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/academics", academicsRoutes);
app.use("/api/timetables", timetablesRoutes);
app.use("/api/communication", communicationRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/settings", settingsRoutes);


// Root Welcome Endpoint
app.get("/", (req, res) => {
  res.send(`
    <html>
      <head><title>SchoolSystem PostgreSQL API</title></head>
      <body style="font-family: sans-serif; padding: 2rem; background: #0f172a; color: #f8fafc;">
        <h2>🎓 SchoolSystem PostgreSQL REST API</h2>
        <p>Backend service is active and ready.</p>
        <ul>
          <li><a href="/api/health" style="color: #38bdf8;">/api/health</a> - Database Connection Diagnostics</li>
          <li><a href="/api/admissions" style="color: #38bdf8;">/api/admissions</a> - Admissions & Prospective Applicants</li>
          <li><a href="/api/admissions/stats" style="color: #38bdf8;">/api/admissions/stats</a> - Admissions Analytics & GH₵ Metrics</li>
          <li><a href="/api/students" style="color: #38bdf8;">/api/students</a> - Enrolled Students Directory</li>
          <li><a href="/api/fees/invoices" style="color: #38bdf8;">/api/fees/invoices</a> - School Fee Invoices</li>
        </ul>
      </body>
    </html>
  `);
});

const server = app.listen(PORT, async () => {
  console.log(`🚀 SchoolSystem PostgreSQL API Server running at http://localhost:${PORT}`);
  const status = await testConnection();
  if (status.connected) {
    console.log(`✅ Connected to PostgreSQL database: "${status.database}" as user: "${status.user}"`);
  } else {
    console.log(`⚠️ PostgreSQL connection pending: ${status.error}`);
    console.log(`👉 Run the database creation command in terminal to complete setup.`);
  }
});

// Tune keep-alive sockets for reverse proxies (Nginx / Cloudflare / AWS ALB)
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

export default app;

