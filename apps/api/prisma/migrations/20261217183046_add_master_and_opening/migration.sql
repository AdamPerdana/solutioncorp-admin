-- AlterTable
ALTER TABLE `admins` ADD COLUMN `isMaster` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `purchase_orders` ADD COLUMN `isOpening` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `sales_invoices` ADD COLUMN `isOpening` BOOLEAN NOT NULL DEFAULT false;

-- admin pertama jadi master
UPDATE `admins` SET `isMaster` = true ORDER BY `id` LIMIT 1;