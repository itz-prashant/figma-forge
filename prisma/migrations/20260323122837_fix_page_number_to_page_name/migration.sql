/*
  Warnings:

  - You are about to drop the column `pageNumber` on the `Page` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Page" DROP COLUMN "pageNumber",
ADD COLUMN     "pageName" TEXT;
