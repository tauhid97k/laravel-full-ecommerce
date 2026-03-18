#!/bin/bash
set -e

echo "=== Railway Laravel Startup Script ==="

cd /app

# Railway injects PORT, default to 8080
export PORT="${PORT:-8080}"
echo "Using PORT: $PORT"

# Update nginx config with runtime port
sed -i "s/__PORT__/$PORT/g" /etc/nginx/nginx.conf

echo "Running migrations..."
php artisan migrate --force

# Cache config for performance
echo "Caching config..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Create storage link if not exists
php artisan storage:link 2>/dev/null || true

# Log startup info
echo "Starting services..."
echo " - Nginx on port $PORT"
echo " - PHP-FPM"
echo " - Queue workers (2)"
echo " - Inertia SSR"
echo " - Laravel Reverb (port 6001)"

# Start supervisor
exec supervisord -c /etc/supervisord.conf -n
