import express, { type Request, type Response } from "express";

import { body, validationResult } from "express-validator";
import { RequestValidationError } from "../errors/request-validation-error.js";
import { DatabaseConnectionError } from "../errors/database-connection-error.js";
import { User } from "../models/user.js";
import { BadRequestError } from "../errors/bad-request-error.js";
import jwt from "jsonwebtoken";

const router = express.Router();

router.post(
  "/api/users/signup",
  [
    body("email").isEmail().withMessage("Email must be validated"),
    body("password")
      .trim()
      .isLength({ min: 4, max: 20 })
      .withMessage("Password must be between 4 to 20"),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      // this is javascript land (not ts)
      throw new RequestValidationError(errors.array());
    }

    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Email in use");
      throw new BadRequestError("Email in use");
    }

    const user = User.build({ email, password });

    await user.save();

    // Generate JSON Token
    const userJWT = jwt.sign({
      id: user.directModifiedPaths,
      email: user.email,
    }, process.env.JWT_KEY!);

    req.session = {
        jwt: userJWT
    }

    return res.status(201).send(user);
  },
);

export { router as signupRouter };
