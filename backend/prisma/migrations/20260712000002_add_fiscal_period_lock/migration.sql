-- CreateTable: fiscal_period_locks
CREATE TABLE `fiscal_period_locks` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT UNSIGNED NOT NULL,
    `fiscal_year` INTEGER NOT NULL,
    `period_month` INTEGER NULL,
    `is_locked` BOOLEAN NOT NULL DEFAULT true,
    `locked_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `locked_by` BIGINT UNSIGNED NULL,
    `reason` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_period_lock`(`company_id`, `fiscal_year`, `period_month`),
    INDEX `idx_period_lock_company_fiscal`(`company_id`, `fiscal_year`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Backfill: create FiscalPeriodLock entries for existing locked BudgetCycles
INSERT IGNORE INTO `fiscal_period_locks` (`company_id`, `fiscal_year`, `period_month`, `is_locked`, `locked_at`, `created_at`, `updated_at`)
SELECT
    bc.`company_id`,
    bc.`fiscal_year`,
    NULL AS `period_month`,
    TRUE AS `is_locked`,
    bc.`updated_at` AS `locked_at`,
    NOW() AS `created_at`,
    NOW() AS `updated_at`
FROM `budget_cycles` bc
WHERE bc.`status` = 'locked'
  AND NOT EXISTS (
    SELECT 1 FROM `fiscal_period_locks` fpl
    WHERE fpl.`company_id` = bc.`company_id`
      AND fpl.`fiscal_year` = bc.`fiscal_year`
      AND fpl.`period_month` IS NULL
  );

-- Backfill: create FiscalPeriodLock entries for existing locked ForecastCycles
INSERT IGNORE INTO `fiscal_period_locks` (`company_id`, `fiscal_year`, `period_month`, `is_locked`, `locked_at`, `created_at`, `updated_at`)
SELECT
    fc.`company_id`,
    fc.`fiscal_year`,
    NULL AS `period_month`,
    TRUE AS `is_locked`,
    fc.`updated_at` AS `locked_at`,
    NOW() AS `created_at`,
    NOW() AS `updated_at`
FROM `forecast_cycles` fc
WHERE fc.`status` = 'locked'
  AND NOT EXISTS (
    SELECT 1 FROM `fiscal_period_locks` fpl
    WHERE fpl.`company_id` = fc.`company_id`
      AND fpl.`fiscal_year` = fc.`fiscal_year`
      AND fpl.`period_month` IS NULL
  );
