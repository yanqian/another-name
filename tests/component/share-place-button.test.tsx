// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SharePlaceButton } from "@/components/place-names/SharePlaceButton";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("SharePlaceButton", () => {
  it("uses Web Share when available", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { configurable: true, value: share });
    render(<SharePlaceButton name="A local name" />);
    await userEvent.click(screen.getByRole("button", { name: "Share this name" }));
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ title: "A local name", url: window.location.href }));
    expect(await screen.findByText("Shared.")).toBeTruthy();
  });

  it("copies the current URL when Web Share is unavailable and announces errors", async () => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<SharePlaceButton name="A local name" />);
    const button = screen.getByRole("button", { name: "Share this name" });
    await userEvent.click(button);
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(await screen.findByText("Link copied.")).toBeTruthy();
    await userEvent.click(button);
    expect(await screen.findByText(/could not be shared/)).toBeTruthy();
  });
});
