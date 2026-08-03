import { jsonInterface } from "@/application/place-names/http-response";
import { placeNameApplication } from "@/infrastructure/place-names/place-name-composition";

export async function GET(request: Request) {
  const parameters = Object.fromEntries(new URL(request.url).searchParams);
  return jsonInterface(() => placeNameApplication.explore(parameters));
}
