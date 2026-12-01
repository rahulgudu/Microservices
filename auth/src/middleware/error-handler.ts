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
        const formattedErrors = err.errors.map(error => {
            return { message: error.msg, field: error.param }
        });

        return res.status(400).send({ errors: formattedErrors });
    }

    if (err instanceof DatabaseConnectionError) {
        console.log("Handeling this error as a db connection error")
        return res.status(500).send({ errors: [{ message: err.reason }] });
    }

    res.status(400).send({
        errors: [{ message: "Something went wrong" }]
    });
}