// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PlaceNamePlacement } from "@/components/place-names/PlaceNamePlacement";

const selectedPoint = { latitude: 1.29027, longitude: 103.851959 };

const response = (body: unknown, ok = true) =>
  ({ ok, json: async () => body }) as Response;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("PlaceNamePlacement runtime journey", () => {
  it("submits an Exact Unicode name once with the confirmed point", async () => {
    const user = userEvent.setup();
    const onPlaced = vi.fn();
    const fetchMock = vi.fn().mockResolvedValue(
      response({ id: "11111111-1111-4111-8111-111111111111", detailUrl: "/place/11111111-1111-4111-8111-111111111111" }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<PlaceNamePlacement selectedPoint={selectedPoint} onCancel={vi.fn()} onPlaced={onPlaced} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "傍晚的长椅 🌿");
    await user.type(screen.getByRole("textbox", { name: /Story/ }), "ここで待った。");
    await user.click(screen.getByRole("radio", { name: /^Exact/ }));
    await user.click(screen.getByRole("button", { name: "Preview" }));
    await user.click(screen.getByRole("button", { name: "Place this name" }));

    await waitFor(() => expect(onPlaced).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenCalledOnce();
    const request = fetchMock.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(request.body as string)).toMatchObject({
      name: "傍晚的长椅 🌿",
      story: "ここで待った。",
      locationPrecision: "Exact",
      displayLatitude: selectedPoint.latitude,
      displayLongitude: selectedPoint.longitude,
    });
  });

  it("defaults to Approximate and never serializes the selected point", async () => {
    const user = userEvent.setup();
    const onPlaced = vi.fn();
    const fetchMock = vi.fn().mockResolvedValue(
      response({ id: "22222222-2222-4222-8222-222222222222", detailUrl: "/place/22222222-2222-4222-8222-222222222222" }),
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValueOnce(0);

    render(<PlaceNamePlacement selectedPoint={selectedPoint} onCancel={vi.fn()} onPlaced={onPlaced} />);
    expect((screen.getByRole("radio", { name: /^Approximate/ }) as HTMLInputElement).checked).toBe(true);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "A shifted name");
    await user.click(screen.getByRole("button", { name: "Preview" }));
    await user.click(screen.getByRole("button", { name: "Place this name" }));

    await waitFor(() => expect(onPlaced).toHaveBeenCalledOnce());
    const request = fetchMock.mock.calls[0][1] as RequestInit;
    const payload = JSON.parse(request.body as string);
    expect(payload.locationPrecision).toBe("Approximate");
    expect(payload.displayLatitude).not.toBe(selectedPoint.latitude);
    expect(payload).not.toHaveProperty("selectedPoint");
    expect(payload).not.toHaveProperty("latitude");
    expect(payload).not.toHaveProperty("longitude");
  });

  it("preserves the preview and retries after a server failure", async () => {
    const user = userEvent.setup();
    const onPlaced = vi.fn();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response({ error: { message: "Please try this name again." } }, false))
      .mockResolvedValueOnce(
        response({ id: "33333333-3333-4333-8333-333333333333", detailUrl: "/place/33333333-3333-4333-8333-333333333333" }),
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<PlaceNamePlacement selectedPoint={selectedPoint} onCancel={vi.fn()} onPlaced={onPlaced} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "A name that remains");
    await user.click(screen.getByRole("button", { name: "Preview" }));
    await user.click(screen.getByRole("button", { name: "Place this name" }));

    expect((await screen.findByRole("alert")).textContent).toContain("Please try this name again.");
    expect(screen.getByRole("heading", { name: "A name that remains" })).toBeTruthy();
    const retry = screen.getByRole("button", { name: "Place this name" });
    expect((retry as HTMLButtonElement).disabled).toBe(false);
    await user.click(retry);

    await waitFor(() => expect(onPlaced).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
