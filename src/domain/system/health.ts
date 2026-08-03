export const SERVICE_NAME = "another-name";

export function createHealthPayload() {
  return {
    status: "ok" as const,
    service: SERVICE_NAME,
  };
}
