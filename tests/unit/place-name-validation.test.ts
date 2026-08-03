import { describe, expect, it } from "vitest";

import { createPlaceNameSchema } from "@/domain/place-names/place-name-validation";

const validInput = {
  name: "A name",
  displayLatitude: 1.29,
  displayLongitude: 103.85,
  locationPrecision: "Approximate",
} as const;

describe("createPlaceNameSchema", () => {
  it("accepts and preserves Unicode content by code point", () => {
    const input = {
      ...validInput,
      name: "长椅旁的风 🌿",
      story: "यह जगह हमारी याद रखती है。",
      memoryDate: "2024-02-29",
    };

    const parsed = createPlaceNameSchema.parse(input);

    expect(parsed.name).toBe(input.name);
    expect(parsed.story).toBe(input.story);
    expect(parsed.memoryDate).toEqual(new Date("2024-02-29T00:00:00.000Z"));
  });

  it("counts astral Unicode characters without UTF-16 double counting", () => {
    expect(() =>
      createPlaceNameSchema.parse({ ...validInput, name: "🌿".repeat(80) }),
    ).not.toThrow();
    expect(() =>
      createPlaceNameSchema.parse({ ...validInput, name: "🌿".repeat(81) }),
    ).toThrow();
  });

  it("accepts omitted optional fields and normalizes an empty story", () => {
    expect(createPlaceNameSchema.parse(validInput)).toMatchObject(validInput);
    expect(
      createPlaceNameSchema.parse({ ...validInput, story: "" }).story,
    ).toBeUndefined();
  });

  it("rejects invalid content, coordinates, precision, and dates", () => {
    const invalidInputs = [
      { ...validInput, name: "   " },
      { ...validInput, story: "界".repeat(2_001) },
      { ...validInput, displayLatitude: 91 },
      { ...validInput, displayLongitude: -181 },
      { ...validInput, locationPrecision: "Hidden" },
      { ...validInput, memoryDate: "2023-02-29" },
      { ...validInput, memoryDate: "02/03/2024" },
    ];

    for (const input of invalidInputs) {
      expect(createPlaceNameSchema.safeParse(input).success).toBe(false);
    }
  });
});
