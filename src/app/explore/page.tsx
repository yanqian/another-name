import { ExplorePlaceNames, type ExploreMode } from "@/components/place-names/ExplorePlaceNames";

const SINGAPORE_AREA = {
  minLatitude: "1.20",
  maxLatitude: "1.38",
  minLongitude: "103.70",
  maxLongitude: "104.05",
};

export default async function ExplorePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const parameters = await searchParams;
  const requestedMode = typeof parameters.mode === "string" ? parameters.mode : "area";
  const initialMode: ExploreMode = ["area", "newest", "random"].includes(requestedMode)
    ? (requestedMode as ExploreMode)
    : "area";
  const value = (key: keyof typeof SINGAPORE_AREA) =>
    typeof parameters[key] === "string" ? parameters[key] : SINGAPORE_AREA[key];

  return <ExplorePlaceNames initialMode={initialMode} area={{
    minLatitude: value("minLatitude"), maxLatitude: value("maxLatitude"),
    minLongitude: value("minLongitude"), maxLongitude: value("maxLongitude"),
  }} />;
}
