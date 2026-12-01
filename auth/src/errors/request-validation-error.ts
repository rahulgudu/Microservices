import type { ValidationError } from "express-validator";

export class RequestValidationError extends Error {
    statusCode = 400;
    constructor(private errors: ValidationError[]){
        super();

        // Only because we are extending a built in class.
        Object.setPrototypeOf(this, RequestValidationError.prototype); 
    }

    sealizeErrors() {
        return this.errors.map((error) => {
            return { message: error.msg, field: error.param }
        });
    }
}

