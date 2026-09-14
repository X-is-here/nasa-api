-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "EntityType" AS ENUM ('APOD', 'MARS_PHOTO', 'ASTEROID');

-- CreateEnum
CREATE TYPE "SyncStatus" AS ENUM ('IN_PROGRESS', 'SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "isRevoked" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "apods" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "hdUrl" TEXT,
    "mediaType" TEXT NOT NULL,
    "serviceVersion" TEXT NOT NULL,
    "copyright" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "apods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mars_rovers" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "landingDate" TEXT NOT NULL,
    "launchDate" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "maxSol" INTEGER NOT NULL,
    "maxDate" TEXT NOT NULL,
    "totalPhotos" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mars_rovers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mars_cameras" (
    "id" SERIAL NOT NULL,
    "nasaId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "roverId" INTEGER NOT NULL,

    CONSTRAINT "mars_cameras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mars_photos" (
    "id" INTEGER NOT NULL,
    "sol" INTEGER NOT NULL,
    "imgSrc" TEXT NOT NULL,
    "earthDate" TEXT NOT NULL,
    "roverId" INTEGER NOT NULL,
    "cameraId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mars_photos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asteroids" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nasaJplUrl" TEXT NOT NULL,
    "absoluteMagnitudeH" DOUBLE PRECISION NOT NULL,
    "estimatedDiameterMin" DOUBLE PRECISION NOT NULL,
    "estimatedDiameterMax" DOUBLE PRECISION NOT NULL,
    "isPotentiallyHazardous" BOOLEAN NOT NULL,
    "closeApproachDate" TEXT NOT NULL,
    "missDistanceKm" DOUBLE PRECISION NOT NULL,
    "relativeVelocityKmh" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "asteroids_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "favorites" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "entityType" "EntityType" NOT NULL,
    "apodId" TEXT,
    "marsPhotoId" INTEGER,
    "asteroidId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collections" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_items" (
    "id" TEXT NOT NULL,
    "collectionId" TEXT NOT NULL,
    "entityType" "EntityType" NOT NULL,
    "entityId" TEXT NOT NULL,
    "notes" TEXT,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "collection_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sync_logs" (
    "id" TEXT NOT NULL,
    "targetEntity" TEXT NOT NULL,
    "status" "SyncStatus" NOT NULL,
    "recordsSynced" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "sync_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_key" ON "refresh_tokens"("token");

-- CreateIndex
CREATE INDEX "refresh_tokens_userId_idx" ON "refresh_tokens"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "apods_date_key" ON "apods"("date");

-- CreateIndex
CREATE INDEX "apods_date_idx" ON "apods"("date");

-- CreateIndex
CREATE UNIQUE INDEX "mars_rovers_name_key" ON "mars_rovers"("name");

-- CreateIndex
CREATE UNIQUE INDEX "mars_cameras_nasaId_roverId_key" ON "mars_cameras"("nasaId", "roverId");

-- CreateIndex
CREATE INDEX "mars_photos_earthDate_idx" ON "mars_photos"("earthDate");

-- CreateIndex
CREATE INDEX "mars_photos_roverId_sol_idx" ON "mars_photos"("roverId", "sol");

-- CreateIndex
CREATE INDEX "asteroids_closeApproachDate_idx" ON "asteroids"("closeApproachDate");

-- CreateIndex
CREATE INDEX "asteroids_isPotentiallyHazardous_idx" ON "asteroids"("isPotentiallyHazardous");

-- CreateIndex
CREATE UNIQUE INDEX "favorites_userId_apodId_key" ON "favorites"("userId", "apodId");

-- CreateIndex
CREATE UNIQUE INDEX "favorites_userId_marsPhotoId_key" ON "favorites"("userId", "marsPhotoId");

-- CreateIndex
CREATE UNIQUE INDEX "favorites_userId_asteroidId_key" ON "favorites"("userId", "asteroidId");

-- CreateIndex
CREATE UNIQUE INDEX "collection_items_collectionId_entityType_entityId_key" ON "collection_items"("collectionId", "entityType", "entityId");

-- CreateIndex
CREATE INDEX "sync_logs_targetEntity_status_idx" ON "sync_logs"("targetEntity", "status");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mars_cameras" ADD CONSTRAINT "mars_cameras_roverId_fkey" FOREIGN KEY ("roverId") REFERENCES "mars_rovers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mars_photos" ADD CONSTRAINT "mars_photos_roverId_fkey" FOREIGN KEY ("roverId") REFERENCES "mars_rovers"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mars_photos" ADD CONSTRAINT "mars_photos_cameraId_fkey" FOREIGN KEY ("cameraId") REFERENCES "mars_cameras"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_apodId_fkey" FOREIGN KEY ("apodId") REFERENCES "apods"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_marsPhotoId_fkey" FOREIGN KEY ("marsPhotoId") REFERENCES "mars_photos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_asteroidId_fkey" FOREIGN KEY ("asteroidId") REFERENCES "asteroids"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_items" ADD CONSTRAINT "collection_items_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
