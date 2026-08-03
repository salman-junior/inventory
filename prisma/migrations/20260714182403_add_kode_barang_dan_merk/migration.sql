/*
  Warnings:

  - A unique constraint covering the columns `[kode_barang]` on the table `barang` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `kode_barang` to the `barang` table without a default value. This is not possible if the table is not empty.
  - Added the required column `merk` to the `barang` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `barang` ADD COLUMN `kode_barang` VARCHAR(50) NOT NULL,
    ADD COLUMN `merk` VARCHAR(100) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `barang_kode_barang_key` ON `barang`(`kode_barang`);

-- CreateIndex
CREATE INDEX `barang_nama_idx` ON `barang`(`nama`);

-- RenameIndex
ALTER TABLE `barang` RENAME INDEX `barang_supplier_id_fkey` TO `barang_supplier_id_idx`;
