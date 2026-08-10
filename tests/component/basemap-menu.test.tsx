// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BasemapMenu } from "@/components/map/BasemapMenu";
import type { BasemapMode } from "@/components/map/map-style";

afterEach(cleanup);

function ControlledMenu({ onChange = vi.fn() }: { onChange?: (value: BasemapMode) => void }) {
  const [value, setValue] = useState<BasemapMode>("map");
  const [open, setOpen] = useState(false);
  return (
    <>
      <BasemapMenu
        value={value}
        open={open}
        onOpenChange={setOpen}
        onChange={(nextValue) => {
          setValue(nextValue);
          onChange(nextValue);
        }}
      />
      <button type="button">Outside</button>
    </>
  );
}

describe("BasemapMenu", () => {
  it("opens Map above Satellite and changes the controlled value", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledMenu onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Map background: Map" }));
    expect(screen.getAllByRole("menuitemradio").map((item) => item.textContent)).toEqual([
      "Map",
      "Satellite",
    ]);
    expect(screen.getByRole("menuitemradio", { name: "Map" }).getAttribute("aria-checked")).toBe("true");

    await user.click(screen.getByRole("menuitemradio", { name: "Satellite" }));
    expect(onChange).toHaveBeenCalledWith("satellite");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Map background: Satellite" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("supports arrow navigation, Escape focus return, and outside dismissal", async () => {
    const user = userEvent.setup();
    render(<ControlledMenu />);
    const trigger = screen.getByRole("button", { name: "Map background: Map" });

    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitemradio", { name: "Map" }));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitemradio", { name: "Satellite" }));
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
    expect(screen.queryByRole("menu")).toBeNull();

    await user.click(trigger);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
