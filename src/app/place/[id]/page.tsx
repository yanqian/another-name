import { notFound } from "next/navigation";

import { ApplicationError } from "@/application/place-names/application-error";
import { PlaceDetailView } from "@/components/place-names/PlaceDetailView";
import { placeNameApplication } from "@/infrastructure/place-names/place-name-composition";

async function loadPlace(id: string) {
  try {
    return await Promise.all([
      placeNameApplication.detail(id),
      placeNameApplication.nearby(id),
    ]);
  } catch (error) {
    if (error instanceof ApplicationError && (error.code === "NOT_FOUND" || error.code === "VALIDATION_ERROR")) notFound();
    throw error;
  }
}

export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ item }, { items: nearby }] = await loadPlace(id);
  return <PlaceDetailView item={item} nearby={nearby} />;
}
