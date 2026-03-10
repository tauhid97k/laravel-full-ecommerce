<?php

namespace Database\Seeders;

use App\Enums\Permission as PermissionEnum;
use App\Enums\Role as RoleEnum;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create Permissions
        $permissions = [
            // User permissions
            ['name' => PermissionEnum::LIST_USER->value, 'group' => 'USER'],
            ['name' => PermissionEnum::CREATE_USER->value, 'group' => 'USER'],
            ['name' => PermissionEnum::EDIT_USER->value, 'group' => 'USER'],
            ['name' => PermissionEnum::DELETE_USER->value, 'group' => 'USER'],

            // Role permissions
            ['name' => PermissionEnum::LIST_ROLE->value, 'group' => 'ROLE'],
            ['name' => PermissionEnum::CREATE_ROLE->value, 'group' => 'ROLE'],
            ['name' => PermissionEnum::EDIT_ROLE->value, 'group' => 'ROLE'],
            ['name' => PermissionEnum::DELETE_ROLE->value, 'group' => 'ROLE'],

            // Product Category permissions (Admin)
            ['name' => PermissionEnum::LIST_PRODUCT_CATEGORY->value, 'group' => 'PRODUCT_CATEGORY'],
            ['name' => PermissionEnum::CREATE_PRODUCT_CATEGORY->value, 'group' => 'PRODUCT_CATEGORY'],
            ['name' => PermissionEnum::EDIT_PRODUCT_CATEGORY->value, 'group' => 'PRODUCT_CATEGORY'],
            ['name' => PermissionEnum::DELETE_PRODUCT_CATEGORY->value, 'group' => 'PRODUCT_CATEGORY'],

            // Product permissions (Seller)
            ['name' => PermissionEnum::LIST_PRODUCT->value, 'group' => 'PRODUCT'],
            ['name' => PermissionEnum::CREATE_PRODUCT->value, 'group' => 'PRODUCT'],
            ['name' => PermissionEnum::EDIT_PRODUCT->value, 'group' => 'PRODUCT'],
            ['name' => PermissionEnum::DELETE_PRODUCT->value, 'group' => 'PRODUCT'],
            ['name' => PermissionEnum::APPROVE_PRODUCT->value, 'group' => 'PRODUCT'],

            // Order permissions
            ['name' => PermissionEnum::LIST_ORDER->value, 'group' => 'ORDER'],
            ['name' => PermissionEnum::VIEW_ORDER->value, 'group' => 'ORDER'],
            ['name' => PermissionEnum::UPDATE_ORDER_STATUS->value, 'group' => 'ORDER'],
            ['name' => PermissionEnum::CANCEL_ORDER->value, 'group' => 'ORDER'],

            // Transaction permissions
            ['name' => PermissionEnum::LIST_TRANSACTION->value, 'group' => 'TRANSACTION'],
            ['name' => PermissionEnum::VIEW_TRANSACTION->value, 'group' => 'TRANSACTION'],
            ['name' => PermissionEnum::MARK_TRANSACTION_PAID->value, 'group' => 'TRANSACTION'],
            ['name' => PermissionEnum::REFUND_TRANSACTION->value, 'group' => 'TRANSACTION'],

            // Payment Method permissions (Admin)
            ['name' => PermissionEnum::LIST_PAYMENT_METHOD->value, 'group' => 'PAYMENT_METHOD'],
            ['name' => PermissionEnum::CREATE_PAYMENT_METHOD->value, 'group' => 'PAYMENT_METHOD'],
            ['name' => PermissionEnum::EDIT_PAYMENT_METHOD->value, 'group' => 'PAYMENT_METHOD'],
            ['name' => PermissionEnum::DELETE_PAYMENT_METHOD->value, 'group' => 'PAYMENT_METHOD'],
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(
                ['name' => $permission['name']],
                ['group' => $permission['group']]
            );
        }

        // Create Roles
        $roles = [
            ['name' => RoleEnum::SUPER->value],
            ['name' => RoleEnum::ADMIN->value],
            ['name' => RoleEnum::USER->value],
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role['name']]);
        }

        // Create Super Admin
        $super = User::firstOrCreate(
            ['email' => 'tech@waywise.pro'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('admin12345'),
            ]
        );
        $super->assignRole(RoleEnum::SUPER->value);

        // Create Admin
        $admin = User::firstOrCreate(
            ['email' => 'admin@waywise.pro'],
            [
                'name' => 'Admin',
                'password' => Hash::make('tech@1234'),
            ]
        );
        $admin->assignRole(RoleEnum::ADMIN->value);

        // Create User
        $user = User::firstOrCreate(
            ['email' => 'user@example.com'],
            [
                'name' => 'User',
                'password' => Hash::make('user12345'),
            ]
        );
        $user->assignRole(RoleEnum::USER->value);
    }
}
