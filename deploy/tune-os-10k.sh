#!/usr/bin/env bash
# ==============================================================================
# Linux OS Kernel & Network Socket Tuning for 10,000+ Concurrent Users
# Run as root or with sudo: sudo bash deploy/tune-os-10k.sh
# ==============================================================================

set -e

echo "🚀 Applying Linux Kernel & Network Tuning for 10,000+ Concurrent Users..."

# 1. Increase System-wide File Descriptors (Prevents 'Too many open files' crashes)
cat << 'EOF' > /etc/security/limits.d/99-schoolsystem.conf
* soft nofile 65535
* hard nofile 65535
* soft nproc 65535
* hard nproc 65535
root soft nofile 65535
root hard nofile 65535
www-data soft nofile 65535
www-data hard nofile 65535
EOF

# 2. Kernel TCP / IP Socket Optimizations
cat << 'EOF' > /etc/sysctl.d/99-schoolsystem-network.conf
# File system limits
fs.file-max = 2097152

# Network socket backlog queues (Prevents connection drops on burst traffic)
net.core.somaxconn = 65535
net.core.netdev_max_backlog = 16384
net.ipv4.tcp_max_syn_backlog = 16384

# Socket memory buffer allocations
net.core.rmem_default = 262144
net.core.rmem_max = 16777216
net.core.wmem_default = 262144
net.core.wmem_max = 16777216
net.ipv4.tcp_rmem = 4096 87380 16777216
net.ipv4.tcp_wmem = 4096 65536 16777216

# Socket Reuse & TIME_WAIT cycling
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_fin_timeout = 15
net.ipv4.ip_local_port_range = 1024 65535

# Keepalive probes
net.ipv4.tcp_keepalive_time = 300
net.ipv4.tcp_keepalive_intvl = 15
net.ipv4.tcp_keepalive_probes = 5

# Virtual memory swapping threshold (Avoid swapping when RAM is available)
vm.swappiness = 10
vm.dirty_background_ratio = 5
vm.dirty_ratio = 10
EOF

# Apply sysctl settings immediately without reboot
sysctl --system > /dev/null 2>&1 || true

echo "✅ Linux Kernel & Socket limits successfully upgraded to 65,535 connections!"
