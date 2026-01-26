/*
  Warnings:

  - You are about to drop the column `job_description` on the `job_applications` table. All the data in the column will be lost.
  - You are about to drop the column `content` on the `resumes` table. All the data in the column will be lost.
  - You are about to drop the column `url` on the `resumes` table. All the data in the column will be lost.
  - Added the required column `email` to the `resumes` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "job_applications" DROP COLUMN "job_description",
ADD COLUMN     "description" TEXT,
ADD COLUMN     "employment_type" VARCHAR(50),
ADD COLUMN     "experience_level" VARCHAR(50),
ADD COLUMN     "location" JSONB,
ADD COLUMN     "preferred_skills" JSONB,
ADD COLUMN     "required_skills" JSONB;

-- AlterTable
ALTER TABLE "resumes" DROP COLUMN "content",
DROP COLUMN "url",
ADD COLUMN     "courses" JSONB,
ADD COLUMN     "education" JSONB,
ADD COLUMN     "email" VARCHAR(255) NOT NULL,
ADD COLUMN     "experience" JSONB,
ADD COLUMN     "github" VARCHAR(255),
ADD COLUMN     "job_apply_id" INTEGER,
ADD COLUMN     "location" JSONB,
ADD COLUMN     "phone" VARCHAR(50),
ADD COLUMN     "projects" JSONB,
ADD COLUMN     "skills" JSONB,
ADD COLUMN     "summary" TEXT;
