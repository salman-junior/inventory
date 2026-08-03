/*
  Warnings:

  - A unique constraint covering the columns `[no_telp]` on the table `user` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `user_no_telp_key` ON `user`(`no_telp`);
