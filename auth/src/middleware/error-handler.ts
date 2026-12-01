import type { NextFunction, Request, Response } from "express";
import { RequestValidationError } from "../errors/request-validation-error.js";
import { DatabaseConnectionError } from "../errors/database-connection-error.js";


export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (err instanceof RequestValidationError) {
        

        return res.status(err.statusCode).send({ errors: err.sealizeErrors() });
    }

    if (err instanceof DatabaseConnectionError) {
        console.log("Handeling this error as a db connection error")
        return res.status(err.statsusCode).send({ errors: err.serializeErrors() });
    }

    res.status(400).send({
        errors: [{ message: "Something went wrong" }]
    });
}