// High-Concurrency Load Testing Utility for SchoolSystem ERP
// Tests throughput, latency percentiles (p50, p95, p99) and request success rates
// Run with: node deploy/benchmark.js [URL] [TOTAL_REQUESTS] [CONCURRENCY]

import http from "node:http";

const TARGET_URL = process.argv[2] || "http://localhost:5000/api/health";
const TOTAL_REQUESTS = parseInt(process.argv[3] || "500", 10);
const CONCURRENCY = parseInt(process.argv[4] || "50", 10);

console.log(`\n=============================================================`);
console.log(`⚡ SchoolSystem ERP Concurrency & Scale Benchmark`);
console.log(`🎯 Target Endpoint: ${TARGET_URL}`);
console.log(`📊 Total Requests:  ${TOTAL_REQUESTS}`);
console.log(`👥 Concurrency:     ${CONCURRENCY} simultaneous connections`);
console.log(`=============================================================\n`);

const latencies = [];
let completed = 0;
let successes = 0;
let failures = 0;
let active = 0;
let requestIndex = 0;
const startTime = Date.now();

function runRequest() {
  if (requestIndex >= TOTAL_REQUESTS) return;

  requestIndex++;
  active++;
  const reqStart = performance.now();

  const req = http.get(TARGET_URL, (res) => {
    let data = "";
    res.on("data", (chunk) => (data += chunk));
    res.on("end", () => {
      const duration = performance.now() - reqStart;
      latencies.push(duration);
      if (res.statusCode >= 200 && res.statusCode < 400) {
        successes++;
      } else {
        failures++;
      }
      finishRequest();
    });
  });

  req.on("error", (err) => {
    failures++;
    finishRequest();
  });

  req.setTimeout(5000, () => {
    req.destroy();
    failures++;
    finishRequest();
  });
}

function finishRequest() {
  active--;
  completed++;

  if (completed === TOTAL_REQUESTS) {
    printResults();
  } else {
    while (active < CONCURRENCY && requestIndex < TOTAL_REQUESTS) {
      runRequest();
    }
  }
}

function printResults() {
  const totalDurationSeconds = (Date.now() - startTime) / 1000;
  const rps = (TOTAL_REQUESTS / totalDurationSeconds).toFixed(2);

  latencies.sort((a, b) => a - b);
  const p50 = latencies[Math.floor(latencies.length * 0.5)]?.toFixed(2) || 0;
  const p95 = latencies[Math.floor(latencies.length * 0.95)]?.toFixed(2) || 0;
  const p99 = latencies[Math.floor(latencies.length * 0.99)]?.toFixed(2) || 0;
  const min = latencies[0]?.toFixed(2) || 0;
  const max = latencies[latencies.length - 1]?.toFixed(2) || 0;

  console.log(`🏁 Benchmark Results:`);
  console.log(`-------------------------------------------------------------`);
  console.log(`✓ Completed in:          ${totalDurationSeconds.toFixed(2)} seconds`);
  console.log(`⚡ Throughput:           ${rps} requests/second`);
  console.log(`✅ Successful Requests:  ${successes} / ${TOTAL_REQUESTS} (${((successes / TOTAL_REQUESTS) * 100).toFixed(1)}%)`);
  console.log(`❌ Failed / Timed Out:   ${failures}`);
  console.log(`⏱️ Min Latency:          ${min} ms`);
  console.log(`⏱️ 50th Percentile (P50): ${p50} ms`);
  console.log(`⏱️ 95th Percentile (P95): ${p95} ms`);
  console.log(`⏱️ 99th Percentile (P99): ${p99} ms`);
  console.log(`⏱️ Max Latency:          ${max} ms`);
  console.log(`-------------------------------------------------------------\n`);
}

// Initial concurrency burst
for (let i = 0; i < CONCURRENCY && i < TOTAL_REQUESTS; i++) {
  runRequest();
}
