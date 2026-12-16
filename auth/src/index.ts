import express from "express";
import "express-async-errors";
import { json } from "body-parser";
import mongoose from "mongoose";
import cookieSession from "cookie-session";
import jwt from "jsonwebtoken";

import { currentUserRouter } from "./routes/current-user.js";
import { signinRouter } from "./routes/signin.js";
import { signoutRouter } from "./routes/signout.js";
import { signupRouter } from "./routes/signup.js";
import { errorHandler } from "./middleware/error-handler.js";
import { NotFoundError } from "./errors/not-found-error.js";


const app = express();
// NGINX terminates HTTPS and forwards requests to Express over HTTP.
app.set("trust proxy", 1);
app.use(json());
app.use(
    cookieSession(
        {
            signed: false,
            secure: true
        }
    )
)

app.use(currentUserRouter);
app.use(signinRouter);
app.use(signoutRouter);
app.use(signupRouter);

app.all("*", async (req, res) => {
    throw new NotFoundError();
});

app.use(errorHandler);

const start = async () => {
    if(!process.env.JWT_KEY) {
        throw new Error("JWT_KEY must be defined")
    }
    try {
        await mongoose.connect("mongodb://auth-mongo-srv:27017/auth");
        console.log("Connected to MongoDB");
    } catch (error) {
        console.error(error);
    }

};

start();

app.listen(3000, () => {
    console.log("Listening on port 3000!!!!");
})
