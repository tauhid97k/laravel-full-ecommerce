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
echo "Clearing caches..."
php artisan optimize:clear

# Run one-time seeders (categories, CMS, homepage, legal pages, payment methods, regions, roles/permissions)
SEED_LOCK_FILE="/app/storage/app/seeders.lock"
if [ ! -f "$SEED_LOCK_FILE" ]; then
  echo "Running one-time seeders..."
  php artisan db:seed --class=RolesPermissionsSeeder --force
  php artisan db:seed --class=CategorySeeder --force
  php artisan db:seed --class=CmsSectionsSeeder --force
  php artisan db:seed --class=CmsSettingsSeeder --force
  php artisan db:seed --class=HomepageOfferSeeder --force
  php artisan db:seed --class=LegalPagesSeeder --force
  php artisan db:seed --class=PaymentMethodSeeder --force
  php artisan db:seed --class=RegionSeeder --force
  touch "$SEED_LOCK_FILE"
  echo "Seeders completed."
else
  echo "Seeder lock found. Skipping one-time seeders."
fi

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
