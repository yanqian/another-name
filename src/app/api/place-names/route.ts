import {
  jsonInterface,
  readJsonBody,
} from "@/application/place-names/http-response";
import { placeNameApplication } from "@/infrastructure/place-names/place-name-composition";

export async function POST(request: Request) {
  return jsonInterface(
    async () => placeNameApplication.create(await readJsonBody(request)),
    201,
  );
}

export async function GET(request: Request) {
  const parameters = Object.fromEntries(new URL(request.url).searchParams);
  return jsonInterface(() => placeNameApplication.viewport(parameters));
}
