# Test Suite Documentation

## Overview

This project includes comprehensive unit and feature tests for the wine shop application. The tests cover:

- **Models**: Product, Cart, CartItem, Category, Order, Event, Testimonial
- **Controllers**: CartController, ProductController, OrderController, EventController, TestimonialController
- **Business Logic**: Price calculations, cart operations, order processing

## Test Structure

### Unit Tests (`tests/Unit/Models/`)
- `ProductTest.php` - Product model tests (price calculations, scopes, relationships)
- `CartTest.php` - Cart model tests (cart operations, merging)
- `CartItemTest.php` - CartItem model tests (quantity updates, totals)
- `CategoryTest.php` - Category model tests
- `OrderTest.php` - Order model tests
- `EventTest.php` - Event model tests
- `TestimonialTest.php` - Testimonial model tests

### Feature Tests (`tests/Feature/`)
- `CartControllerTest.php` - Cart operations (add, update, remove items)
- `ProductControllerTest.php` - Product CRUD operations
- `OrderControllerTest.php` - Order viewing and management
- `EventControllerTest.php` - Event management
- `TestimonialControllerTest.php` - Testimonial CRUD operations

## Factories

All required factories have been created:
- `ProductFactory.php`
- `CartFactory.php`
- `CartItemFactory.php`
- `CategoryFactory.php`
- `OrderFactory.php`
- `EventFactory.php`
- `TestimonialFactory.php`

## Running Tests

### Prerequisites

1. **SQLite Extension**: Ensure PHP SQLite extension is installed:
   ```bash
   # Windows (if using XAMPP/WAMP, enable sqlite extension in php.ini)
   # Linux/Mac
   sudo apt-get install php-sqlite3  # Ubuntu/Debian
   brew install php-sqlite3          # macOS
   ```

2. **Database Configuration**: The tests use SQLite in-memory database (configured in `phpunit.xml`)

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

### Run Specific Test
```bash
php artisan test --filter=ProductTest
```

## Test Coverage

### Models Tested
- ✅ Product (price calculations, discounts, scopes, relationships)
- ✅ Cart (creation, merging, totals)
- ✅ CartItem (quantity management, totals)
- ✅ Category (relationships, scopes)
- ✅ Order (order number generation, price calculations)
- ✅ Event (availability checks, price formatting)
- ✅ Testimonial (basic CRUD)

### Controllers Tested
- ✅ CartController (add/update/remove items, cart viewing)
- ✅ ProductController (CRUD, permissions)
- ✅ OrderController (viewing, permissions)
- ✅ EventController (CRUD, availability)
- ✅ TestimonialController (CRUD, public API)

## Known Issues Fixed

1. **Cart Model**: Fixed `getItemsBySellerAttribute()` to handle events properly
2. **Pest Configuration**: Added `RefreshDatabase` trait to Unit tests

## Issues to Address

1. **SQLite Driver**: Ensure PHP SQLite extension is installed on the system
2. **Factory Dependencies**: Some factories may need adjustment based on actual model relationships
3. **Permission Tests**: Some controller tests assume role-based permissions - may need role assignment in tests

## Next Steps

1. Install SQLite extension if not already installed
2. Run the full test suite: `php artisan test`
3. Fix any failing tests based on actual implementation
4. Add more edge case tests as needed
5. Set up CI/CD to run tests automatically

## Notes

- Tests use Pest PHP testing framework
- All tests use database transactions (RefreshDatabase trait)
- Factories use Faker for generating test data
- Tests follow Laravel/Pest best practices

