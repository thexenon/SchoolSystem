#!/usr/bin/env bash

# St. Mary SchoolSystem - Unified Development Launcher
# Starts both Backend (Port 5000) and Frontend (Port 5173) together

echo "=========================================================="
echo "  St. Mary SchoolSystem - Full Stack Launcher             "
echo "=========================================================="

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Start Backend API
echo "Starting PostgreSQL REST API Server on http://localhost:5000..."
cd "$SCRIPT_DIR/server"
npm start &
BACKEND_PID=$!

# Start React Frontend
echo "Starting React Frontend on http://localhost:5173..."
cd "$SCRIPT_DIR/local/my-website"
npm run dev &
FRONTEND_PID=$!

# Clean exit on Ctrl+C
trap "echo -e '\nStopping all services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM EXIT

wait
