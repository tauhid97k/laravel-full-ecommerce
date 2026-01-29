# Region System Implementation Summary

## Overview
A comprehensive region system has been implemented for the wine shop to allow products to be categorized by their geographic origin (e.g., California, Washington, Republic of Georgia).

## Backend Changes

### 1. Database Migrations
- **`2026_01_29_000001_create_regions_table.php`**: Creates the `regions` table with fields:
  - `id`, `name`, `slug`, `description`, `is_active`, `sort_order`, `timestamps`
  - Indexes on `is_active` and `sort_order`

- **`2026_01_29_000002_add_region_id_to_products_table.php`**: Adds `region_id` foreign key to `products` table
  - Nullable field with foreign key constraint to `regions` table
  - Index on `region_id` for performance

### 2. Models
- **`app/Models/Region.php`**: New model with:
  - Relationships: `hasMany` products
  - Scopes: `active()`, `ordered()`
  - Auto-generates slug from name

- **`app/Models/Product.php`**: Updated with:
  - Added `region_id` to fillable array
  - Added `belongsTo` Region relationship

### 3. Controllers
- **`app/Http/Controllers/RegionController.php`**: Full CRUD controller with:
  - `index()`: List all regions with product counts
  - `create()`: Show create form
  - `store()`: Create new region
  - `edit()`: Show edit form
  - `update()`: Update region
  - `destroy()`: Delete region (prevents deletion if products exist)

- **`app/Http/Controllers/ProductController.php`**: Updated with:
  - Added Region model import
  - `create()`: Passes regions to form
  - `edit()`: Loads region relationship and passes regions to form

### 4. Request Validation
- **`app/Http/Requests/Product/StoreProductRequest.php`**: Added `region_id` validation
- **`app/Http/Requests/Product/UpdateProductRequest.php`**: Added `region_id` validation

### 5. Routes (`routes/web.php`)
- Added region CRUD routes in both `management` and `dashboard` prefixes:
  - `GET /management/regions` - List regions
  - `GET /management/regions/create` - Create form
  - `POST /management/regions` - Store region
  - `GET /management/regions/{region}/edit` - Edit form
  - `PUT /management/regions/{region}` - Update region
  - `DELETE /management/regions/{region}` - Delete region

- Updated public routes to include region data:
  - Home page (`/`): All product queries now include region relationship
  - Shop page (`/shop`): Filter by region, includes region in queries
  - Product show page (`/products/{slug}`): Loads region, related products include region

### 6. Seeders
- **`database/seeders/RegionSeeder.php`**: Seeds three default regions:
  - California
  - Washington
  - Republic of Georgia

- **`database/seeders/DatabaseSeeder.php`**: Updated to include RegionSeeder

## Frontend Changes

### 1. Admin Pages
Created three new admin pages for region management:

- **`resources/js/pages/dashboard/regions/index.tsx`**: 
  - Lists all regions in a table
  - Shows product count per region
  - Actions: Edit, Delete (with confirmation dialog)
  - Prevents deletion of regions with products

- **`resources/js/pages/dashboard/regions/create.tsx`**:
  - Form to create new region
  - Fields: Name, Slug (auto-generated), Description, Sort Order, Active status

- **`resources/js/pages/dashboard/regions/edit.tsx`**:
  - Form to edit existing region
  - Same fields as create form

### 2. Product Forms
Product create and edit forms will receive `regions` prop to allow selecting a region when creating/editing products.

### 3. Shop & Product Display
All product displays (home, shop, product detail) now include region data and can filter by region.

## Database Schema Changes

### Regions Table
```sql
CREATE TABLE regions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    INDEX idx_is_active (is_active),
    INDEX idx_sort_order (sort_order)
);
```

### Products Table Update
```sql
ALTER TABLE products 
ADD COLUMN region_id BIGINT UNSIGNED NULL AFTER user_id,
ADD CONSTRAINT fk_products_region FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE SET NULL,
ADD INDEX idx_region_id (region_id);
```

## API/Route Changes

### New Admin Routes
- `GET /management/regions` - Region list
- `GET /management/regions/create` - Create form
- `POST /management/regions` - Store
- `GET /management/regions/{id}/edit` - Edit form
- `PUT /management/regions/{id}` - Update
- `DELETE /management/regions/{id}` - Delete

### Updated Public Routes
- `GET /` - Home page now includes region data in products
- `GET /shop?region={id}` - Shop page with region filter
- `GET /products/{slug}` - Product detail includes region

## Migration & Setup Commands

Run these commands in order:

```bash
# 1. Run migrations to create regions table and add region_id to products
php artisan migrate

# 2. Seed the regions (California, Washington, Republic of Georgia)
php artisan db:seed --class=RegionSeeder

# 3. Clear all caches
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# 4. If using npm/frontend build
npm run build
# OR for development
npm run dev
```

## Testing Checklist

### Backend Testing
- [ ] Access `/management/regions` - Should show regions list
- [ ] Create a new region
- [ ] Edit an existing region
- [ ] Try to delete a region without products (should succeed)
- [ ] Assign a region to a product
- [ ] Try to delete a region with products (should fail with error message)

### Frontend Testing
- [ ] Create/edit product - Region dropdown should appear
- [ ] Shop page - Region filter should work
- [ ] Product detail page - Region should display
- [ ] Home page - Products should include region data

### Filter Testing
- [ ] Shop page: Filter by region
- [ ] Shop page: Combine region + category filters
- [ ] Shop page: Combine region + price filters
- [ ] Related products should include same region products

## Notes

1. **Data Migration**: Existing products will have `region_id = NULL` until manually assigned
2. **Caching**: Region data is cached for 10 minutes on shop/home pages
3. **Deletion Protection**: Regions with associated products cannot be deleted
4. **Slug Generation**: Region slugs are auto-generated from names
5. **Sort Order**: Lower numbers appear first in listings

## Future Enhancements (Optional)

- Add region images/flags
- Add region descriptions with rich text
- Add region-specific wine characteristics
- Create region landing pages
- Add region-based shipping rules
- Bulk assign regions to products
- Import/export regions via CSV
