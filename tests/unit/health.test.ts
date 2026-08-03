import { describe, expect, it } from "vitest";

import { createHealthPayload, SERVICE_NAME } from "../../src/domain/system/health";

describe("health payload", () => {
  it("identifies a ready project skeleton", () => {
    expect(createHealthPayload()).toEqual({
      status: "ok",
      service: SERVICE_NAME,
    });
  });
});
