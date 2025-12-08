-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "GeetStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "SubmissionType" AS ENUM ('NEW_GEET', 'TRANSLATION', 'EDIT_SUGGESTION');

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('PENDING', 'IN_REVIEW', 'ACCEPTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AdminApplicationStatus" AS ENUM ('NONE', 'PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "adminApplicationStatus" "AdminApplicationStatus" DEFAULT 'NONE',
    "adminApplicationMessage" TEXT,
    "adminApplicationDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Geet" (
    "id" TEXT NOT NULL,
    "canonicalTitle" TEXT,
    "slug" TEXT NOT NULL,
    "status" "GeetStatus" NOT NULL DEFAULT 'PUBLISHED',
    "youtubeUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,

    CONSTRAINT "Geet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeetContent" (
    "id" TEXT NOT NULL,
    "geetId" TEXT NOT NULL,
    "hindi" TEXT,
    "romanHindi" TEXT,
    "english" TEXT,
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeetContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "geetId" TEXT,
    "type" "SubmissionType" NOT NULL DEFAULT 'NEW_GEET',
    "submittedTitle" TEXT,
    "submittedHindi" TEXT,
    "submittedRomanHindi" TEXT,
    "submittedEnglish" TEXT,
    "submittedMessage" TEXT,
    "submittedYoutubeUrl" TEXT,
    "notes" TEXT,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Geet_slug_key" ON "Geet"("slug");

-- AddForeignKey
ALTER TABLE "Geet" ADD CONSTRAINT "Geet_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeetContent" ADD CONSTRAINT "GeetContent_geetId_fkey" FOREIGN KEY ("geetId") REFERENCES "Geet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_geetId_fkey" FOREIGN KEY ("geetId") REFERENCES "Geet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
