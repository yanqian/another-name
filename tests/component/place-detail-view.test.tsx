// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { PublicPlaceNameDetail } from "@/application/place-names/public-contracts";
import { PlaceDetailView } from "@/components/place-names/PlaceDetailView";

vi.mock("@/components/map/PlaceContextMap", () => ({
  PlaceContextMap: ({ name }: { name: string }) => <div aria-label={`Public map context for ${name}`} />,
}));

const item: PublicPlaceNameDetail = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "黄昏のベンチ 🌿",
  story: "A story that remains complete.",
  memoryDate: "2024-02-29",
  createdAt: "2026-08-03T00:00:00.000Z",
  publishedAt: "2026-08-03T00:00:00.000Z",
  displayLatitude: 1.29,
  displayLongitude: 103.85,
  locationPrecision: "Approximate",
  locationPrecisionWording: "Approximate location — the public point is shifted about 80–150 metres.",
  detailUrl: "/place/11111111-1111-4111-8111-111111111111",
};

afterEach(cleanup);

describe("PlaceDetailView", () => {
  it("renders the complete name first, optional content, public context, and equal nearby links", () => {
    render(<PlaceDetailView item={item} nearby={[
      { id: "a", name: "First peer", displayLatitude: 1.29, displayLongitude: 103.85, locationPrecision: "Exact", detailUrl: "/place/a", distanceMetres: 20 },
      { id: "b", name: "Second peer", displayLatitude: 1.29, displayLongitude: 103.85, locationPrecision: "Approximate", detailUrl: "/place/b", distanceMetres: 30 },
    ]} />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(item.name);
    expect(screen.getByText(item.story!)).toBeTruthy();
    expect(screen.getByText("29 February 2024")).toBeTruthy();
    expect(screen.getByText(item.locationPrecisionWording)).toBeTruthy();
    expect(screen.getByLabelText(`Public map context for ${item.name}`)).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Other names around here" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "First peer" }).getAttribute("href")).toBe("/place/a");
  });

  it("quietly handles absent optional fields and an empty nearby area", () => {
    render(<PlaceDetailView item={{ ...item, story: null, memoryDate: null }} nearby={[]} />);
    expect(screen.queryByText("Memory date")).toBeNull();
    expect(screen.getByText("This area is quiet for now.")).toBeTruthy();
  });
});
