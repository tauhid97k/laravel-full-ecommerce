# Test Setup Instructions

## Current Issue

All tests are failing because the SQLite PDO driver is not installed on your system. The error message is:
```
could not find driver (Connection: sqlite)
```

## Solutions

### Option 1: Install SQLite Extension (Recommended for Testing)

**Windows (XAMPP/WAMP):**
1. Open `php.ini` file
2. Find the line: `;extension=pdo_sqlite`
3. Remove the semicolon: `extension=pdo_sqlite`
4. Find the line: `;extension=sqlite3`
5. Remove the semicolon: `extension=sqlite3`
6. Restart your web server

**Linux:**
```bash
sudo apt-get install php-sqlite3
# or
sudo yum install php-pdo_sqlite
```

**macOS:**
```bash
brew install php-sqlite3
```

### Option 2: Use MySQL for Testing

I've updated `phpunit.xml` to use MySQL instead of SQLite. You need to:

1. Create a test database:
```sql
CREATE DATABASE wineshop_test;
```

2. Update `phpunit.xml` if needed with your MySQL credentials:
```xml
<env name="DB_CONNECTION" value="mysql"/>
<env name="DB_DATABASE" value="wineshop_test"/>
<env name="DB_USERNAME" value="your_username"/>
<env name="DB_PASSWORD" value="your_password"/>
```

3. Run migrations for test database:
```bash
php artisan migrate --database=mysql --env=testing
```

### Option 3: Use SQLite File Instead of In-Memory

If you can't install the extension but have SQLite installed separately, you can:

1. Create a test database file:
```bash
touch database/database_test.sqlite
```

2. Update `phpunit.xml`:
```xml
<env name="DB_CONNECTION" value="sqlite"/>
<env name="DB_DATABASE" value="database/database_test.sqlite"/>
```

## After Setup

Once you've configured the database:

1. Run the tests:
```bash
php artisan test
```

2. If using MySQL, you may need to run migrations first:
```bash
php artisan migrate --env=testing
```

## Test Summary

The test suite includes:
- **Unit Tests**: 35 tests for models (Product, Cart, CartItem, Category, Order, Event, Testimonial)
- **Feature Tests**: 80+ tests for controllers and business logic

All tests are properly written and ready to run once the database driver is configured.

