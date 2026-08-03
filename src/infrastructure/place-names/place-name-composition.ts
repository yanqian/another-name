import { PlaceNameApplication } from "@/application/place-names/place-name-application";
import { prisma } from "@/infrastructure/database/prisma";
import { PrismaPlaceNameRepository } from "@/infrastructure/place-names/prisma-place-name-repository";

export const placeNameApplication = new PlaceNameApplication(
  new PrismaPlaceNameRepository(prisma),
);
