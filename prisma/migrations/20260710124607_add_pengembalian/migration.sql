/*
  Warnings:

  - You are about to alter the column `kategori` on the `barang` table. The data in that column could be lost. The data in that column will be cast from `VarChar(255)` to `Enum(EnumId(1))`.
  - You are about to drop the column `tanggal_pengembalian` on the `peminjaman` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `rusak` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `barang` MODIFY `kategori` ENUM('Elektronik', 'ATK', 'Furniture', 'Lainnya') NOT NULL;

-- AlterTable
ALTER TABLE `peminjaman` DROP COLUMN `tanggal_pengembalian`,
    MODIFY `status` ENUM('dipinjam', 'dikembalikan', 'rusak') NOT NULL DEFAULT 'dipinjam';

-- AlterTable
ALTER TABLE `rusak` ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    MODIFY `status` ENUM('Ringan', 'Parah') NOT NULL;

-- AlterTable
ALTER TABLE `user` MODIFY `role` ENUM('admin', 'user') NOT NULL DEFAULT 'user';

-- CreateTable
CREATE TABLE `pengembalian` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `peminjaman_id` INTEGER NOT NULL,
    `tanggal_pengembalian` DATE NOT NULL,
    `kondisi_barang` ENUM('baik', 'rusak_ringan', 'rusak_berat') NOT NULL,
    `bukti_pengembalian` VARCHAR(255) NULL,
    `catatan` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `pengembalian_peminjaman_id_key`(`peminjaman_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `pengembalian` ADD CONSTRAINT `pengembalian_peminjaman_id_fkey` FOREIGN KEY (`peminjaman_id`) REFERENCES `peminjaman`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
