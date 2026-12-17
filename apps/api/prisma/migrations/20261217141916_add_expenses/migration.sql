-- CreateTable
CREATE TABLE `expense_categories` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `expense_categories_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `expenses` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATE NOT NULL,
    `amount` INTEGER NOT NULL,
    `note` VARCHAR(255) NULL,
    `categoryId` INTEGER NOT NULL,
    `voidedAt` DATETIME(3) NULL,
    `createdById` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `expenses_date_idx`(`date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `expense_categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;


-- Kategori awal
INSERT INTO `expense_categories` (`name`, `updatedAt`) VALUES
  ('Gaji & Upah', CURRENT_TIMESTAMP(3)),
  ('Sewa', CURRENT_TIMESTAMP(3)),
  ('Ongkir Pembelian', CURRENT_TIMESTAMP(3)),
  ('Transport & Pengiriman', CURRENT_TIMESTAMP(3)),
  ('Listrik, Air & Internet', CURRENT_TIMESTAMP(3)),
  ('Packing', CURRENT_TIMESTAMP(3)),
  ('Biaya Marketplace', CURRENT_TIMESTAMP(3)),
  ('Iklan & Promosi', CURRENT_TIMESTAMP(3)),
  ('Perlengkapan Kantor', CURRENT_TIMESTAMP(3)),
  ('Perawatan & Perbaikan', CURRENT_TIMESTAMP(3)),
  ('Biaya Bank', CURRENT_TIMESTAMP(3)),
  ('Lain-lain', CURRENT_TIMESTAMP(3));