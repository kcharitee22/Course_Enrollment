
import express from "express";

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getAllStudents,
} from "../controllers/auth.controller.js";

import {
  protect,
  adminOnly,
} from "../middleware/auth.middleware.js";

const authRouter = express.Router();

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);
authRouter.post("/logout", logoutUser);
authRouter.get("/me", getCurrentUser);

// Admin-only student listing
authRouter.get("/students", protect, adminOnly, getAllStudents);

export default authRouter;
