/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `supplier` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[no_telp]` on the table `supplier` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `email` to the `supplier` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `supplier` ADD COLUMN `email` VARCHAR(255) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `supplier_email_key` ON `supplier`(`email`);

-- CreateIndex
CREATE UNIQUE INDEX `supplier_no_telp_key` ON `supplier`(`no_telp`);
