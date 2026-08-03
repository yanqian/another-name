// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExplorePlaceNames } from "@/components/place-names/ExplorePlaceNames";

const area = { minLatitude: "1.2", maxLatitude: "1.4", minLongitude: "103.7", maxLongitude: "104.0" };
const item = {
  id: "11111111-1111-4111-8111-111111111111", name: "树下的五分钟 🌿", story: "यह कहानी सार्वजनिक है。", memoryDate: null,
  displayLatitude: 1.3, displayLongitude: 103.8, locationPrecision: "Approximate" as const,
  locationPrecisionWording: "Approximate location", createdAt: "2026-01-01T00:00:00.000Z",
  publishedAt: "2026-01-01T00:00:00.000Z", detailUrl: "/place/11111111-1111-4111-8111-111111111111",
};
const jsonResponse = (body: unknown, ok = true) => ({ ok, json: async () => body }) as Response;

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("ExplorePlaceNames", () => {
  it("loads current area, Newest, and Random with stable Unicode links", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ items: [item] }))
      .mockResolvedValueOnce(jsonResponse({ items: [item] }))
      .mockResolvedValueOnce(jsonResponse({ item }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ExplorePlaceNames initialMode="area" area={area} />);

    const link = await screen.findByRole("link", { name: item.name });
    expect(link.getAttribute("href")).toBe(item.detailUrl);
    expect(screen.getByText(item.story)).toBeTruthy();
    expect(fetchMock.mock.calls[0][0]).toContain("minLatitude=1.2");
    await user.click(screen.getByRole("button", { name: "Newest" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[1][0]).toContain("minLatitude=-90");
    await user.click(screen.getByRole("button", { name: "Random" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(fetchMock.mock.calls[2][0]).toBe("/api/place-names/random");
  });

  it("shows retryable error and a quiet empty result", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse({}, false)).mockResolvedValueOnce(jsonResponse({ items: [] }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ExplorePlaceNames initialMode="newest" area={area} />);
    await user.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByText("No names are held in this view yet.")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
