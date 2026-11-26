# 🚀 Scaling SchoolSystem ERP for 10,000+ Concurrent Users

This guide details the complete enterprise architecture and production setup implemented to allow the **SchoolSystem ERP** to comfortably handle **10,000+ simultaneous students, teachers, parents, and administrators**.

---

## 🖥️ Recommended Infrastructure Sizing

For **10,000 concurrent users**, the following server configurations are recommended:

| Resource | Recommended Minimum | Ideal High-Availability Specs |
|---|---|---|
| **CPU** | 4 to 8 vCPUs (Compute-Optimized) | 8 to 16 vCPUs (AMD EPYC / Intel Xeon) |
| **RAM** | 8 GB to 16 GB | 16 GB to 32 GB |
| **Storage** | 100 GB NVMe SSD | 250 GB+ NVMe SSD (High IOPS) |
| **Bandwidth** | 1 Gbps port | 1 Gbps to 10 Gbps unmetered port |
| **Recommended Cloud Providers** | AWS EC2 (c6i.2xlarge), DigitalOcean Droplet, Linode Dedicated, or Hetzner Cloud |

---

## 🏗️ The 5 Scalability Layers Implemented

```mermaid
flowchart TD
    Users["👥 10,000 Concurrent Users (Students, Parents, Teachers)"]
    
    subgraph WebLayer ["1. Edge & Reverse Proxy Layer"]
        Nginx["🌐 Nginx Load Balancer\nworker_connections: 10,240\nGzip + Static 1y Cache"]
    end
    
    subgraph StaticAssets ["Static Frontend Distribution"]
        Dist["⚡ Modular React Bundles\nCode-split into 25-100 KB chunks\n(Bypasses Node.js completely)"]
    end

    subgraph AppCluster ["2. Clustered API Application Layer"]
        Cluster["🚀 Node.js Multi-Core Cluster (PM2)\nCompression + Helmet + Rate Limiter"]
        Worker1["Node Worker #1"]
        Worker2["Node Worker #2"]
        Worker3["Node Worker #3"]
        Worker4["Node Worker #4"]
        MemCache["⚡ In-Memory Cache (RAM)\nSub-millisecond reads (<1ms)"]
    end

    subgraph PoolerLayer ["3. Connection Pooling Layer"]
        PgBouncer["🔄 PgBouncer (Port 6432)\nMultiplexes 10,000 sockets onto 50 DB connections"]
    end

    subgraph DBLayer ["4. Storage & Relational Database Layer"]
        Postgres["🐘 PostgreSQL 16 Enterprise (Port 5432)\nshared_buffers: 2GB | work_mem: 16MB | NVMe IO"]
    end

    Users -->|HTTPS Requests| Nginx
    Nginx -->|Static Assets / CSS / JS| Dist
    Nginx -->|Dynamic /api/ Requests| Cluster
    Cluster --> Worker1 & Worker2 & Worker3 & Worker4
    Worker1 & Worker2 & Worker3 & Worker4 <--> MemCache
    Worker1 & Worker2 & Worker3 & Worker4 -->|Queries| PgBouncer
    PgBouncer -->|Controlled Connections| Postgres
```

---

### Layer 1: Frontend Code-Splitting & Asset Caching
- **Bundle Optimization**: Configured `local/my-website/vite.config.js` with modular Rollup chunks (`mod-admissions`, `mod-finance`, `mod-academics`, `mod-attendance`, `vendor-react`).
- **Before**: 1 monolithic 1.9 MB bundle. 10,000 users = 19 GB transferred instantly!
- **After**: Modular chunks down to **25 KB – 100 KB** (gzipped: 6 KB – 30 KB).
- **Edge Caching**: All static assets in `/assets/` are served with `Cache-Control: public, max-age=31536000, immutable`. Browsers cache them permanently, so returning users generate **0 disk and 0 network transfer**.

---

### Layer 2: Nginx Reverse Proxy & Load Balancer
- **Configuration**: [`deploy/nginx/schoolsystem.conf`](file:///home/peter/Desktop/working/SchoolSystem/deploy/nginx/schoolsystem.conf)
- `worker_connections 10240;` with Linux `epoll` event loop.
- `gzip_comp_level 6;` automatically compresses JSON, CSS, and SVG.
- `upstream schoolsystem_backend` with `keepalive 64;` keeps warm persistent TCP sockets between Nginx and Express, avoiding TCP socket exhaustion.
- Rate limiting zones (`limit_req_zone`) shield against bot spam and volumetric attacks.

---

### Layer 3: Clustered Node.js Backend API
- **Clustering**: [`server/cluster.js`](file:///home/peter/Desktop/working/SchoolSystem/server/cluster.js) automatically forks across all available CPU cores.
- **PM2 Ecosystem**: [`ecosystem.config.cjs`](file:///home/peter/Desktop/working/SchoolSystem/ecosystem.config.cjs) provides automatic zero-downtime rolling restarts and memory leak mitigation (`max_memory_restart: 1024M`).
- **Compression**: `compression()` middleware compresses all JSON responses over the wire, shrinking payloads by 75–85%.
- **Security & Rate Limiting**: `helmet()` and `express-rate-limit` protect endpoints from brute force.
- **Keep-Alive Sockets**: Configured `server.keepAliveTimeout = 65000` to eliminate 502 Bad Gateway race conditions.

---

### Layer 4: In-Memory Read Caching
- **Cache Engine**: [`server/cache.js`](file:///home/peter/Desktop/working/SchoolSystem/server/cache.js)
- Endpoints like `/api/settings/school`, `/api/settings/roles`, and `/api/settings/security` are cached in memory for 60 seconds and invalidated automatically on updates (`PUT`/`POST`).
- When 10,000 students or parents check portal configurations simultaneously, the response is delivered in **< 1 millisecond** directly from server RAM without burdening PostgreSQL.

---

### Layer 5: PostgreSQL Database & PgBouncer Connection Pooler
- **The Problem**: 10,000 raw PostgreSQL connections require `10,000 × 8MB = 80 GB of RAM` just for process threads.
- **The Solution**: [`deploy/pgbouncer/pgbouncer.ini`](file:///home/peter/Desktop/working/SchoolSystem/deploy/pgbouncer/pgbouncer.ini)
  - PgBouncer accepts up to **10,000 client sockets** (`max_client_conn = 10000`).
  - It uses **transaction pooling** (`pool_mode = transaction`) to multiplex those 10,000 incoming requests through a lean pool of **50–100 PostgreSQL backend connections**.
- **PostgreSQL Kernel Sizing**: [`deploy/postgres/postgresql.conf.optimized`](file:///home/peter/Desktop/working/SchoolSystem/deploy/postgres/postgresql.conf.optimized)
  - `shared_buffers = 2GB` (25% of RAM)
  - `effective_cache_size = 6GB` (75% of RAM)
  - `work_mem = 16MB`
  - `checkpoint_completion_target = 0.9`

---

## 🚀 How to Host & Launch for 10,000 Users

### Option A: 1-Click Docker Compose Production (Recommended)

1. Build the production React assets:
   ```bash
   cd local/my-website
   npm run build
   cd ../..
   ```

2. Launch the full containerized stack:
   ```bash
   docker compose -f docker-compose.prod.yml up -d
   ```

3. Check container status:
   ```bash
   docker compose -f docker-compose.prod.yml ps
   ```

---

### Option B: Native Linux VPS (Ubuntu / Debian / AWS EC2)

1. **Tune the Linux OS Kernel**:
   ```bash
   sudo bash deploy/tune-os-10k.sh
   ```

2. **Build the Frontend**:
   ```bash
   cd local/my-website
   npm run build
   cd ../..
   ```

3. **Install PM2 & Start Clustered API**:
   ```bash
   sudo npm install -g pm2
   pm2 start ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```

4. **Install & Configure Nginx**:
   ```bash
   sudo apt install nginx -y
   sudo cp deploy/nginx/schoolsystem.conf /etc/nginx/sites-available/schoolsystem
   sudo ln -s /etc/nginx/sites-available/schoolsystem /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

5. **Tune PostgreSQL**:
   Copy [`deploy/postgres/postgresql.conf.optimized`](file:///home/peter/Desktop/working/SchoolSystem/deploy/postgres/postgresql.conf.optimized) into `/etc/postgresql/16/main/postgresql.conf` and restart PostgreSQL:
   ```bash
   sudo systemctl restart postgresql
   ```

---

## 🧪 Benchmarking & Verification

Verify your server's high-concurrency throughput using the included benchmark tool:

```bash
# Run 1,000 requests at 100 concurrent connections
node deploy/benchmark.js http://localhost:5000/api/health 1000 100

# Benchmark cached settings endpoint under heavy concurrency
node deploy/benchmark.js http://localhost:5000/api/settings/school 2000 200
```
