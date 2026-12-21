import express, { type Request, type Response } from "express";
import { body } from "express-validator";
import { validateRequest } from "../middleware/validate-request.js";
import { User } from "../models/user.js";
import { BadRequestError } from "../errors/bad-request-error.js";
import jwt from "jsonwebtoken";
import { Password } from "../services/password.js";
const router = express.Router();

router.post(
  "/api/users/signin",
  [
    body("email").isEmail().withMessage("Email must be valid"),
    body("password")
      .trim()
      .notEmpty()
      .withMessage("You must supply a password"),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (!existingUser) {
      throw new BadRequestError("Invalid Email");
    }

    const passwordsMatch = await Password.compare(
      existingUser.password,
      password,
    );

    if (!passwordsMatch) {
      throw new BadRequestError("Wrong Password");
    }

    // Generate JSON Token
    const userJWT = jwt.sign(
      {
        id: existingUser.directModifiedPaths,
        email: existingUser.email,
      },
      process.env.JWT_KEY!,
    );

    req.session = {
      jwt: userJWT,
    };

    return res.status(200).json({ message: "Login Success", user: existingUser });
  },
);

export { router as signinRouter };
