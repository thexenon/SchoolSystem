// PM2 Production Process Ecosystem for 10,000 Concurrent Users
// Run with: pm2 start ecosystem.config.cjs

module.exports = {
  apps: [
    {
      name: "schoolsystem-api",
      script: "./server/index.js",
      instances: "max", // Scale to all available CPU cores automatically
      exec_mode: "cluster",
      watch: false,
      max_memory_restart: "1024M", // Automatically restart worker if memory exceeds 1GB
      listen_timeout: 10000,
      kill_timeout: 5000,
      env: {
        NODE_ENV: "production",
        PORT: 5000,
        DB_POOL_MAX: 50,
        DB_POOL_MIN: 5,
        DB_IDLE_TIMEOUT: 10000,
        DB_CONN_TIMEOUT: 3000,
      },
    },
  ],
};
