/*
  Warnings:

  - You are about to drop the column `avgCost` on the `products` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `products` DROP COLUMN `avgCost`,
    ADD COLUMN `costPrice` INTEGER NOT NULL DEFAULT 0;
