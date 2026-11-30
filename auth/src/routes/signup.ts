import express, { type Request, type Response } from "express";

import {body, validationResult} from "express-validator";
import { RequestValidationError } from "../errors/request-validation-error.js";
import { DatabaseConnectionError } from "../errors/database-connection-error.js";


const router = express.Router();

router.post("/api/users/signup", [
    body("email")
        .isEmail()
        .withMessage("Email must be validated"),
    body("password")
        .trim()
        .isLength({min: 4, max: 20})
        .withMessage("Password must be between 4 to 20")
], (req: Request, res: Response) => {
    const errors = validationResult(req);

    if(!errors.isEmpty()) {
        // this is javascript land (not ts)
        throw new RequestValidationError(errors.array());
    }

    const {email, password} = req.body;

    console.log("Creating a new user with email: ", email, " and password: ", password);

    throw new DatabaseConnectionError();

    res.send({});


});

export { router as signupRouter };