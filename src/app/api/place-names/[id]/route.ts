import { jsonInterface } from "@/application/place-names/http-response";
import { placeNameApplication } from "@/infrastructure/place-names/place-name-composition";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return jsonInterface(() => placeNameApplication.detail(id));
}
