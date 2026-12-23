import express from "express";
import jwt from "jsonwebtoken";
import { currentUser } from "../middleware/current-user.js";
import { requireAuth } from "./require-auth.js";
const router = express.Router();

router.get("/api/users/currentuser", currentUser, requireAuth, (req, res) => {
  res.send({currentUser: req.currentUser || null});
});

export { router as currentUserRouter };
