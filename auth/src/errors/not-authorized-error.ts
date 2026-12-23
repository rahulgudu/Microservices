import { CustomError } from "./custom-error.js";

export class NotAuthorizedError extends CustomError {
  statusCode = 401;

  serializeErrors() {
    return [{ message: "Not authorized" }];
  }
}
