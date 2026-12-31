BEGIN;
-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "sdfs";

-- CreateEnum
CREATE TYPE "sdfs"."Role" AS ENUM ('ADMIN', 'TEACHER', 'STUDENT');

-- CreateEnum
CREATE TYPE "sdfs"."AssessmentType" AS ENUM ('ASSIGNMENT', 'QUIZ', 'MID_TERM', 'FINAL_TERM');

-- CreateTable
CREATE TABLE "sdfs"."User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "sdfs"."Role" NOT NULL DEFAULT 'STUDENT',
    "registrationNumber" TEXT,
    "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."Semester" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Semester_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."Module" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "semesterLevel" INTEGER NOT NULL DEFAULT 1,
    "department" TEXT NOT NULL DEFAULT 'BSCS',
    "section" TEXT NOT NULL DEFAULT 'A',
    "academicYear" INTEGER NOT NULL DEFAULT 2026,
    "academicSemester" TEXT NOT NULL DEFAULT 'Fall',
    "courseId" INTEGER,
    "teacherId" INTEGER,
    "outlineName" TEXT,
    "outlineUrl" TEXT,
    "registeredStudentsName" TEXT,
    "registeredStudentsUrl" TEXT,
    "lectureProgressName" TEXT,
    "lectureProgressUrl" TEXT,
    "recapSheetName" TEXT,
    "recapSheetUrl" TEXT,
    "fcarName" TEXT,
    "fcarUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Module_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."StudentEnrollment" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "moduleId" INTEGER NOT NULL,
    "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudentEnrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."Material" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "moduleId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Material_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."ActivityFolder" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "studentId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ActivityFolder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."FolderDoc" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "fileUrlOrLink" TEXT NOT NULL,
    "activityFolderId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FolderDoc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."Course" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "prerequisite" TEXT,
    "creditHours" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."Assessment" (
    "id" SERIAL NOT NULL,
    "type" "sdfs"."AssessmentType" NOT NULL,
    "sequenceNo" INTEGER,
    "marks" DOUBLE PRECISION NOT NULL,
    "startDate" TEXT NOT NULL,
    "endDate" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "solutionFileName" TEXT,
    "solutionShowToStudent" BOOLEAN NOT NULL DEFAULT false,
    "bestFileName" TEXT,
    "avgFileName" TEXT,
    "worstFileName" TEXT,
    "title" TEXT,
    "isAssigned" BOOLEAN NOT NULL DEFAULT false,
    "moduleId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."Announcement" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "moduleId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Announcement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sdfs"."Submission" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "assessmentId" INTEGER NOT NULL,
    "fileName" TEXT,
    "fileUrl" TEXT,
    "marksObtained" DOUBLE PRECISION,
    "feedback" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "sdfs"."User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_registrationNumber_key" ON "sdfs"."User"("registrationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "StudentEnrollment_studentId_moduleId_key" ON "sdfs"."StudentEnrollment"("studentId", "moduleId");

-- CreateIndex
CREATE UNIQUE INDEX "Course_code_key" ON "sdfs"."Course"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Submission_studentId_assessmentId_key" ON "sdfs"."Submission"("studentId", "assessmentId");

-- AddForeignKey
ALTER TABLE "sdfs"."Module" ADD CONSTRAINT "Module_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "sdfs"."Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."Module" ADD CONSTRAINT "Module_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "sdfs"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "sdfs"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "sdfs"."Module"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."Material" ADD CONSTRAINT "Material_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "sdfs"."Module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."ActivityFolder" ADD CONSTRAINT "ActivityFolder_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "sdfs"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."FolderDoc" ADD CONSTRAINT "FolderDoc_activityFolderId_fkey" FOREIGN KEY ("activityFolderId") REFERENCES "sdfs"."ActivityFolder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."Assessment" ADD CONSTRAINT "Assessment_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "sdfs"."Module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."Announcement" ADD CONSTRAINT "Announcement_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "sdfs"."Module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."Submission" ADD CONSTRAINT "Submission_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "sdfs"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sdfs"."Submission" ADD CONSTRAINT "Submission_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "sdfs"."Assessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;
