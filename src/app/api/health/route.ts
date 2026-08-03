import { createHealthPayload } from "@/domain/system/health";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(createHealthPayload());
}
