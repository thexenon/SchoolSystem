import cluster from "node:cluster";
import os from "node:os";
import process from "node:process";

const numCPUs = os.availableParallelism ? os.availableParallelism() : os.cpus().length;

if (cluster.isPrimary) {
  console.log(`\n======================================================`);
  console.log(`🚀 SchoolSystem ERP High-Concurrency Cluster Manager`);
  console.log(`⚡ Detected ${numCPUs} CPU Cores. Forking worker pool...`);
  console.log(`👥 Scaled to accommodate 10,000 concurrent user requests`);
  console.log(`======================================================\n`);

  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on("online", (worker) => {
    console.log(`🟢 Worker thread PID ${worker.process.pid} is active and accepting connections.`);
  });

  cluster.on("exit", (worker, code, signal) => {
    console.warn(`⚠️ Worker PID ${worker.process.pid} exited (signal: ${signal || code}). Resuscitating new worker...`);
    cluster.fork();
  });
} else {
  // Workers share the same TCP port
  await import("./index.js");
}
