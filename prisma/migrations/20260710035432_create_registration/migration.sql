-- CreateEnum
CREATE TYPE "ProgramType" AS ENUM ('competition', 'workshop');

-- CreateEnum
CREATE TYPE "TicketType" AS ENUM ('competitor', 'audience');

-- CreateEnum
CREATE TYPE "CompetitionCategory" AS ENUM ('solo', 'duo', 'team');

-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('pending_payment', 'registered', 'paid', 'cancelled');

-- CreateTable
CREATE TABLE "registrations" (
    "id" UUID NOT NULL,
    "registration_code" TEXT NOT NULL,
    "program_slug" TEXT NOT NULL,
    "program_title" TEXT NOT NULL,
    "program_type" "ProgramType" NOT NULL,
    "ticket_types" "TicketType"[],
    "full_name" TEXT NOT NULL,
    "stage_name" TEXT,
    "date_of_birth" DATE NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "social_link" TEXT,
    "city" TEXT NOT NULL,
    "category" "CompetitionCategory",
    "dance_style" TEXT,
    "crew_name" TEXT,
    "experience" TEXT,
    "note" VARCHAR(500),
    "accepted_terms" BOOLEAN NOT NULL,
    "amount" INTEGER NOT NULL,
    "transfer_content" TEXT NOT NULL,
    "ticket_summary" TEXT NOT NULL,
    "status" "RegistrationStatus" NOT NULL DEFAULT 'pending_payment',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "registrations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "registrations_registration_code_key" ON "registrations"("registration_code");

-- CreateIndex
CREATE INDEX "registrations_email_idx" ON "registrations"("email");

-- CreateIndex
CREATE INDEX "registrations_phone_idx" ON "registrations"("phone");

-- CreateIndex
CREATE INDEX "registrations_status_idx" ON "registrations"("status");
