/*
  Warnings:

  - A unique constraint covering the columns `[salesInvoiceId]` on the table `purchase_orders` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `purchase_orders` ADD COLUMN `isDropship` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `salesInvoiceId` INTEGER NULL;

-- AlterTable
ALTER TABLE `stock_movements` ADD COLUMN `salesInvoiceId` INTEGER NULL;

-- CreateTable
CREATE TABLE `sales_invoices` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `number` VARCHAR(30) NULL,
    `publicToken` VARCHAR(32) NOT NULL,
    `channel` ENUM('POS', 'MARKETPLACE') NOT NULL DEFAULT 'POS',
    `status` ENUM('SCHEDULED', 'FINAL') NOT NULL DEFAULT 'FINAL',
    `isDropship` BOOLEAN NOT NULL DEFAULT false,
    `customerId` INTEGER NULL,
    `customerName` VARCHAR(150) NOT NULL,
    `customerPhone` VARCHAR(30) NULL,
    `shippingAddress` VARCHAR(255) NULL,
    `date` DATE NOT NULL,
    `deliveredAt` DATETIME(3) NULL,
    `paymentMethod` ENUM('TUNAI', 'TEMPO') NOT NULL,
    `termDays` INTEGER NOT NULL DEFAULT 0,
    `dueDate` DATE NOT NULL,
    `paidAt` DATETIME(3) NULL,
    `subtotal` INTEGER NOT NULL,
    `shippingCost` INTEGER NOT NULL DEFAULT 0,
    `total` INTEGER NOT NULL,
    `voidedAt` DATETIME(3) NULL,
    `voidReason` VARCHAR(255) NULL,
    `createdById` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `sales_invoices_number_key`(`number`),
    UNIQUE INDEX `sales_invoices_publicToken_key`(`publicToken`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales_invoice_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `salesInvoiceId` INTEGER NOT NULL,
    `productId` INTEGER NOT NULL,
    `sku` VARCHAR(50) NOT NULL,
    `productName` VARCHAR(200) NOT NULL,
    `qty` INTEGER NOT NULL,
    `price` INTEGER NOT NULL,
    `costPrice` INTEGER NULL,
    `subtotal` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_prices` (
    `customerId` INTEGER NOT NULL,
    `productId` INTEGER NOT NULL,
    `lastPrice` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`customerId`, `productId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `purchase_orders_salesInvoiceId_key` ON `purchase_orders`(`salesInvoiceId`);

-- AddForeignKey
ALTER TABLE `purchase_orders` ADD CONSTRAINT `purchase_orders_salesInvoiceId_fkey` FOREIGN KEY (`salesInvoiceId`) REFERENCES `sales_invoices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_salesInvoiceId_fkey` FOREIGN KEY (`salesInvoiceId`) REFERENCES `sales_invoices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_invoices` ADD CONSTRAINT `sales_invoices_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_invoices` ADD CONSTRAINT `sales_invoices_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_invoice_items` ADD CONSTRAINT `sales_invoice_items_salesInvoiceId_fkey` FOREIGN KEY (`salesInvoiceId`) REFERENCES `sales_invoices`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_invoice_items` ADD CONSTRAINT `sales_invoice_items_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_prices` ADD CONSTRAINT `customer_prices_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_prices` ADD CONSTRAINT `customer_prices_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
