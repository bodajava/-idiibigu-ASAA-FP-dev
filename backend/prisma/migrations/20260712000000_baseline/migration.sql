-- CreateTable
CREATE TABLE `plans` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `code` VARCHAR(60) NOT NULL DEFAULT '',
    `description` TEXT NULL,
    `monthly_price` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `yearly_price` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `max_companies` INTEGER NOT NULL DEFAULT 1,
    `max_users` INTEGER NOT NULL DEFAULT 5,
    `max_branches` INTEGER NOT NULL DEFAULT 1,
    `dashboard_level` VARCHAR(20) NOT NULL DEFAULT 'basic',
    `features` LONGTEXT NULL,
    `restrictions` LONGTEXT NULL,
    `suitable_for` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tenants` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `plan_id` BIGINT UNSIGNED NULL,
    `name` VARCHAR(180) NOT NULL,
    `slug` VARCHAR(120) NULL,
    `status` ENUM('trial', 'active', 'suspended', 'cancelled') NULL DEFAULT 'trial',
    `trial_ends_at` DATE NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    UNIQUE INDEX `tenants_slug_key`(`slug`),
    INDEX `fk_tenants_plan`(`plan_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `subscriptions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tenant_id` BIGINT UNSIGNED NOT NULL,
    `plan_id` BIGINT UNSIGNED NOT NULL,
    `starts_at` DATE NOT NULL,
    `ends_at` DATE NULL,
    `billing_cycle` ENUM('monthly', 'yearly', 'custom') NULL DEFAULT 'monthly',
    `amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `status` ENUM('active', 'past_due', 'cancelled', 'expired') NULL DEFAULT 'active',
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `subscriptions_plan_id_fkey`(`plan_id`),
    INDEX `subscriptions_tenant_id_fkey`(`tenant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `companies` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tenant_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `legal_name` VARCHAR(220) NULL,
    `industry_type` ENUM('food_manufacturing', 'food_retail', 'mixed', 'other') NULL DEFAULT 'mixed',
    `currency_code` CHAR(3) NULL DEFAULT 'EGP',
    `fiscal_year_start_month` TINYINT NULL DEFAULT 1,
    `tax_number` VARCHAR(80) NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_companies_tenant`(`tenant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tenant_id` BIGINT UNSIGNED NULL,
    `name` VARCHAR(100) NOT NULL,
    `permissions` LONGTEXT NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_roles_tenant`(`tenant_id`),
    UNIQUE INDEX `uq_role_name`(`tenant_id`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tenant_id` BIGINT UNSIGNED NOT NULL,
    `role_id` BIGINT UNSIGNED NULL,
    `name` VARCHAR(160) NOT NULL,
    `email` VARCHAR(190) NOT NULL,
    `phone` VARCHAR(40) NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `status` ENUM('active', 'inactive', 'invited', 'blocked') NOT NULL DEFAULT 'active',
    `last_login_at` TIMESTAMP(0) NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `users_role_id_fkey`(`role_id`),
    UNIQUE INDEX `uq_tenant_email`(`tenant_id`, `email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sites` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `manager_user_id` BIGINT UNSIGNED NULL,
    `name` VARCHAR(180) NOT NULL,
    `type` ENUM('factory', 'branch', 'warehouse', 'office', 'distribution_center') NOT NULL,
    `region` VARCHAR(120) NULL,
    `address` VARCHAR(255) NULL,
    `status` ENUM('active', 'inactive') NULL DEFAULT 'active',
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_sites_company_type`(`company_id`, `type`),
    INDEX `sites_manager_user_id_fkey`(`manager_user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `units` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `symbol` VARCHAR(20) NOT NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `units_company_id_fkey`(`company_id`),
    UNIQUE INDEX `units_company_id_symbol_key`(`company_id`, `symbol`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `accounts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `parent_id` BIGINT UNSIGNED NULL,
    `code` VARCHAR(50) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `type` ENUM('revenue', 'cogs', 'expense', 'asset', 'liability', 'equity', 'cashflow') NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `accounts_parent_id_fkey`(`parent_id`),
    UNIQUE INDEX `uq_account_code`(`company_id`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cost_centers` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NULL,
    `parent_id` BIGINT UNSIGNED NULL,
    `code` VARCHAR(60) NULL,
    `name` VARCHAR(160) NOT NULL,
    `type` ENUM('sales', 'production', 'admin', 'marketing', 'logistics', 'maintenance', 'other') NULL DEFAULT 'other',
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_cc_company`(`company_id`),
    INDEX `cost_centers_parent_id_fkey`(`parent_id`),
    INDEX `cost_centers_site_id_fkey`(`site_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `product_categories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `parent_id` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_pc_company`(`company_id`),
    INDEX `product_categories_parent_id_fkey`(`parent_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `products` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `category_id` BIGINT UNSIGNED NULL,
    `unit_id` BIGINT UNSIGNED NULL,
    `sku` VARCHAR(80) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `product_type` ENUM('finished_good', 'semi_finished', 'service') NULL DEFAULT 'finished_good',
    `sale_price` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `standard_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `products_category_id_fkey`(`category_id`),
    INDEX `products_unit_id_fkey`(`unit_id`),
    UNIQUE INDEX `uq_product_sku`(`company_id`, `sku`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `suppliers` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `phone` VARCHAR(50) NULL,
    `email` VARCHAR(160) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `idx_suppliers_company`(`company_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `materials` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `supplier_id` BIGINT UNSIGNED NULL,
    `unit_id` BIGINT UNSIGNED NULL,
    `code` VARCHAR(80) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `purchase_price` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `material_type` VARCHAR(50) NULL DEFAULT 'raw_material',
    `safety_stock_qty` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `material_category` VARCHAR(100) NULL,
    `currency_code` VARCHAR(10) NOT NULL DEFAULT 'USD',
    `lead_time_days` INTEGER NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `version` INTEGER NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `idx_materials_company`(`company_id`),
    INDEX `materials_supplier_id_fkey`(`supplier_id`),
    INDEX `materials_unit_id_fkey`(`unit_id`),
    UNIQUE INDEX `uq_material_code`(`company_id`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customers` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `code` VARCHAR(80) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `customer_type` ENUM('retail', 'wholesale', 'distributor', 'internal', 'other') NULL DEFAULT 'retail',
    `region` VARCHAR(120) NULL,
    `phone` VARCHAR(50) NULL,
    `email` VARCHAR(160) NULL,
    `credit_limit` DECIMAL(16, 2) NOT NULL DEFAULT 0.00,
    `customer_number` VARCHAR(100) NULL,
    `sector_id` BIGINT UNSIGNED NULL,
    `payment_terms` TINYINT NULL DEFAULT 30,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `version` INTEGER NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `idx_customers_company`(`company_id`),
    INDEX `idx_customers_sector`(`sector_id`),
    UNIQUE INDEX `uq_customer_code`(`company_id`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `exchange_rates` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `from_currency` CHAR(3) NOT NULL,
    `to_currency` CHAR(3) NOT NULL,
    `rate` DECIMAL(18, 6) NOT NULL,
    `rate_date` DATE NOT NULL,
    `source` ENUM('manual', 'api', 'import', 'fallback', 'cached') NULL DEFAULT 'manual',
    `created_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `exchange_rates_created_by_fkey`(`created_by`),
    UNIQUE INDEX `uq_rate_date`(`company_id`, `from_currency`, `to_currency`, `rate_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `promotions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `description` TEXT NULL,
    `product_id` BIGINT UNSIGNED NULL,
    `customer_id` BIGINT UNSIGNED NULL,
    `discount_pct` DECIMAL(6, 3) NULL,
    `discount_amount` DECIMAL(16, 2) NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NULL,
    `budget_amount` DECIMAL(16, 2) NULL DEFAULT 0.00,
    `actual_cost` DECIMAL(16, 2) NULL DEFAULT 0.00,
    `incremental_revenue` DECIMAL(16, 2) NULL DEFAULT 0.00,
    `roi` DECIMAL(7, 2) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_promo_company_active`(`company_id`, `is_active`),
    INDEX `idx_promo_product`(`product_id`),
    INDEX `promotions_created_by_fkey`(`created_by`),
    INDEX `promotions_customer_id_fkey`(`customer_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bom_recipes` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `version` VARCHAR(30) NULL DEFAULT 'v1',
    `output_qty` DECIMAL(14, 4) NOT NULL DEFAULT 1.0000,
    `wastage_pct` DECIMAL(6, 3) NOT NULL DEFAULT 0.000,
    `labor_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `overhead_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `bom_recipes_company_id_fkey`(`company_id`),
    INDEX `bom_recipes_product_id_fkey`(`product_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bom_lines` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `bom_id` BIGINT UNSIGNED NOT NULL,
    `material_id` BIGINT UNSIGNED NOT NULL,
    `qty_per_output` DECIMAL(14, 6) NULL DEFAULT 1.000000,
    `unit_cost` DECIMAL(14, 4) NULL DEFAULT 0.0000,
    `wastage_pct` DECIMAL(6, 3) NULL DEFAULT 0.000,
    `yield_pct` DECIMAL(6, 3) NULL DEFAULT 100.000,
    `cost_category` VARCHAR(50) NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,
    `quantity` DECIMAL(14, 4) NOT NULL DEFAULT 1.0000,

    INDEX `bom_lines_bom_id_idx`(`bom_id`),
    INDEX `bom_lines_material_id_idx`(`material_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `forecast_cycles` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `scenario_id` BIGINT UNSIGNED NULL,
    `name` VARCHAR(160) NOT NULL,
    `fiscal_year` INTEGER NOT NULL,
    `base_period` DATE NOT NULL,
    `method` ENUM('manual', 'rolling', 'driver_based', 'ai_assisted', 'seasonal_adjusted', 'hybrid') NULL DEFAULT 'manual',
    `status` ENUM('draft', 'submitted', 'approved', 'rejected', 'locked') NULL DEFAULT 'draft',
    `created_by` BIGINT UNSIGNED NULL,
    `approved_by` BIGINT UNSIGNED NULL,
    `approved_at` TIMESTAMP(0) NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_forecast_year`(`company_id`, `fiscal_year`),
    INDEX `forecast_cycles_approved_by_fkey`(`approved_by`),
    INDEX `forecast_cycles_created_by_fkey`(`created_by`),
    INDEX `forecast_cycles_scenario_id_fkey`(`scenario_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `forecast_lines` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `forecast_cycle_id` BIGINT UNSIGNED NOT NULL,
    `account_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NULL,
    `cost_center_id` BIGINT UNSIGNED NULL,
    `product_id` BIGINT UNSIGNED NULL,
    `material_id` BIGINT UNSIGNED NULL,
    `customer_id` BIGINT UNSIGNED NULL,
    `period_month` TINYINT NOT NULL,
    `quantity` DECIMAL(16, 4) NULL DEFAULT 0.0000,
    `unit_price` DECIMAL(16, 4) NULL DEFAULT 0.0000,
    `amount` DECIMAL(16, 2) NOT NULL DEFAULT 0.00,
    `driver_type` VARCHAR(80) NULL,
    `notes` TEXT NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_forecast_lines_period`(`forecast_cycle_id`, `period_month`, `account_id`),
    INDEX `forecast_lines_account_id_fkey`(`account_id`),
    INDEX `forecast_lines_cost_center_id_fkey`(`cost_center_id`),
    INDEX `forecast_lines_customer_id_fkey`(`customer_id`),
    INDEX `forecast_lines_material_id_fkey`(`material_id`),
    INDEX `forecast_lines_product_id_fkey`(`product_id`),
    INDEX `forecast_lines_site_id_fkey`(`site_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `seasonal_indices` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `account_id` BIGINT UNSIGNED NOT NULL,
    `month` TINYINT NOT NULL,
    `factor` DECIMAL(7, 4) NOT NULL,
    `updated_at` TIMESTAMP(0) NOT NULL,

    INDEX `seasonal_indices_account_id_fkey`(`account_id`),
    UNIQUE INDEX `uq_seasonal_idx`(`company_id`, `account_id`, `month`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `raw_material_prices` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `material_id` BIGINT UNSIGNED NOT NULL,
    `price` DECIMAL(14, 4) NOT NULL,
    `price_date` DATE NOT NULL,
    `source` VARCHAR(60) NULL DEFAULT 'manual',
    `created_at` TIMESTAMP(0) NULL,

    INDEX `idx_rmp_lookup`(`company_id`, `material_id`, `price_date`),
    INDEX `raw_material_prices_material_id_fkey`(`material_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `forecast_accuracy_logs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `forecast_cycle_id` BIGINT UNSIGNED NOT NULL,
    `account_id` BIGINT UNSIGNED NOT NULL,
    `fiscal_year` INTEGER NOT NULL,
    `period_month` TINYINT NOT NULL,
    `forecast_amount` DECIMAL(16, 2) NOT NULL,
    `actual_amount` DECIMAL(16, 2) NOT NULL,
    `variance_pct` DECIMAL(7, 2) NOT NULL,
    `method_used` VARCHAR(60) NOT NULL,
    `confidence_score` DECIMAL(5, 2) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_accuracy_lookup`(`company_id`, `fiscal_year`, `account_id`),
    INDEX `forecast_accuracy_logs_account_id_fkey`(`account_id`),
    INDEX `forecast_accuracy_logs_forecast_cycle_id_fkey`(`forecast_cycle_id`),
    UNIQUE INDEX `uq_accuracy_entry`(`company_id`, `forecast_cycle_id`, `account_id`, `period_month`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `budget_cycles` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `fiscal_year` INTEGER NOT NULL,
    `period_type` ENUM('annual', 'quarterly', 'monthly') NULL DEFAULT 'annual',
    `version` INTEGER NULL DEFAULT 1,
    `status` ENUM('draft', 'submitted', 'approved', 'rejected', 'locked') NULL DEFAULT 'draft',
    `created_by` BIGINT UNSIGNED NULL,
    `approved_by` BIGINT UNSIGNED NULL,
    `approved_at` TIMESTAMP(0) NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,
    `start_date` DATE NULL,
    `end_date` DATE NULL,
    `notes` TEXT NULL,

    INDEX `budget_cycles_approved_by_idx`(`approved_by`),
    INDEX `budget_cycles_created_by_idx`(`created_by`),
    INDEX `idx_budget_year`(`company_id`, `fiscal_year`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `budget_lines` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `budget_cycle_id` BIGINT UNSIGNED NOT NULL,
    `account_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NULL,
    `cost_center_id` BIGINT UNSIGNED NULL,
    `product_id` BIGINT UNSIGNED NULL,
    `material_id` BIGINT UNSIGNED NULL,
    `customer_id` BIGINT UNSIGNED NULL,
    `period_month` TINYINT NOT NULL,
    `quantity` DECIMAL(16, 4) NULL DEFAULT 0.0000,
    `unit_price` DECIMAL(16, 4) NULL DEFAULT 0.0000,
    `amount` DECIMAL(16, 2) NOT NULL DEFAULT 0.00,
    `notes` TEXT NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,
    `unit_id` BIGINT UNSIGNED NULL,

    INDEX `budget_lines_account_id_idx`(`account_id`),
    INDEX `budget_lines_cost_center_id_idx`(`cost_center_id`),
    INDEX `budget_lines_customer_id_idx`(`customer_id`),
    INDEX `budget_lines_material_id_idx`(`material_id`),
    INDEX `budget_lines_product_id_idx`(`product_id`),
    INDEX `budget_lines_site_id_idx`(`site_id`),
    INDEX `idx_budget_lines_period`(`budget_cycle_id`, `period_month`, `account_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `headcount_plans` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `budget_cycle_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NULL,
    `cost_center_id` BIGINT UNSIGNED NULL,
    `job_title` VARCHAR(160) NOT NULL,
    `department` VARCHAR(120) NULL,
    `employment_type` ENUM('full_time', 'part_time', 'contract', 'seasonal') NULL DEFAULT 'full_time',
    `headcount` INTEGER NULL DEFAULT 1,
    `period_month` TINYINT NOT NULL,
    `basic_salary` DECIMAL(14, 2) NULL DEFAULT 0.00,
    `allowances` DECIMAL(14, 2) NULL DEFAULT 0.00,
    `social_insurance` DECIMAL(14, 2) NULL DEFAULT 0.00,
    `total_cost` DECIMAL(14, 2) NOT NULL,
    `notes` TEXT NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `headcount_plans_cost_center_id_idx`(`cost_center_id`),
    INDEX `headcount_plans_site_id_idx`(`site_id`),
    INDEX `idx_headcount_cycle`(`budget_cycle_id`, `period_month`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scenarios` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `scenario_type` ENUM('base', 'optimistic', 'pessimistic', 'custom') NULL DEFAULT 'custom',
    `assumptions_json` LONGTEXT NULL,
    `created_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `scenarios_company_id_idx`(`company_id`),
    INDEX `scenarios_created_by_idx`(`created_by`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `actual_imports` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `source_system` ENUM('excel', 'oracle', 'sap', 'erp', 'pms', 'odoo', 'pos', 'woocommerce', 'manual', 'api', 'custom') NULL DEFAULT 'excel',
    `mapping_id` BIGINT UNSIGNED NULL,
    `import_type` ENUM('sales', 'expenses', 'production', 'inventory', 'gl', 'cashflow', 'payroll') NOT NULL,
    `period_from` DATE NOT NULL,
    `period_to` DATE NOT NULL,
    `file_path` VARCHAR(255) NULL,
    `status` ENUM('uploaded', 'validated', 'posted', 'failed') NULL DEFAULT 'uploaded',
    `error_log` TEXT NULL,
    `imported_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_actual_imports_lookup`(`company_id`, `status`, `import_type`),
    INDEX `actual_imports_imported_by_fkey`(`imported_by`),
    INDEX `fk_actual_import_mapping`(`mapping_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `actual_lines` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `actual_import_id` BIGINT UNSIGNED NOT NULL,
    `account_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NULL,
    `cost_center_id` BIGINT UNSIGNED NULL,
    `product_id` BIGINT UNSIGNED NULL,
    `material_id` BIGINT UNSIGNED NULL,
    `customer_id` BIGINT UNSIGNED NULL,
    `transaction_date` DATE NOT NULL,
    `quantity` DECIMAL(16, 4) NULL DEFAULT 0.0000,
    `unit_price` DECIMAL(16, 4) NULL DEFAULT 0.0000,
    `amount` DECIMAL(16, 2) NOT NULL DEFAULT 0.00,
    `reference_no` VARCHAR(120) NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_actual_lines_date`(`transaction_date`, `account_id`),
    INDEX `actual_lines_account_id_fkey`(`account_id`),
    INDEX `actual_lines_actual_import_id_fkey`(`actual_import_id`),
    INDEX `actual_lines_cost_center_id_fkey`(`cost_center_id`),
    INDEX `actual_lines_customer_id_fkey`(`customer_id`),
    INDEX `actual_lines_material_id_fkey`(`material_id`),
    INDEX `actual_lines_product_id_fkey`(`product_id`),
    INDEX `actual_lines_site_id_fkey`(`site_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `production_plans` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `plan_source` ENUM('budget', 'forecast', 'manual') NULL DEFAULT 'manual',
    `fiscal_year` INTEGER NOT NULL,
    `period_month` TINYINT NOT NULL,
    `planned_qty` DECIMAL(16, 4) NOT NULL DEFAULT 0.0000,
    `actual_qty` DECIMAL(16, 4) NULL DEFAULT 0.0000,
    `estimated_cost` DECIMAL(16, 2) NULL DEFAULT 0.00,
    `actual_cost` DECIMAL(16, 2) NULL DEFAULT 0.00,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `production_plans_product_id_fkey`(`product_id`),
    INDEX `production_plans_site_id_fkey`(`site_id`),
    UNIQUE INDEX `uq_production_plan`(`company_id`, `site_id`, `product_id`, `fiscal_year`, `period_month`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventory_snapshots` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NULL,
    `material_id` BIGINT UNSIGNED NULL,
    `snapshot_date` DATE NOT NULL,
    `qty_on_hand` DECIMAL(16, 4) NULL DEFAULT 0.0000,
    `inventory_value` DECIMAL(16, 2) NULL DEFAULT 0.00,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_inventory_date`(`company_id`, `site_id`, `snapshot_date`),
    INDEX `inventory_snapshots_material_id_fkey`(`material_id`),
    INDEX `inventory_snapshots_product_id_fkey`(`product_id`),
    INDEX `inventory_snapshots_site_id_fkey`(`site_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kpi_targets` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NULL,
    `kpi_name` VARCHAR(160) NOT NULL,
    `kpi_category` ENUM('financial', 'operational', 'sales', 'production', 'hr') NULL DEFAULT 'financial',
    `fiscal_year` INTEGER NOT NULL,
    `period_month` TINYINT NULL,
    `target_value` DECIMAL(18, 4) NOT NULL,
    `unit` VARCHAR(40) NULL,
    `created_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_kpi_year`(`company_id`, `fiscal_year`, `kpi_name`),
    INDEX `kpi_targets_created_by_fkey`(`created_by`),
    INDEX `kpi_targets_site_id_fkey`(`site_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notification_rules` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `rule_name` VARCHAR(160) NOT NULL,
    `trigger_type` ENUM('variance_pct', 'variance_amount', 'kpi_breach', 'budget_approval', 'forecast_approval', 'import_failed') NOT NULL,
    `threshold_value` DECIMAL(14, 4) NULL,
    `account_id` BIGINT UNSIGNED NULL,
    `site_id` BIGINT UNSIGNED NULL,
    `notify_roles` LONGTEXT NULL,
    `notify_users` LONGTEXT NULL,
    `channel` VARCHAR(255) NULL DEFAULT 'system,email',
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `notification_rules_account_id_fkey`(`account_id`),
    INDEX `notification_rules_company_id_fkey`(`company_id`),
    INDEX `notification_rules_created_by_fkey`(`created_by`),
    INDEX `notification_rules_site_id_fkey`(`site_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `approvals` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tenant_id` BIGINT UNSIGNED NOT NULL,
    `entity_type` VARCHAR(80) NOT NULL,
    `entity_id` BIGINT UNSIGNED NOT NULL,
    `step_order` INTEGER NULL DEFAULT 1,
    `status` ENUM('pending', 'approved', 'rejected', 'cancelled') NULL DEFAULT 'pending',
    `requested_by` BIGINT UNSIGNED NULL,
    `approved_by` BIGINT UNSIGNED NULL,
    `approved_at` TIMESTAMP(0) NULL,
    `comments` TEXT NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_approvals_entity`(`entity_type`, `entity_id`, `status`),
    INDEX `approvals_approved_by_fkey`(`approved_by`),
    INDEX `approvals_requested_by_fkey`(`requested_by`),
    INDEX `approvals_tenant_id_fkey`(`tenant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tenant_id` BIGINT UNSIGNED NOT NULL,
    `user_id` BIGINT UNSIGNED NULL,
    `entity_type` VARCHAR(80) NOT NULL,
    `entity_id` BIGINT UNSIGNED NULL,
    `action` VARCHAR(80) NOT NULL,
    `old_values` LONGTEXT NULL,
    `new_values` LONGTEXT NULL,
    `ip_address` VARCHAR(60) NULL,
    `user_agent` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_audit_entity`(`tenant_id`, `entity_type`, `entity_id`),
    INDEX `audit_logs_user_id_fkey`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `rule_id` BIGINT UNSIGNED NULL,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `user_id` BIGINT UNSIGNED NULL,
    `title` VARCHAR(255) NOT NULL,
    `body` TEXT NULL,
    `channel` ENUM('email', 'system', 'sms') NULL DEFAULT 'system',
    `entity_type` VARCHAR(80) NULL,
    `entity_id` BIGINT UNSIGNED NULL,
    `trigger_data` LONGTEXT NULL,
    `status` ENUM('pending', 'sent', 'failed', 'read') NULL DEFAULT 'pending',
    `sent_at` TIMESTAMP(0) NULL,
    `read_at` TIMESTAMP(0) NULL,
    `error_message` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_notif_user_status`(`user_id`, `status`, `created_at`),
    INDEX `idx_notif_company`(`company_id`, `created_at`),
    INDEX `notifications_rule_id_fkey`(`rule_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `alerts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `user_id` BIGINT UNSIGNED NULL,
    `title` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `category` VARCHAR(80) NOT NULL DEFAULT 'general',
    `priority` VARCHAR(20) NOT NULL DEFAULT 'info',
    `severity` VARCHAR(20) NOT NULL DEFAULT 'low',
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `is_archived` BOOLEAN NOT NULL DEFAULT false,
    `action_url` VARCHAR(500) NULL,
    `expires_at` TIMESTAMP(0) NULL,
    `entity_type` VARCHAR(80) NULL,
    `entity_id` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_alerts_company_read`(`company_id`, `is_read`, `is_archived`, `created_at`),
    INDEX `idx_alerts_user_read`(`user_id`, `is_read`),
    INDEX `idx_alerts_category`(`category`),
    INDEX `idx_alerts_priority`(`priority`),
    INDEX `idx_alerts_expires`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `import_jobs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `user_id` BIGINT UNSIGNED NULL,
    `module` VARCHAR(80) NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'pending',
    `file_name` VARCHAR(255) NULL,
    `total_rows` INTEGER NOT NULL DEFAULT 0,
    `processed_rows` INTEGER NOT NULL DEFAULT 0,
    `success_rows` INTEGER NOT NULL DEFAULT 0,
    `failed_rows` INTEGER NOT NULL DEFAULT 0,
    `skipped_rows` INTEGER NOT NULL DEFAULT 0,
    `progress_pct` DOUBLE NOT NULL DEFAULT 0,
    `mapping_config` LONGTEXT NULL,
    `error_log` LONGTEXT NULL,
    `started_at` TIMESTAMP(0) NULL,
    `completed_at` TIMESTAMP(0) NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_import_jobs_company_module`(`company_id`, `module`, `status`),
    INDEX `idx_import_jobs_company_date`(`company_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `import_job_lines` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `job_id` BIGINT UNSIGNED NOT NULL,
    `row_number` INTEGER NOT NULL,
    `status` VARCHAR(20) NOT NULL,
    `errors` LONGTEXT NULL,
    `mapped_data` LONGTEXT NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_import_lines_job_status`(`job_id`, `status`),
    INDEX `idx_import_lines_job_row`(`job_id`, `row_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `integration_connections` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `connection_type` ENUM('oracle', 'sap', 'erp', 'pms', 'odoo', 'pos', 'woocommerce', 'rest_api', 'sftp', 'custom') NOT NULL,
    `host` VARCHAR(255) NULL,
    `port` SMALLINT NULL,
    `database_name` VARCHAR(120) NULL,
    `username` VARCHAR(120) NULL,
    `password_enc` TEXT NULL,
    `api_base_url` VARCHAR(500) NULL,
    `api_key_enc` TEXT NULL,
    `extra_config` LONGTEXT NULL,
    `sync_schedule` ENUM('manual', 'hourly', 'daily', 'weekly', 'monthly') NULL DEFAULT 'manual',
    `last_sync_at` TIMESTAMP(0) NULL,
    `last_sync_status` ENUM('success', 'failed', 'partial', 'never') NULL DEFAULT 'never',
    `last_sync_log` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_conn_company_type`(`company_id`, `connection_type`, `is_active`),
    INDEX `integration_connections_created_by_fkey`(`created_by`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `import_mappings` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `connection_id` BIGINT UNSIGNED NULL,
    `name` VARCHAR(160) NOT NULL,
    `source_system` ENUM('excel', 'oracle', 'sap', 'erp', 'pms', 'odoo', 'pos', 'woocommerce', 'manual', 'api', 'custom') NOT NULL,
    `import_type` ENUM('sales', 'expenses', 'production', 'inventory', 'gl', 'cashflow', 'payroll') NOT NULL,
    `mapping_config` LONGTEXT NOT NULL,
    `skip_errors` BOOLEAN NULL DEFAULT false,
    `is_default` BOOLEAN NULL DEFAULT false,
    `is_active` BOOLEAN NULL DEFAULT true,
    `last_used_at` TIMESTAMP(0) NULL,
    `created_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `idx_mapping_company_source`(`company_id`, `source_system`, `import_type`),
    INDEX `idx_mapping_connection`(`connection_id`),
    INDEX `import_mappings_created_by_fkey`(`created_by`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `product_cost_snapshots` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `bom_id` BIGINT UNSIGNED NULL,
    `period` VARCHAR(30) NOT NULL,
    `snapshot_date` DATE NOT NULL,
    `raw_material_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `packaging_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `manufacturing_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `labor_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `utilities_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `overhead_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `warehouse_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `freight_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `selling_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `total_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `selling_price` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `gross_profit` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `gross_margin_pct` DECIMAL(6, 3) NOT NULL DEFAULT 0.000,
    `net_profit` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `net_margin_pct` DECIMAL(6, 3) NOT NULL DEFAULT 0.000,
    `actual_raw_material_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_packaging_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_manufacturing_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_labor_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_utilities_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_overhead_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_warehouse_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_freight_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_selling_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_total_cost` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_selling_price` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_gross_profit` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_gross_margin_pct` DECIMAL(6, 3) NOT NULL DEFAULT 0.000,
    `actual_net_profit` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `actual_net_margin_pct` DECIMAL(6, 3) NOT NULL DEFAULT 0.000,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `product_cost_snapshots_product_id_idx`(`product_id`),
    INDEX `product_cost_snapshots_bom_id_idx`(`bom_id`),
    UNIQUE INDEX `uq_product_cost_snapshot`(`company_id`, `product_id`, `period`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `production_cost_allocations` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `site_id` BIGINT UNSIGNED NULL,
    `product_id` BIGINT UNSIGNED NULL,
    `period` VARCHAR(30) NOT NULL,
    `cost_category` VARCHAR(50) NOT NULL,
    `allocated_amount` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `allocation_method` VARCHAR(80) NOT NULL DEFAULT 'production_volume',
    `description` TEXT NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `production_cost_allocations_company_id_period_idx`(`company_id`, `period`),
    INDEX `production_cost_allocations_site_id_idx`(`site_id`),
    INDEX `production_cost_allocations_product_id_idx`(`product_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cost_drivers` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `driver_type` VARCHAR(50) NOT NULL,
    `impact_pct` DECIMAL(6, 3) NOT NULL DEFAULT 0.000,
    `affected_entity_id` BIGINT UNSIGNED NULL,
    `description` TEXT NULL,
    `created_at` TIMESTAMP(0) NULL,
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `cost_drivers_company_id_idx`(`company_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_sectors` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `code` VARCHAR(80) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `description` VARCHAR(500) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `version` INTEGER NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `idx_customer_sectors_company`(`company_id`),
    UNIQUE INDEX `uq_customer_sector_code`(`company_id`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sector_monthly_discounts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `sector_id` BIGINT UNSIGNED NOT NULL,
    `fiscal_year` INTEGER NOT NULL,
    `period_month` INTEGER NOT NULL,
    `discount_pct` DECIMAL(6, 3) NOT NULL DEFAULT 0.000,
    `fixed_discount_amount` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `notes` VARCHAR(500) NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `status` VARCHAR(30) NOT NULL DEFAULT 'draft',
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `sector_monthly_discounts_company_id_idx`(`company_id`),
    INDEX `sector_monthly_discounts_sector_id_idx`(`sector_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_monthly_discounts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `fiscal_year` INTEGER NOT NULL,
    `period_month` INTEGER NOT NULL,
    `discount_pct` DECIMAL(6, 3) NOT NULL DEFAULT 0.000,
    `fixed_discount_amount` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `discount_amount` DECIMAL(16, 2) NULL,
    `notes` VARCHAR(500) NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `status` VARCHAR(30) NOT NULL DEFAULT 'draft',
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `customer_monthly_discounts_company_id_idx`(`company_id`),
    INDEX `customer_monthly_discounts_customer_id_idx`(`customer_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_price_lists` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `fiscal_year` INTEGER NOT NULL,
    `currency_code` VARCHAR(10) NOT NULL DEFAULT 'USD',
    `version` VARCHAR(50) NULL DEFAULT 'v1',
    `status` VARCHAR(50) NOT NULL DEFAULT 'draft',
    `notes` VARCHAR(1000) NULL,
    `created_by` BIGINT UNSIGNED NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,
    `deleted_at` TIMESTAMP(0) NULL,

    INDEX `customer_price_lists_company_id_idx`(`company_id`),
    INDEX `customer_price_lists_customer_id_idx`(`customer_id`),
    INDEX `customer_price_lists_created_by_idx`(`created_by`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_price_list_lines` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `price_list_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `customer_price_list_lines_price_list_id_idx`(`price_list_id`),
    INDEX `customer_price_list_lines_product_id_idx`(`product_id`),
    UNIQUE INDEX `uq_price_list_line_product`(`price_list_id`, `product_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_monthly_prices` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `price_list_line_id` BIGINT UNSIGNED NOT NULL,
    `period_month` INTEGER NOT NULL,
    `unit_price` DECIMAL(14, 4) NOT NULL DEFAULT 0.0000,
    `notes` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,

    INDEX `customer_monthly_prices_price_list_line_id_idx`(`price_list_line_id`),
    UNIQUE INDEX `uq_monthly_price_month`(`price_list_line_id`, `period_month`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `tenants` ADD CONSTRAINT `fk_tenants_plan` FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `subscriptions` ADD CONSTRAINT `subscriptions_plan_id_fkey` FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `subscriptions` ADD CONSTRAINT `subscriptions_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `companies` ADD CONSTRAINT `companies_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `roles` ADD CONSTRAINT `roles_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sites` ADD CONSTRAINT `sites_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sites` ADD CONSTRAINT `sites_manager_user_id_fkey` FOREIGN KEY (`manager_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `units` ADD CONSTRAINT `units_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cost_centers` ADD CONSTRAINT `cost_centers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cost_centers` ADD CONSTRAINT `cost_centers_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `cost_centers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cost_centers` ADD CONSTRAINT `cost_centers_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_categories` ADD CONSTRAINT `product_categories_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_categories` ADD CONSTRAINT `product_categories_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `product_categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `product_categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `suppliers` ADD CONSTRAINT `suppliers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `materials` ADD CONSTRAINT `materials_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `materials` ADD CONSTRAINT `materials_supplier_id_fkey` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `materials` ADD CONSTRAINT `materials_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customers` ADD CONSTRAINT `customers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customers` ADD CONSTRAINT `customers_sector_id_fkey` FOREIGN KEY (`sector_id`) REFERENCES `customer_sectors`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchange_rates` ADD CONSTRAINT `exchange_rates_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchange_rates` ADD CONSTRAINT `exchange_rates_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotions` ADD CONSTRAINT `promotions_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotions` ADD CONSTRAINT `promotions_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotions` ADD CONSTRAINT `promotions_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotions` ADD CONSTRAINT `promotions_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bom_recipes` ADD CONSTRAINT `bom_recipes_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bom_recipes` ADD CONSTRAINT `bom_recipes_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bom_lines` ADD CONSTRAINT `bom_lines_bom_id_fkey` FOREIGN KEY (`bom_id`) REFERENCES `bom_recipes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bom_lines` ADD CONSTRAINT `bom_lines_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_cycles` ADD CONSTRAINT `forecast_cycles_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_cycles` ADD CONSTRAINT `forecast_cycles_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_cycles` ADD CONSTRAINT `forecast_cycles_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_cycles` ADD CONSTRAINT `forecast_cycles_scenario_id_fkey` FOREIGN KEY (`scenario_id`) REFERENCES `scenarios`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_lines` ADD CONSTRAINT `forecast_lines_account_id_fkey` FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_lines` ADD CONSTRAINT `forecast_lines_cost_center_id_fkey` FOREIGN KEY (`cost_center_id`) REFERENCES `cost_centers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_lines` ADD CONSTRAINT `forecast_lines_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_lines` ADD CONSTRAINT `forecast_lines_forecast_cycle_id_fkey` FOREIGN KEY (`forecast_cycle_id`) REFERENCES `forecast_cycles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_lines` ADD CONSTRAINT `forecast_lines_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_lines` ADD CONSTRAINT `forecast_lines_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_lines` ADD CONSTRAINT `forecast_lines_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `seasonal_indices` ADD CONSTRAINT `seasonal_indices_account_id_fkey` FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `seasonal_indices` ADD CONSTRAINT `seasonal_indices_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `raw_material_prices` ADD CONSTRAINT `raw_material_prices_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `raw_material_prices` ADD CONSTRAINT `raw_material_prices_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_accuracy_logs` ADD CONSTRAINT `forecast_accuracy_logs_account_id_fkey` FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_accuracy_logs` ADD CONSTRAINT `forecast_accuracy_logs_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forecast_accuracy_logs` ADD CONSTRAINT `forecast_accuracy_logs_forecast_cycle_id_fkey` FOREIGN KEY (`forecast_cycle_id`) REFERENCES `forecast_cycles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_cycles` ADD CONSTRAINT `budget_cycles_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_cycles` ADD CONSTRAINT `budget_cycles_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_cycles` ADD CONSTRAINT `budget_cycles_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_lines` ADD CONSTRAINT `budget_lines_account_id_fkey` FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_lines` ADD CONSTRAINT `budget_lines_budget_cycle_id_fkey` FOREIGN KEY (`budget_cycle_id`) REFERENCES `budget_cycles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_lines` ADD CONSTRAINT `budget_lines_cost_center_id_fkey` FOREIGN KEY (`cost_center_id`) REFERENCES `cost_centers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_lines` ADD CONSTRAINT `budget_lines_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_lines` ADD CONSTRAINT `budget_lines_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_lines` ADD CONSTRAINT `budget_lines_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `budget_lines` ADD CONSTRAINT `budget_lines_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `headcount_plans` ADD CONSTRAINT `headcount_plans_budget_cycle_id_fkey` FOREIGN KEY (`budget_cycle_id`) REFERENCES `budget_cycles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `headcount_plans` ADD CONSTRAINT `headcount_plans_cost_center_id_fkey` FOREIGN KEY (`cost_center_id`) REFERENCES `cost_centers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `headcount_plans` ADD CONSTRAINT `headcount_plans_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scenarios` ADD CONSTRAINT `scenarios_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scenarios` ADD CONSTRAINT `scenarios_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_imports` ADD CONSTRAINT `actual_imports_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_imports` ADD CONSTRAINT `actual_imports_imported_by_fkey` FOREIGN KEY (`imported_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_imports` ADD CONSTRAINT `fk_actual_import_mapping` FOREIGN KEY (`mapping_id`) REFERENCES `import_mappings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_lines` ADD CONSTRAINT `actual_lines_account_id_fkey` FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_lines` ADD CONSTRAINT `actual_lines_actual_import_id_fkey` FOREIGN KEY (`actual_import_id`) REFERENCES `actual_imports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_lines` ADD CONSTRAINT `actual_lines_cost_center_id_fkey` FOREIGN KEY (`cost_center_id`) REFERENCES `cost_centers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_lines` ADD CONSTRAINT `actual_lines_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_lines` ADD CONSTRAINT `actual_lines_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_lines` ADD CONSTRAINT `actual_lines_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `actual_lines` ADD CONSTRAINT `actual_lines_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_plans` ADD CONSTRAINT `production_plans_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_plans` ADD CONSTRAINT `production_plans_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_plans` ADD CONSTRAINT `production_plans_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_snapshots` ADD CONSTRAINT `inventory_snapshots_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_snapshots` ADD CONSTRAINT `inventory_snapshots_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_snapshots` ADD CONSTRAINT `inventory_snapshots_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_snapshots` ADD CONSTRAINT `inventory_snapshots_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kpi_targets` ADD CONSTRAINT `kpi_targets_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kpi_targets` ADD CONSTRAINT `kpi_targets_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kpi_targets` ADD CONSTRAINT `kpi_targets_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notification_rules` ADD CONSTRAINT `notification_rules_account_id_fkey` FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notification_rules` ADD CONSTRAINT `notification_rules_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notification_rules` ADD CONSTRAINT `notification_rules_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notification_rules` ADD CONSTRAINT `notification_rules_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `approvals` ADD CONSTRAINT `approvals_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `approvals` ADD CONSTRAINT `approvals_requested_by_fkey` FOREIGN KEY (`requested_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `approvals` ADD CONSTRAINT `approvals_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_rule_id_fkey` FOREIGN KEY (`rule_id`) REFERENCES `notification_rules`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alerts` ADD CONSTRAINT `alerts_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alerts` ADD CONSTRAINT `alerts_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_jobs` ADD CONSTRAINT `import_jobs_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_jobs` ADD CONSTRAINT `import_jobs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_job_lines` ADD CONSTRAINT `import_job_lines_job_id_fkey` FOREIGN KEY (`job_id`) REFERENCES `import_jobs`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `integration_connections` ADD CONSTRAINT `integration_connections_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `integration_connections` ADD CONSTRAINT `integration_connections_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_mappings` ADD CONSTRAINT `import_mappings_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_mappings` ADD CONSTRAINT `import_mappings_connection_id_fkey` FOREIGN KEY (`connection_id`) REFERENCES `integration_connections`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_mappings` ADD CONSTRAINT `import_mappings_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_cost_snapshots` ADD CONSTRAINT `product_cost_snapshots_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_cost_snapshots` ADD CONSTRAINT `product_cost_snapshots_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_cost_snapshots` ADD CONSTRAINT `product_cost_snapshots_bom_id_fkey` FOREIGN KEY (`bom_id`) REFERENCES `bom_recipes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_cost_allocations` ADD CONSTRAINT `production_cost_allocations_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_cost_allocations` ADD CONSTRAINT `production_cost_allocations_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_cost_allocations` ADD CONSTRAINT `production_cost_allocations_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cost_drivers` ADD CONSTRAINT `cost_drivers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_sectors` ADD CONSTRAINT `customer_sectors_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sector_monthly_discounts` ADD CONSTRAINT `sector_monthly_discounts_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sector_monthly_discounts` ADD CONSTRAINT `sector_monthly_discounts_sector_id_fkey` FOREIGN KEY (`sector_id`) REFERENCES `customer_sectors`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_monthly_discounts` ADD CONSTRAINT `customer_monthly_discounts_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_monthly_discounts` ADD CONSTRAINT `customer_monthly_discounts_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_price_lists` ADD CONSTRAINT `customer_price_lists_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_price_lists` ADD CONSTRAINT `customer_price_lists_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_price_lists` ADD CONSTRAINT `customer_price_lists_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_price_list_lines` ADD CONSTRAINT `customer_price_list_lines_price_list_id_fkey` FOREIGN KEY (`price_list_id`) REFERENCES `customer_price_lists`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_price_list_lines` ADD CONSTRAINT `customer_price_list_lines_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_monthly_prices` ADD CONSTRAINT `customer_monthly_prices_price_list_line_id_fkey` FOREIGN KEY (`price_list_line_id`) REFERENCES `customer_price_list_lines`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

