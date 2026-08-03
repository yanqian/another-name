import { jsonInterface } from "@/application/place-names/http-response";
import { placeNameApplication } from "@/infrastructure/place-names/place-name-composition";

export async function GET() {
  return jsonInterface(() => placeNameApplication.random());
}
