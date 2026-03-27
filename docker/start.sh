#!/bin/bash
set -e

echo "=== Railway Laravel Startup Script ==="

cd /app

# Railway injects PORT, default to 8080
export PORT="${PORT:-8080}"
echo "Using PORT: $PORT"

# Update nginx config with runtime port
sed -i "s/__PORT__/$PORT/g" /etc/nginx/nginx.conf

# Ensure storage directories exist (Railway volume starts empty)
echo "Ensuring storage directories..."
mkdir -p storage/framework/{sessions,views,cache}
mkdir -p storage/logs
mkdir -p storage/app/public
chown -R www-data:www-data storage
chmod -R 775 storage

# Migrations
# php artisan migrate --force

# Cache config for performance
echo "Clearing caches..."
php artisan optimize:clear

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
