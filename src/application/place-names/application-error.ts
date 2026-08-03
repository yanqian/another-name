import type { ZodIssue } from "zod";

export type PublicValidationIssue = {
  path: string;
  message: string;
};

export class ApplicationError extends Error {
  constructor(
    public readonly code: "VALIDATION_ERROR" | "NOT_FOUND" | "SERVER_ERROR",
    message: string,
    public readonly status: 400 | 404 | 500,
    public readonly issues?: PublicValidationIssue[],
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ApplicationError";
  }
}

export const validationError = (issues: ZodIssue[]) =>
  new ApplicationError(
    "VALIDATION_ERROR",
    "The request contains invalid values.",
    400,
    issues.map((issue) => ({
      path: issue.path.join(".") || "request",
      message:
        issue.code === "unrecognized_keys" ? "Unexpected field." : issue.message,
    })),
  );

export const notFoundError = () =>
  new ApplicationError("NOT_FOUND", "This place name was not found.", 404);

export const serverError = (message: string, cause: unknown) =>
  new ApplicationError("SERVER_ERROR", message, 500, undefined, { cause });
