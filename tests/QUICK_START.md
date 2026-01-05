# Quick Start Guide - Running Tests

## Prerequisites

1. MySQL database server running
2. Test database created

## Setup (One Time)

### Step 1: Create Test Database
```sql
CREATE DATABASE wineshop_test;
```

### Step 2: Verify phpunit.xml Configuration
Check that `phpunit.xml` has correct MySQL credentials:
```xml
<env name="DB_CONNECTION" value="mysql"/>
<env name="DB_DATABASE" value="wineshop_test"/>
<env name="DB_USERNAME" value="root"/>
<env name="DB_PASSWORD" value=""/>
```

### Step 3: Run Migrations
```bash
php artisan migrate --database=mysql --env=testing
```

## Running Tests

### Run All Tests
```bash
php artisan test
```

### Run Specific Test Suite
```bash
# Unit tests only
php artisan test tests/Unit

# Feature tests only
php artisan test tests/Feature
```

### Run Specific Test File
```bash
php artisan test tests/Unit/Models/ProductTest.php
```

### Run with Filter
```bash
php artisan test --filter=ProductTest
php artisan test --filter=Cart
```

## Expected Output

When tests pass, you'll see:
```
PASS  Tests\Unit\Models\ProductTest
✓ product calculates price in taka correctly
✓ product calculates discounted price with percentage discount
...

Tests:    115 passed
Duration: 5.23s
```

## Troubleshooting

### Issue: "could not find driver"
- **Solution**: Ensure MySQL PDO extension is installed (`php -m | findstr pdo_mysql`)

### Issue: "Access denied for user"
- **Solution**: Update MySQL credentials in `phpunit.xml`

### Issue: "Unknown database 'wineshop_test'"
- **Solution**: Create the test database: `CREATE DATABASE wineshop_test;`

### Issue: "Table doesn't exist"
- **Solution**: Run migrations: `php artisan migrate --database=mysql --env=testing`

## Test Files Location

- Unit Tests: `tests/Unit/Models/`
- Feature Tests: `tests/Feature/`
- Factories: `database/factories/`

## Need Help?

See `tests/TEST_SUITE_SUMMARY.md` for complete documentation.

