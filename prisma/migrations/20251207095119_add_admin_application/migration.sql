-- AlterTable
ALTER TABLE "User" ADD COLUMN "adminApplicationDate" DATETIME;
ALTER TABLE "User" ADD COLUMN "adminApplicationMessage" TEXT;
ALTER TABLE "User" ADD COLUMN "adminApplicationStatus" TEXT DEFAULT 'NONE';
