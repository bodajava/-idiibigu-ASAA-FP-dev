-- Add lock_version column for optimistic locking on bom_recipes
ALTER TABLE `bom_recipes` ADD COLUMN `lock_version` INT NOT NULL DEFAULT 1;
