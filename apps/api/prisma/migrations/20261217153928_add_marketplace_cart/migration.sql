-- CreateTable
CREATE TABLE `marketplace_cart_lines` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(30) NOT NULL,
    `productId` INTEGER NOT NULL,
    `supplierId` INTEGER NULL,
    `qty` INTEGER NOT NULL,
    `price` INTEGER NOT NULL,
    `adds` VARCHAR(255) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `marketplace_cart_lines_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `marketplace_cart_lines` ADD CONSTRAINT `marketplace_cart_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `marketplace_cart_lines` ADD CONSTRAINT `marketplace_cart_lines_supplierId_fkey` FOREIGN KEY (`supplierId`) REFERENCES `suppliers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
