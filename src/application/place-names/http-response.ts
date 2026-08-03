import { ApplicationError } from "@/application/place-names/application-error";

export async function jsonInterface(
  operation: () => Promise<unknown>,
  successStatus = 200,
) {
  try {
    return Response.json(await operation(), { status: successStatus });
  } catch (error) {
    if (error instanceof ApplicationError) {
      return Response.json(
        {
          error: {
            code: error.code,
            message: error.message,
            ...(error.issues ? { issues: error.issues } : {}),
          },
        },
        { status: error.status },
      );
    }

    console.error("[place-name-interface] Unexpected failure", error);
    return Response.json(
      {
        error: {
          code: "SERVER_ERROR",
          message: "The request could not be completed. Please try again.",
        },
      },
      { status: 500 },
    );
  }
}

export async function readJsonBody(request: Request) {
  try {
    return await request.json();
  } catch (error) {
    throw new ApplicationError(
      "VALIDATION_ERROR",
      "The request body must be valid JSON.",
      400,
      [{ path: "request", message: "Invalid JSON." }],
      { cause: error },
    );
  }
}
