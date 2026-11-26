#!/usr/bin/env bash
set -e

echo "=========================================================="
echo "  St. Mary SchoolSystem - PostgreSQL Database Setup       "
echo "=========================================================="

# 1. Create database and user in PostgreSQL
echo "Configuring PostgreSQL user 'schooladmin' and database 'schoolsystem_db'..."
sudo -u postgres psql << 'EOF'
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'schooladmin') THEN
    CREATE USER schooladmin WITH ENCRYPTED PASSWORD 'School@2026';
  ELSE
    ALTER USER schooladmin WITH ENCRYPTED PASSWORD 'School@2026';
  END IF;
END
$$;

SELECT 'CREATE DATABASE schoolsystem_db OWNER schooladmin'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'schoolsystem_db')\gexec

GRANT ALL PRIVILEGES ON DATABASE schoolsystem_db TO schooladmin;
EOF

# Grant schema permissions in schoolsystem_db
sudo -u postgres psql -d schoolsystem_db -c "GRANT ALL ON SCHEMA public TO schooladmin;"

echo ""
echo "✅ Database 'schoolsystem_db' and user 'schooladmin' are ready!"
echo "Running schema migrations and initial seeding..."

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/server"

node migrate.js
node seed.js

echo ""
echo "🎉 PostgreSQL setup complete! All tables and seed records are active."
echo "Start your backend server anytime with:"
echo "   cd $SCRIPT_DIR/server && npm start"
echo "=========================================================="
