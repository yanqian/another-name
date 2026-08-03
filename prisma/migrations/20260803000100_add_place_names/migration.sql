CREATE TYPE "LocationPrecision" AS ENUM ('Exact', 'Approximate');

CREATE TABLE "PlaceName" (
    "id" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "story" TEXT,
    "memoryDate" DATE,
    "displayLatitude" DOUBLE PRECISION NOT NULL,
    "displayLongitude" DOUBLE PRECISION NOT NULL,
    "locationPrecision" "LocationPrecision" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlaceName_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PlaceName_publishedAt_idx" ON "PlaceName"("publishedAt");
CREATE INDEX "PlaceName_displayLatitude_displayLongitude_idx" ON "PlaceName"("displayLatitude", "displayLongitude");
