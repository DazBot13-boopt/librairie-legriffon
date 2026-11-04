-- CreateEnum
CREATE TYPE "TrainingTheme" AS ENUM ('KABBALE', 'GNOSE', 'PHILOSOPHIE', 'ALCHIMIE');

-- CreateEnum
CREATE TYPE "TrainingMode" AS ENUM ('PRESENTIEL', 'DISTANCE', 'HYBRIDE');

-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('PENDING', 'ACTIVE', 'CANCELLED', 'FAILED');

-- DropForeignKey
ALTER TABLE "payment_events" DROP CONSTRAINT "payment_events_orderId_fkey";

-- AlterTable
ALTER TABLE "payment_events" DROP COLUMN "orderId",
ADD COLUMN     "subjectId" TEXT NOT NULL,
ADD COLUMN     "subjectType" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "trainings" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "theme" "TrainingTheme" NOT NULL,
    "mode" "TrainingMode" NOT NULL,
    "priceCfa" INTEGER NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "durationMin" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL,
    "seatsRemaining" INTEGER NOT NULL,
    "location" TEXT,
    "remoteLink" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trainings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_registrations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "trainingId" TEXT NOT NULL,
    "status" "RegistrationStatus" NOT NULL DEFAULT 'PENDING',
    "pricePaidCfa" INTEGER NOT NULL,
    "fedapayTransactionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "training_registrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "box_plans" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "billingPeriodMonths" INTEGER NOT NULL,
    "priceCfa" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "box_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "boxPlanId" TEXT NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'PENDING',
    "currentPeriodStart" TIMESTAMP(3),
    "currentPeriodEnd" TIMESTAMP(3),
    "fedapayTransactionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trainings_slug_key" ON "trainings"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "training_registrations_fedapayTransactionId_key" ON "training_registrations"("fedapayTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "training_registrations_userId_trainingId_key" ON "training_registrations"("userId", "trainingId");

-- CreateIndex
CREATE UNIQUE INDEX "box_plans_slug_key" ON "box_plans"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_fedapayTransactionId_key" ON "subscriptions"("fedapayTransactionId");

-- AddForeignKey
ALTER TABLE "training_registrations" ADD CONSTRAINT "training_registrations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_registrations" ADD CONSTRAINT "training_registrations_trainingId_fkey" FOREIGN KEY ("trainingId") REFERENCES "trainings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_boxPlanId_fkey" FOREIGN KEY ("boxPlanId") REFERENCES "box_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

